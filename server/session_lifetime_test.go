package server

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama/v3/internal/sessionlife"
	"go.uber.org/zap"
)

func lifetimeTestConfig() *config {
	cfg := NewConfig(zap.NewNop())
	cfg.Session.TokenExpirySec = 7200
	cfg.Session.RefreshTokenExpirySec = 2592000
	cfg.Session.EncryptionKey = "lifetime-access-key"
	cfg.Session.RefreshEncryptionKey = "lifetime-refresh-key"
	return cfg
}

func near(t *testing.T, got, want int64) {
	t.Helper()
	if got < want-2 || got > want+2 {
		t.Fatalf("got %d want about %d", got, want)
	}
}

func TestDefaultRefreshIsOneYear(t *testing.T) {
	if NewSessionConfig().RefreshTokenExpirySec != 31536000 {
		t.Fatalf("default refresh must be 365 days, got %d", NewSessionConfig().RefreshTokenExpirySec)
	}
}

func TestTokensFollowSessionLifetimeSetting(t *testing.T) {
	cfg := lifetimeTestConfig()
	sessionlife.SetConfig(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer sessionlife.Apply(sessionlife.Values{})
	uid := uuid.Must(uuid.NewV4()).String()
	now := time.Now().Unix()

	sessionlife.Apply(sessionlife.Values{})
	_, exp := generateToken(cfg, "t1", now, uid, "u", nil)
	_, rexp := generateRefreshToken(cfg, "t1", now, uid, "u", nil)
	near(t, exp-now, 7200)
	near(t, rexp-now, 2592000)

	sessionlife.Apply(sessionlife.Values{AccessSec: 600, RefreshSec: 31536000})
	_, exp = generateToken(cfg, "t2", now, uid, "u", nil)
	_, rexp = generateRefreshToken(cfg, "t2", now, uid, "u", nil)
	near(t, exp-now, 600)
	near(t, rexp-now, 31536000)

	sessionlife.Apply(sessionlife.Values{RefreshSec: 86400})
	_, exp = generateToken(cfg, "t3", now, uid, "u", nil)
	_, rexp = generateRefreshToken(cfg, "t3", now, uid, "u", nil)
	near(t, exp-now, 7200)
	near(t, rexp-now, 86400)
}

func TestRefreshKeepsOwnExpiryAfterSettingDrops(t *testing.T) {
	cfg := lifetimeTestConfig()
	sessionlife.SetConfig(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer sessionlife.Apply(sessionlife.Values{})
	uid := uuid.Must(uuid.NewV4())
	issued := time.Now().Unix()

	sessionlife.Apply(sessionlife.Values{RefreshSec: 31536000})
	refresh, rexp := generateRefreshToken(cfg, "tid", issued, uid.String(), "u", nil)

	sessionlife.Apply(sessionlife.Values{RefreshSec: 3600})
	cache := NewPlayerSessionCache(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer cache.Stop()
	gotUID, _, _, exp, tokenID, iat, ok := parseToken([]byte(cfg.Session.RefreshEncryptionKey), refresh)
	if !ok || gotUID != uid || exp != rexp || tokenID != "tid" || iat != issued {
		t.Fatal("a refresh token issued under the old setting stays valid until its own exp")
	}
	if !cache.IsValidRefresh(uid, exp, iat, tokenID) {
		t.Fatal("lowering the setting must not cut existing refresh tokens")
	}
	_, newExp := generateRefreshToken(cfg, tokenID, iat, uid.String(), "u", nil)
	near(t, newExp-time.Now().Unix(), 3600)
}

func TestLogoutAllUsesIssueTimeWhenLifetimeChanges(t *testing.T) {
	cfg := lifetimeTestConfig()
	sessionlife.SetConfig(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer sessionlife.Apply(sessionlife.Values{})
	cache := NewPlayerSessionCache(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer cache.Stop()
	uid := uuid.Must(uuid.NewV4())

	oldIssued := time.Now().Add(-time.Hour).Unix()
	sessionlife.Apply(sessionlife.Values{RefreshSec: 31536000})
	oldRefreshExp := oldIssued + 31536000
	sessionlife.Apply(sessionlife.Values{RefreshSec: 86400})

	cache.RemoveAll(uid)
	if cache.IsValidRefresh(uid, oldRefreshExp, oldIssued, "old") {
		t.Fatal("a long refresh token issued before logout-all must stay invalid after the setting was lowered")
	}
	if cache.IsValidSession(uid, oldIssued+7200, oldIssued, "old") {
		t.Fatal("an access token issued before logout-all must be invalid")
	}
	newIssued := time.Now().Unix() + 1
	if !cache.IsValidRefresh(uid, newIssued+86400, newIssued, "new") || !cache.IsValidSession(uid, newIssued+60, newIssued, "new") {
		t.Fatal("tokens issued after logout-all must be valid whatever their lifetime")
	}
	local := cache.(*LocalSessionCache)
	if a, r := local.lifetimes(); a != 7200 || r != 31536000 {
		t.Fatalf("invalidation records are kept for the longest lifetime handed out, got %d %d", a, r)
	}
}

func TestConsoleCacheWithoutIssueTimeUsesFixedLifetime(t *testing.T) {
	cache := NewLocalSessionCache(86400, 0)
	defer cache.Stop()
	uid := uuid.Must(uuid.NewV4())
	before := time.Now().Add(-time.Minute)
	cache.RemoveAll(uid)
	if cache.IsValidSession(uid, before.Unix()+86400, 0, "c") {
		t.Fatal("console token issued before logout must be invalid")
	}
	if !cache.IsValidSession(uid, time.Now().Unix()+1+86400, 0, "c2") {
		t.Fatal("console token issued after logout must be valid")
	}
}

func TestSessionRefreshIssuesWithCurrentSetting(t *testing.T) {
	if os.Getenv("TEST_DB_URL") == "" {
		t.Skip("TEST_DB_URL not set")
	}
	db := NewDB(t)
	defer db.Close()
	cfg := lifetimeTestConfig()
	sessionlife.SetConfig(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer sessionlife.Apply(sessionlife.Values{})
	uid := uuid.Must(uuid.NewV4())
	if _, err := db.Exec(`INSERT INTO users (id, username) VALUES ($1, $2)`, uid, "sl"+uid.String()[:12]); err != nil {
		t.Fatal(err)
	}
	defer db.Exec(`DELETE FROM users WHERE id = $1`, uid)
	cache := NewPlayerSessionCache(cfg.Session.TokenExpirySec, cfg.Session.RefreshTokenExpirySec)
	defer cache.Stop()

	issued := time.Now().Unix() - 5
	refresh, _ := generateRefreshToken(cfg, "tid", issued, uid.String(), "u", nil)
	sessionlife.Apply(sessionlife.Values{AccessSec: 900, RefreshSec: 31536000})
	gotUID, _, _, tokenID, iat, err := SessionRefresh(context.Background(), zap.NewNop(), db, cfg, cache, refresh)
	if err != nil || gotUID != uid || tokenID != "tid" || iat != issued {
		t.Fatalf("refresh with a valid token must pass, got %v %v", gotUID, err)
	}
	_, exp := generateToken(cfg, tokenID, iat, uid.String(), "u", nil)
	_, rexp := generateRefreshToken(cfg, tokenID, iat, uid.String(), "u", nil)
	now := time.Now().Unix()
	near(t, exp-now, 900)
	near(t, rexp-now, 31536000)

	cache.RemoveAll(uid)
	if _, _, _, _, _, err := SessionRefresh(context.Background(), zap.NewNop(), db, cfg, cache, refresh); err == nil {
		t.Fatal("refresh after logout-all must fail")
	}
}
