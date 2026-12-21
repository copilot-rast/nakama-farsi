package sessionuser

import (
	"context"
	"database/sql"
	"sync"
)

type Policy func(ctx context.Context) bool

var (
	mu     sync.RWMutex
	policy Policy
)

func SetPolicy(p Policy) {
	mu.Lock()
	policy = p
	mu.Unlock()
}

func Enabled(ctx context.Context) bool {
	mu.RLock()
	p := policy
	mu.RUnlock()
	if p == nil {
		return true
	}
	return p(ctx)
}

type Querier interface {
	QueryRowContext(ctx context.Context, query string, args ...any) *sql.Row
}

func Missing(ctx context.Context, db Querier, userID string) bool {
	if db == nil || userID == "" {
		return false
	}
	var exists bool
	if err := db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM users WHERE id = $1::uuid)`, userID).Scan(&exists); err != nil {
		return false
	}
	return !exists
}
