package main

import (
	"context"
	"database/sql"
	"errors"
	"github.com/heroiclabs/nakama/v3/internal/configtransfer"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/economyhooks"
	"github.com/heroiclabs/nakama/v3/internal/gamecatalog"
	"github.com/heroiclabs/nakama/v3/internal/objectstore"
	"github.com/heroiclabs/nakama/v3/internal/playerevents"
	"github.com/heroiclabs/nakama/v3/internal/secretbox"
)

type settings struct {
	secret      []byte
	sealKey     []byte
	ticketKey   []byte
	publicBase  string
	deepLink    string
	webRedirect string
	pendingTTL  time.Duration
	uploadDir   string
	storage     objectstore.Config
}

type service struct {
	db     *sql.DB
	nk     runtime.NakamaModule
	logger runtime.Logger
	cfg    settings
	client *http.Client
	store  objectstore.Store
	now    func() time.Time
	games  gameCache
	online *onlineTracker
}

const defaultDeepLink = "nakama://payment?success={success}&paymentId={paymentId}"

func InitModule(ctx context.Context, logger runtime.Logger, db *sql.DB, nk runtime.NakamaModule, initializer runtime.Initializer) error {
	env, _ := ctx.Value(runtime.RUNTIME_CTX_ENV).(map[string]string)
	cfg, err := loadSettings(env, os.Args)
	if err != nil {
		logger.Error("Economy module refused to start: %v", err)
		return err
	}
	svc, err := newService(db, nk, logger, cfg)
	if err != nil {
		logger.Error("Economy module refused to start: %v", err)
		return err
	}
	if cfg.storage.Driver == objectstore.DriverLocal {
		if err := os.MkdirAll(cfg.uploadDir, 0o750); err != nil {
			return err
		}
	}
	rpcs := svc.clientRPCs()
	for name, fn := range svc.eventRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.taskRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.itemRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.achievementRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.referralRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.metaRelationRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.offerRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.friendGiftRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.avatarRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.legacyAvatarRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range svc.regenRPCs() {
		rpcs[name] = fn
	}
	for name, fn := range rpcs {
		if err := initializer.RegisterRpc(name, svc.rpc(fn)); err != nil {
			return err
		}
	}
	for name, fn := range svc.gameRPCs() {
		if err := initializer.RegisterRpc(name, svc.chanceRPC(fn)); err != nil {
			return err
		}
	}
	for name, fn := range svc.gameRoomRPCs() {
		if err := initializer.RegisterRpc(name, svc.chanceRPC(fn)); err != nil {
			return err
		}
	}
	for name, fn := range svc.gameLiveRPCs() {
		if err := initializer.RegisterRpc(name, svc.chanceRPC(fn)); err != nil {
			return err
		}
	}
	for name, fn := range svc.chanceRPCs() {
		if err := initializer.RegisterRpc(name, svc.chanceRPC(fn)); err != nil {
			return err
		}
	}
	if err := svc.registerPublicHTTP(initializer); err != nil {
		return err
	}
	if err := svc.registerConsoleHTTP(initializer); err != nil {
		return err
	}
	if err := svc.registerEventHooks(initializer); err != nil {
		return err
	}
	if err := configtransfer.Register(svc.transferAreas()...); err != nil {
		return err
	}
	if err := svc.registerGameHooks(initializer); err != nil {
		return err
	}
	gamecatalog.SetProvider(gameProvider{s: svc})
	economyhooks.SetLevelReader(svc.levelIn)
	economyhooks.SetLevelProgressReader(svc.levelProgressHook)
	economyhooks.SetMethodReader(svc.methodSandboxes)
	economyhooks.SetPrizeGranter(svc.grantPrizeHook)
	economyhooks.SetMetaSettler(svc.settleMetasHook)
	economyhooks.SetItemSaver(svc.saveItemHook)
	economyhooks.SetRegen(svc.regenViewHook, svc.spendRegenHook, svc.refundRegenHook)
	economyhooks.SetCatalog(svc.catalogHook, svc.balancesHook)
	economyhooks.SetTasks(svc.listTasksHook, svc.claimTaskHook)
	playerevents.SetRecorder(svc.playerEventRecorder())
	economyhooks.SetPrizeGranter(svc.grantPrizeHook)
	go svc.reconcileLoop(ctx)
	go svc.eventLoop(ctx)
	go svc.onlineLoop(ctx)
	go svc.renewalLoop(ctx)
	logger.Info("Economy module registered (uploads: %s storage)", cfg.storage.Driver)
	return nil
}

func newService(db *sql.DB, nk runtime.NakamaModule, logger runtime.Logger, cfg settings) (*service, error) {
	store, err := objectstore.New(cfg.storage, nil)
	if err != nil {
		return nil, err
	}
	return &service{db: db, nk: nk, logger: logger, cfg: cfg, client: &http.Client{Timeout: 20 * time.Second}, store: store, now: time.Now, online: newOnlineTracker()}, nil
}

func loadSettings(env map[string]string, args []string) (settings, error) {
	var cfg settings
	var err error
	if cfg.secret, err = secretbox.Secret(env); err != nil {
		return cfg, err
	}
	if cfg.sealKey, err = deriveKey(cfg.secret, secretbox.EconomyConfigInfo); err != nil {
		return cfg, err
	}
	if cfg.ticketKey, err = deriveKey(cfg.secret, secretbox.EconomyTicketInfo); err != nil {
		return cfg, err
	}
	cfg.publicBase = strings.TrimRight(strings.TrimSpace(env["ECONOMY_PUBLIC_BASE_URL"]), "/")
	if !strings.HasPrefix(cfg.publicBase, "http://") && !strings.HasPrefix(cfg.publicBase, "https://") {
		return cfg, errors.New("ECONOMY_PUBLIC_BASE_URL must be an http(s) URL")
	}
	cfg.deepLink = strings.TrimSpace(env["ECONOMY_DEEP_LINK"])
	if cfg.deepLink == "" {
		cfg.deepLink = defaultDeepLink
	}
	cfg.webRedirect = strings.TrimSpace(env["ECONOMY_WEB_REDIRECT_URL"])
	cfg.pendingTTL = 45 * time.Minute
	if raw := strings.TrimSpace(env["ECONOMY_PENDING_TTL_MINUTES"]); raw != "" {
		minutes, err := strconv.Atoi(raw)
		if err != nil || minutes < 5 || minutes > 10080 {
			return cfg, errors.New("ECONOMY_PENDING_TTL_MINUTES must be between 5 and 10080")
		}
		cfg.pendingTTL = time.Duration(minutes) * time.Minute
	}
	if err := applyLocalStoreURLs(env); err != nil {
		return cfg, err
	}
	cfg.uploadDir = strings.TrimSpace(env["ECONOMY_UPLOAD_DIR"])
	if cfg.uploadDir == "" {
		cfg.uploadDir = filepath.Join(dataDirFromArgs(args), "economy-uploads")
	}
	if cfg.storage, err = objectstore.ConfigFromEnv(env, objectstore.Namespace{LocalDir: cfg.uploadDir, Prefix: "economy/"}); err != nil {
		return cfg, err
	}
	return cfg, nil
}

func dataDirFromArgs(args []string) string {
	for i, arg := range args {
		for _, flag := range []string{"--data_dir", "-data_dir"} {
			if arg == flag && i+1 < len(args) {
				return args[i+1]
			}
			if strings.HasPrefix(arg, flag+"=") {
				return strings.TrimPrefix(arg, flag+"=")
			}
		}
	}
	return "./data"
}

func (s *service) redirectTarget(success bool, paymentID string) string {
	target := s.cfg.deepLink
	if s.cfg.webRedirect != "" {
		target = s.cfg.webRedirect
	}
	flag := "false"
	if success {
		flag = "true"
	}
	return strings.NewReplacer("{success}", flag, "{paymentId}", paymentID).Replace(target)
}
