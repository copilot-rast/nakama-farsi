package server

import (
	"context"
	"database/sql"
	"sync"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama/v3/internal/sessionuser"
	"go.uber.org/zap"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

const sessionUserMissingMessage = "User account not found."

var (
	errSessionUserMissing    = status.Error(codes.Unauthenticated, sessionUserMissingMessage)
	sessionUserMissingBytes  = []byte(`{"error":"User account not found.","message":"User account not found.","code":16}`)
	sessionUsers             = NewSessionUserCache(time.Minute, 5*time.Second, 200000)
	sessionUserLookupTimeout = 2 * time.Second
	sessionUserLookupQuery   = `SELECT EXISTS (SELECT 1 FROM users WHERE id = $1)`
)

type sessionUserEntry struct {
	exists  bool
	expires time.Time
}

type SessionUserCache struct {
	mu         sync.Mutex
	db         *sql.DB
	presentTTL time.Duration
	missingTTL time.Duration
	max        int
	entries    map[uuid.UUID]sessionUserEntry
	now        func() time.Time
}

func NewSessionUserCache(presentTTL, missingTTL time.Duration, max int) *SessionUserCache {
	return &SessionUserCache{
		presentTTL: presentTTL,
		missingTTL: missingTTL,
		max:        max,
		entries:    make(map[uuid.UUID]sessionUserEntry),
		now:        time.Now,
	}
}

func (c *SessionUserCache) SetDB(db *sql.DB) {
	c.mu.Lock()
	c.db = db
	c.entries = make(map[uuid.UUID]sessionUserEntry)
	c.mu.Unlock()
}

func (c *SessionUserCache) Forget(userID uuid.UUID) {
	c.mu.Lock()
	delete(c.entries, userID)
	c.mu.Unlock()
}

func (c *SessionUserCache) Clear() {
	c.mu.Lock()
	c.entries = make(map[uuid.UUID]sessionUserEntry)
	c.mu.Unlock()
}

func (c *SessionUserCache) Exists(ctx context.Context, logger *zap.Logger, userID uuid.UUID) bool {
	c.mu.Lock()
	db := c.db
	if e, ok := c.entries[userID]; ok && c.now().Before(e.expires) {
		c.mu.Unlock()
		return e.exists
	}
	c.mu.Unlock()
	if db == nil || userID == uuid.Nil {
		return true
	}
	qctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), sessionUserLookupTimeout)
	defer cancel()
	var exists bool
	if err := db.QueryRowContext(qctx, sessionUserLookupQuery, userID).Scan(&exists); err != nil {
		if logger != nil {
			logger.Warn("Could not check that the session user exists", zap.String("user_id", userID.String()), zap.Error(err))
		}
		return true
	}
	ttl := c.presentTTL
	if !exists {
		ttl = c.missingTTL
	}
	c.mu.Lock()
	if c.db == db {
		if len(c.entries) >= c.max {
			now := c.now()
			for id, e := range c.entries {
				if !now.Before(e.expires) {
					delete(c.entries, id)
				}
			}
			if len(c.entries) >= c.max {
				c.entries = make(map[uuid.UUID]sessionUserEntry)
			}
		}
		c.entries[userID] = sessionUserEntry{exists: exists, expires: c.now().Add(ttl)}
	}
	c.mu.Unlock()
	return exists
}

func sessionUserAllowed(ctx context.Context, logger *zap.Logger, userID uuid.UUID) bool {
	if !sessionuser.Enabled(ctx) {
		return true
	}
	if sessionUsers.Exists(ctx, logger, userID) {
		return true
	}
	if logger != nil {
		logger.Debug("Session token user does not exist", zap.String("user_id", userID.String()))
	}
	return false
}
