package main

import (
	"context"
	"net/http"
	"time"
)

const playersOverviewDays = 30

type playerDay struct {
	Day           string `json:"day"`
	NewPlayers    int64  `json:"newPlayers"`
	ActivePlayers int64  `json:"activePlayers"`
}

type playerShare struct {
	Key     string `json:"key"`
	Players int64  `json:"players"`
}

type playerRecent struct {
	ID          string    `json:"id"`
	Username    string    `json:"username"`
	DisplayName string    `json:"displayName"`
	CreatedAt   time.Time `json:"createdAt"`
}

type playerTotals struct {
	Players          int64 `json:"players"`
	NewToday         int64 `json:"newToday"`
	NewYesterday     int64 `json:"newYesterday"`
	ActiveToday      int64 `json:"activeToday"`
	ActiveYesterday  int64 `json:"activeYesterday"`
	Active7          int64 `json:"active7"`
	Active30         int64 `json:"active30"`
	Suspended        int64 `json:"suspended"`
	Muted            int64 `json:"muted"`
	Warned30         int64 `json:"warned30"`
	OpenReports      int64 `json:"openReports"`
	PendingDeletions int64 `json:"pendingDeletions"`
}

const activeSignin = `kind='signin' AND action NOT IN ('created_by_admin','account_deleted','account_delete_requested','account_delete_cancelled')`

func playerDays(now time.Time, loc *time.Location, n int) ([]playerDay, map[string]int, time.Time) {
	local := now.In(loc)
	today := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, loc)
	start := today.AddDate(0, 0, -(n - 1))
	days := make([]playerDay, n)
	index := make(map[string]int, n)
	for i := range days {
		d := start.AddDate(0, 0, i).Format("2006-01-02")
		days[i] = playerDay{Day: d}
		index[d] = i
	}
	return days, index, start
}

func (s *service) playerDayCounts(ctx context.Context, query string, args []any, index map[string]int, days []playerDay, set func(*playerDay, int64)) error {
	rows, err := s.db.QueryContext(ctx, query, args...)
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var d string
		var n int64
		if err := rows.Scan(&d, &n); err != nil {
			return err
		}
		if i, ok := index[d]; ok {
			set(&days[i], n)
		}
	}
	return rows.Err()
}

func (s *service) playerShares(ctx context.Context, column string, since time.Time, limit int) ([]playerShare, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT `+column+`, count(DISTINCT user_id) FROM base_activity WHERE `+activeSignin+` AND created_at >= $1 GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT $2`, since, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []playerShare{}
	for rows.Next() {
		var v playerShare
		if err := rows.Scan(&v.Key, &v.Players); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (s *service) playersOverview(ctx context.Context, now time.Time) (map[string]any, error) {
	loc := s.consoleZone(ctx)
	zone := loc.String()
	days, index, start := playerDays(now, loc, playersOverviewDays)
	if err := s.playerDayCounts(ctx, `SELECT to_char(create_time AT TIME ZONE $2, 'YYYY-MM-DD'), count(*) FROM users WHERE create_time >= $1 AND id <> '00000000-0000-0000-0000-000000000000' GROUP BY 1`,
		[]any{start, zone}, index, days, func(d *playerDay, n int64) { d.NewPlayers = n }); err != nil {
		return nil, err
	}
	if err := s.playerDayCounts(ctx, `SELECT to_char(created_at AT TIME ZONE $2, 'YYYY-MM-DD'), count(DISTINCT user_id) FROM base_activity WHERE `+activeSignin+` AND created_at >= $1 GROUP BY 1`,
		[]any{start, zone}, index, days, func(d *playerDay, n int64) { d.ActivePlayers = n }); err != nil {
		return nil, err
	}
	last := len(days) - 1
	t := playerTotals{NewToday: days[last].NewPlayers, NewYesterday: days[last-1].NewPlayers, ActiveToday: days[last].ActivePlayers, ActiveYesterday: days[last-1].ActivePlayers}
	week := start.AddDate(0, 0, playersOverviewDays-7)
	err := s.db.QueryRowContext(ctx, `SELECT
		(SELECT count(*) FROM users WHERE id <> '00000000-0000-0000-0000-000000000000'),
		(SELECT count(DISTINCT user_id) FROM base_activity WHERE `+activeSignin+` AND created_at >= $1),
		(SELECT count(DISTINCT user_id) FROM base_activity WHERE `+activeSignin+` AND created_at >= $2),
		(SELECT count(DISTINCT user_id) FROM base_restriction WHERE kind='suspend' AND status='active' AND ends_at > now()),
		(SELECT count(DISTINCT user_id) FROM base_restriction WHERE kind='mute' AND status='active' AND ends_at > now()),
		(SELECT count(*) FROM base_restriction WHERE kind='warn' AND created_at >= $2),
		(SELECT count(*) FROM base_player_report WHERE status IN ('open','reviewing')),
		(SELECT count(*) FROM base_account_deletion)`, week, start).Scan(&t.Players, &t.Active7, &t.Active30, &t.Suspended, &t.Muted, &t.Warned30, &t.OpenReports, &t.PendingDeletions)
	if err != nil {
		return nil, err
	}
	platforms, err := s.playerShares(ctx, "platform", start, 6)
	if err != nil {
		return nil, err
	}
	countries, err := s.playerShares(ctx, "country", start, 6)
	if err != nil {
		return nil, err
	}
	rows, err := s.db.QueryContext(ctx, `SELECT id, username, COALESCE(display_name, ''), create_time FROM users WHERE id <> '00000000-0000-0000-0000-000000000000' ORDER BY create_time DESC, id LIMIT 6`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	recent := []playerRecent{}
	for rows.Next() {
		var v playerRecent
		if err := rows.Scan(&v.ID, &v.Username, &v.DisplayName, &v.CreatedAt); err != nil {
			return nil, err
		}
		recent = append(recent, v)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return map[string]any{
		"timezone":  zone,
		"totals":    t,
		"days":      days,
		"platforms": platforms,
		"countries": countries,
		"recent":    recent,
	}, nil
}

func (s *service) playersOverviewGet(w http.ResponseWriter, r *http.Request) {
	out, err := s.playersOverview(r.Context(), time.Now())
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}
