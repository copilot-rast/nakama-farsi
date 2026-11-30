package main

import (
	"context"
	"database/sql"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/heroiclabs/nakama/v3/internal/googleid"
	"github.com/heroiclabs/nakama/v3/internal/objectstore"

	"github.com/heroiclabs/nakama-common/runtime"
)

type service struct {
	db         *sql.DB
	nk         runtime.NakamaModule
	logger     runtime.Logger
	now        func() time.Time
	files      objectstore.Store
	fileKey    []byte
	publicBase string
	updates    updatesConfig
	voiceKey   []byte
	voiceHTTP  *http.Client
	config     runtime.Config
	env        map[string]string
	google     *googleid.Verifier
	googleOnce sync.Once
	commsSync  bool
}

func InitModule(ctx context.Context, logger runtime.Logger, db *sql.DB, nk runtime.NakamaModule, initializer runtime.Initializer) error {
	svc := &service{db: db, nk: nk, logger: logger, now: time.Now}
	env, _ := ctx.Value(runtime.RUNTIME_CTX_ENV).(map[string]string)
	if err := svc.configureFiles(env, dataDirFromArgs(os.Args)); err != nil {
		logger.Warn("Base support attachments are off: %v", err)
	}
	svc.configureUpdates(env)
	svc.configureVoice(env)
	svc.env = env
	if cfg, err := initializer.GetConfig(); err == nil {
		svc.config = cfg
	} else {
		logger.Warn("Base handoff cannot read the server config: %v", err)
	}
	for name, fn := range svc.clientRPCs() {
		limit := 16384
		if name == "base_support_upload_part" {
			limit = 180000
		}
		if err := initializer.RegisterRpc(name, svc.rpcSized(fn, limit)); err != nil {
			return err
		}
	}
	if err := initializer.RegisterHttp("/v2/support/files/{key}", svc.fileHTTP, http.MethodGet, http.MethodHead); err != nil {
		return err
	}
	if err := registerServerRules(svc, initializer); err != nil {
		return err
	}
	if err := svc.registerConsoleHTTP(initializer); err != nil {
		return err
	}
	if err := svc.registerSampleCleanup(initializer); err != nil {
		return err
	}
	if err := svc.registerConfigTransfer(initializer); err != nil {
		return err
	}
	if err := svc.registerLoginHTTP(initializer); err != nil {
		return err
	}
	if err := svc.registerLoginGates(initializer); err != nil {
		return err
	}
	if err := svc.registerRuleHooks(initializer); err != nil {
		return err
	}
	if err := svc.registerLoginAfterHooks(initializer); err != nil {
		return err
	}
	if err := svc.registerModerationHooks(initializer); err != nil {
		return err
	}
	if err := svc.registerActivityHooks(initializer); err != nil {
		return err
	}
	if err := svc.registerFriendHooks(initializer); err != nil {
		return err
	}
	if err := svc.registerFriendExtraHooks(initializer); err != nil {
		return err
	}
	if err := svc.registerSuggestionHooks(initializer); err != nil {
		return err
	}
	go svc.restrictionLoop(ctx)
	go svc.supportLoop(ctx)
	go svc.updatesLoop(ctx)
	go svc.friendsLoop(ctx)
	go svc.coplayLoop(ctx)
	go svc.chatQuotaLoop(ctx)
	go svc.accountDeleteLoop(ctx)
	go svc.commLoop(ctx)
	go svc.emailCodeSweepLoop(ctx)
	logger.Info("Base module registered")
	return nil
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
