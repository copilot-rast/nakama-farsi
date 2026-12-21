package sessionlife

import (
	"context"
	"database/sql"
	"sync/atomic"
	"time"

	"github.com/heroiclabs/nakama/v3/internal/settingsrow"
)

const (
	Table         = "base_session_lifetime"
	AccessMin     = int64(60)
	AccessMax     = int64(30 * 86400)
	RefreshMin    = int64(3600)
	RefreshMax    = int64(730 * 86400)
	ReloadEvery   = time.Minute
	SourceConsole = "console"
	SourceConfig  = "config"
)

type Values struct {
	AccessSec  int64 `json:"accessSec"`
	RefreshSec int64 `json:"refreshSec"`
}

type Effective struct {
	AccessSec     int64  `json:"accessSec"`
	RefreshSec    int64  `json:"refreshSec"`
	AccessSource  string `json:"accessSource"`
	RefreshSource string `json:"refreshSource"`
}

var (
	store = settingsrow.New(Table, func() Values { return Values{} })

	configAccess  atomic.Int64
	configRefresh atomic.Int64
	access        atomic.Int64
	refresh       atomic.Int64
	peakAccess    atomic.Int64
	peakRefresh   atomic.Int64
)

func SetConfig(accessSec, refreshSec int64) {
	configAccess.Store(accessSec)
	configRefresh.Store(refreshSec)
	raise(&peakAccess, accessSec)
	raise(&peakRefresh, refreshSec)
}

func ConfigAccess() int64  { return configAccess.Load() }
func ConfigRefresh() int64 { return configRefresh.Load() }

func raise(v *atomic.Int64, n int64) {
	for {
		cur := v.Load()
		if n <= cur || v.CompareAndSwap(cur, n) {
			return
		}
	}
}

func Apply(v Values) {
	if v.AccessSec < 0 {
		v.AccessSec = 0
	}
	if v.RefreshSec < 0 {
		v.RefreshSec = 0
	}
	access.Store(v.AccessSec)
	refresh.Store(v.RefreshSec)
	raise(&peakAccess, v.AccessSec)
	raise(&peakRefresh, v.RefreshSec)
}

func Current() Values {
	return Values{AccessSec: access.Load(), RefreshSec: refresh.Load()}
}

func Access() int64 {
	if v := access.Load(); v > 0 {
		return v
	}
	return configAccess.Load()
}

func Refresh() int64 {
	if v := refresh.Load(); v > 0 {
		return v
	}
	return configRefresh.Load()
}

func PeakAccess() int64 {
	return max(peakAccess.Load(), Access())
}

func PeakRefresh() int64 {
	return max(peakRefresh.Load(), Refresh())
}

func Resolve(v Values) Effective {
	out := Effective{AccessSec: v.AccessSec, RefreshSec: v.RefreshSec, AccessSource: SourceConsole, RefreshSource: SourceConsole}
	if out.AccessSec <= 0 {
		out.AccessSec, out.AccessSource = configAccess.Load(), SourceConfig
	}
	if out.RefreshSec <= 0 {
		out.RefreshSec, out.RefreshSource = configRefresh.Load(), SourceConfig
	}
	return out
}

type Problem struct {
	Code  string
	Field string
}

func Validate(v Values) *Problem {
	if v.AccessSec < 0 || (v.AccessSec > 0 && (v.AccessSec < AccessMin || v.AccessSec > AccessMax)) {
		return &Problem{Code: "ACCESS_OUT_OF_RANGE", Field: "accessSec"}
	}
	if v.RefreshSec < 0 || (v.RefreshSec > 0 && (v.RefreshSec < RefreshMin || v.RefreshSec > RefreshMax)) {
		return &Problem{Code: "REFRESH_OUT_OF_RANGE", Field: "refreshSec"}
	}
	e := Resolve(v)
	if e.RefreshSec < e.AccessSec {
		return &Problem{Code: "REFRESH_BELOW_ACCESS", Field: "refreshSec"}
	}
	return nil
}

func Read(ctx context.Context, db *sql.DB) (Values, settingsrow.Meta, error) {
	return store.Read(ctx, db)
}

func Save(ctx context.Context, db *sql.DB, v Values, by string) error {
	if err := store.Save(ctx, db, v, by); err != nil {
		return err
	}
	Apply(v)
	return nil
}

func Reload(ctx context.Context, db *sql.DB) error {
	if db == nil {
		return nil
	}
	v, _, err := store.Read(ctx, db)
	if err != nil {
		return err
	}
	Apply(v)
	return nil
}

func Watch(ctx context.Context, db *sql.DB, every time.Duration, onError func(error)) {
	if every <= 0 {
		every = ReloadEvery
	}
	go func() {
		t := time.NewTicker(every)
		defer t.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-t.C:
				rctx, cancel := context.WithTimeout(ctx, 10*time.Second)
				err := Reload(rctx, db)
				cancel()
				if err != nil && onError != nil {
					onError(err)
				}
			}
		}
	}()
}
