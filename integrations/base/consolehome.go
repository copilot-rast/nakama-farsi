package main

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/heroiclabs/nakama/v3/internal/settingsrow"
)

const homeTrendDays = 14

var homeCardKeys = []string{"online", "newPlayers", "activePlayers", "payments", "revenue"}

var homeServerModes = []string{"collapsed", "open", "hidden"}

type consoleHome struct {
	Cards  []string `json:"cards"`
	Server string   `json:"server"`
}

func defaultConsoleHome() consoleHome {
	return consoleHome{Cards: append([]string{}, homeCardKeys...), Server: "collapsed"}
}

var consoleHomeStore = settingsrow.New("base_console_home", defaultConsoleHome)

func (c consoleHome) clean() (consoleHome, error) {
	seen := map[string]bool{}
	out := make([]string, 0, len(c.Cards))
	for _, k := range c.Cards {
		if seen[k] {
			continue
		}
		if !oneOfList(k, homeCardKeys) {
			return c, badRequest("INVALID_CARD", "cards", "unknown dashboard card")
		}
		seen[k] = true
		out = append(out, k)
	}
	if c.Server == "" {
		c.Server = "collapsed"
	}
	if !oneOfList(c.Server, homeServerModes) {
		return c, badRequest("INVALID_SERVER_MODE", "server", "server must be collapsed, open or hidden")
	}
	return consoleHome{Cards: out, Server: c.Server}, nil
}

type homeDay struct {
	Day           string `json:"day"`
	NewPlayers    int64  `json:"newPlayers"`
	ActivePlayers int64  `json:"activePlayers"`
	Payments      int64  `json:"payments"`
	Revenue       int64  `json:"revenue"`
}

func (s *service) consoleZone(ctx context.Context) *time.Location {
	v, _, err := consoleSettingsStore.Read(ctx, s.db)
	if err == nil && v.Timezone != "" {
		if loc, err := time.LoadLocation(v.Timezone); err == nil {
			return loc
		}
	}
	loc, err := time.LoadLocation(defaultConsoleTimezone)
	if err != nil {
		return time.UTC
	}
	return loc
}

func homeDays(now time.Time, loc *time.Location) ([]homeDay, map[string]int, time.Time) {
	local := now.In(loc)
	today := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, loc)
	start := today.AddDate(0, 0, -(homeTrendDays - 1))
	days := make([]homeDay, homeTrendDays)
	index := make(map[string]int, homeTrendDays)
	for i := range days {
		d := start.AddDate(0, 0, i).Format("2006-01-02")
		days[i] = homeDay{Day: d}
		index[d] = i
	}
	return days, index, start
}

func (s *service) homeCount(ctx context.Context, query string, args []any, index map[string]int, days []homeDay, set func(*homeDay, int64, int64)) error {
	rows, err := s.db.QueryContext(ctx, query, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var d string
		var a, b int64
		if err := rows.Scan(&d, &a, &b); err != nil {
			return err
		}
		if i, ok := index[d]; ok {
			set(&days[i], a, b)
		}
	}
	return rows.Err()
}

func (s *service) homeTrend(ctx context.Context, now time.Time) ([]homeDay, bool, string, error) {
	loc := s.consoleZone(ctx)
	days, index, start := homeDays(now, loc)
	zone := loc.String()
	if err := s.homeCount(ctx, `SELECT to_char(create_time AT TIME ZONE $2, 'YYYY-MM-DD'), count(*), 0 FROM users WHERE create_time >= $1 AND id <> '00000000-0000-0000-0000-000000000000' GROUP BY 1`,
		[]any{start, zone}, index, days, func(d *homeDay, a, _ int64) { d.NewPlayers = a }); err != nil {
		return nil, false, zone, err
	}
	if err := s.homeCount(ctx, `SELECT to_char(created_at AT TIME ZONE $2, 'YYYY-MM-DD'), count(DISTINCT user_id), 0 FROM base_activity WHERE kind='signin' AND created_at >= $1 AND action NOT IN ('created_by_admin','account_deleted','account_delete_requested','account_delete_cancelled') GROUP BY 1`,
		[]any{start, zone}, index, days, func(d *homeDay, a, _ int64) { d.ActivePlayers = a }); err != nil {
		return nil, false, zone, err
	}
	var hasPayments bool
	if err := s.db.QueryRowContext(ctx, `SELECT to_regclass('economy_payment') IS NOT NULL`).Scan(&hasPayments); err != nil {
		return nil, false, zone, err
	}
	if hasPayments {
		if err := s.homeCount(ctx, `SELECT to_char(created_at AT TIME ZONE $2, 'YYYY-MM-DD'), count(*), COALESCE(sum(final_toman) FILTER (WHERE method IN ('zarinpal','zibal','bazaar','myket')),0)::bigint FROM economy_payment WHERE created_at >= $1 AND status='success' AND NOT sandbox AND method<>'in_app' GROUP BY 1`,
			[]any{start, zone}, index, days, func(d *homeDay, a, b int64) { d.Payments = a; d.Revenue = b }); err != nil {
			return nil, false, zone, err
		}
	}
	return days, hasPayments, zone, nil
}

func (s *service) consoleHomeGet(w http.ResponseWriter, r *http.Request) {
	v, meta, err := consoleHomeStore.Read(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	if v.Cards == nil {
		v.Cards = []string{}
	}
	days, hasPayments, zone, err := s.homeTrend(r.Context(), time.Now())
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"settings":    v,
		"cardKeys":    homeCardKeys,
		"days":        days,
		"hasPayments": hasPayments,
		"timezone":    zone,
		"updatedBy":   meta.UpdatedBy,
		"updatedAt":   meta.UpdatedAt,
	})
}

func (s *service) consoleHomePut(w http.ResponseWriter, r *http.Request) {
	var raw map[string]json.RawMessage
	if err := readBody(r, &raw); err != nil {
		s.writeError(w, err)
		return
	}
	in := defaultConsoleHome()
	if b, ok := raw["cards"]; ok {
		if err := json.Unmarshal(b, &in.Cards); err != nil {
			s.writeError(w, badRequest("INVALID_JSON", "cards", "cards must be a list of card keys"))
			return
		}
	}
	if b, ok := raw["server"]; ok {
		if err := json.Unmarshal(b, &in.Server); err != nil {
			s.writeError(w, badRequest("INVALID_JSON", "server", "server must be a string"))
			return
		}
	}
	v, err := in.clean()
	if err != nil {
		s.writeError(w, err)
		return
	}
	if err := consoleHomeStore.Save(r.Context(), s.db, v, consoleUser(r)); err != nil {
		s.writeError(w, err)
		return
	}
	s.consoleHomeGet(w, r)
}
