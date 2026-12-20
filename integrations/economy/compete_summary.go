package main

import (
	"context"
	"database/sql"
	"net/http"
)

type competeCount struct {
	key   string
	table string
	query string
}

var competeCounts = []competeCount{
	{"cups", "cup", `SELECT count(*) FROM cup`},
	{"cupsLive", "cup", `SELECT count(*) FROM cup WHERE status IN ('signup','running')`},
	{"cupsUpcoming", "cup", `SELECT count(*) FROM cup WHERE status='upcoming'`},
	{"cupTemplates", "cup_template", `SELECT count(*) FROM cup_template`},
	{"cupPayoutsFailed", "cup_payout", `SELECT count(*) FROM cup_payout WHERE status='failed'`},
	{"leagues", "trophy_league", `SELECT count(*) FROM trophy_league`},
	{"trophyPlayers", "trophy_player", `SELECT count(*) FROM trophy_player`},
	{"clans", "clan", `SELECT count(*) FROM clan`},
	{"warConfigs", "clan_war_config", `SELECT count(*) FROM clan_war_config`},
	{"warsLive", "clan_war_round", `SELECT count(*) FROM clan_war_round WHERE status IN ('signup','active')`},
	{"uploadsPending", "clan_upload", `SELECT count(*) FROM clan_upload WHERE status='pending'`},
	{"clanPayoutsFailed", "clan_payout", `SELECT count(*) FROM clan_payout WHERE status='failed'`},
	{"boards", "leaderboardx_board", `SELECT count(*) FROM leaderboardx_board`},
	{"boardPlayers7", "leaderboardx_score_log", `SELECT count(DISTINCT user_id) FROM leaderboardx_score_log WHERE created_at >= now() - interval '7 days'`},
	{"boardPlayersPrev7", "leaderboardx_score_log", `SELECT count(DISTINCT user_id) FROM leaderboardx_score_log WHERE created_at >= now() - interval '14 days' AND created_at < now() - interval '7 days'`},
	{"boardPayoutsFailed", "leaderboardx_result", `SELECT count(*) FROM leaderboardx_result WHERE status='failed'`},
	{"chapters", "campaign_chapter", `SELECT count(*) FROM campaign_chapter`},
	{"stages", "campaign_stage", `SELECT count(*) FROM campaign_stage`},
	{"stagePlaysToday", "campaign_attempt", `SELECT count(*) FROM campaign_attempt WHERE started_at >= now() - interval '24 hours'`},
	{"stagePlaysPrevDay", "campaign_attempt", `SELECT count(*) FROM campaign_attempt WHERE started_at >= now() - interval '48 hours' AND started_at < now() - interval '24 hours'`},
	{"stagePlays30", "campaign_attempt", `SELECT count(*) FROM campaign_attempt WHERE started_at >= now() - interval '30 days'`},
	{"stageWins30", "campaign_attempt", `SELECT count(*) FROM campaign_attempt WHERE started_at >= now() - interval '30 days' AND success`},
	{"packs", "quiz_pack", `SELECT count(*) FROM quiz_pack`},
	{"questions", "quiz_question", `SELECT count(*) FROM quiz_question`},
	{"quizPlaysToday", "quiz_session", `SELECT count(*) FROM quiz_session WHERE started_at >= now() - interval '24 hours'`},
	{"quizPlaysPrevDay", "quiz_session", `SELECT count(*) FROM quiz_session WHERE started_at >= now() - interval '48 hours' AND started_at < now() - interval '24 hours'`},
	{"quizPlays30", "quiz_session", `SELECT count(*) FROM quiz_session WHERE started_at >= now() - interval '30 days'`},
	{"quizPassed30", "quiz_session", `SELECT count(*) FROM quiz_session WHERE started_at >= now() - interval '30 days' AND passed`},
	{"duelsLive", "quiz_duel", `SELECT count(*) FROM quiz_duel WHERE status IN ('waiting','invited','active')`},
	{"reportsOpen", "quiz_question_report", `SELECT count(*) FROM quiz_question_report WHERE status='open'`},
}

type competeSeries struct {
	key   string
	table string
	expr  string
}

var competeDaily = []competeSeries{
	{"stagePlays", "campaign_attempt", `(SELECT count(*) FROM campaign_attempt x WHERE x.started_at >= d AND x.started_at < d + interval '1 day')`},
	{"stageWins", "campaign_attempt", `(SELECT count(*) FROM campaign_attempt x WHERE x.started_at >= d AND x.started_at < d + interval '1 day' AND x.success)`},
	{"quizPlays", "quiz_session", `(SELECT count(*) FROM quiz_session x WHERE x.started_at >= d AND x.started_at < d + interval '1 day')`},
	{"quizPassed", "quiz_session", `(SELECT count(*) FROM quiz_session x WHERE x.started_at >= d AND x.started_at < d + interval '1 day' AND x.passed)`},
	{"scores", "leaderboardx_score_log", `(SELECT count(*) FROM leaderboardx_score_log x WHERE x.created_at >= d AND x.created_at < d + interval '1 day')`},
}

func (s *service) competeTables(ctx context.Context) (map[string]bool, error) {
	seen := map[string]bool{}
	names := []string{}
	for _, c := range competeCounts {
		if !seen[c.table] {
			seen[c.table] = true
			names = append(names, c.table)
		}
	}
	out := map[string]bool{}
	for _, n := range names {
		var ok bool
		if err := s.db.QueryRowContext(ctx, `SELECT to_regclass('public.' || $1) IS NOT NULL`, n).Scan(&ok); err != nil {
			return nil, err
		}
		out[n] = ok
	}
	return out, nil
}

func (s *service) consoleCompeteSummary(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	tables, err := s.competeTables(ctx)
	if err != nil {
		s.writeError(w, err)
		return
	}
	counts := map[string]int64{}
	for _, c := range competeCounts {
		if !tables[c.table] {
			continue
		}
		var n int64
		if err := s.db.QueryRowContext(ctx, c.query).Scan(&n); err != nil {
			s.writeError(w, err)
			return
		}
		counts[c.key] = n
	}
	daily, err := s.competeDailyRows(ctx, tables)
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"counts": counts, "daily": daily})
}

func (s *service) competeDailyRows(ctx context.Context, tables map[string]bool) ([]map[string]any, error) {
	cols := `to_char(d, 'YYYY-MM-DD')`
	keys := []string{}
	for _, c := range competeDaily {
		if !tables[c.table] {
			continue
		}
		cols += ", " + c.expr
		keys = append(keys, c.key)
	}
	rows, err := s.db.QueryContext(ctx, `SELECT `+cols+` FROM generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d ORDER BY d`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []map[string]any{}
	for rows.Next() {
		var day string
		vals := make([]sql.NullInt64, len(keys))
		dest := []any{&day}
		for i := range vals {
			dest = append(dest, &vals[i])
		}
		if err := rows.Scan(dest...); err != nil {
			return nil, err
		}
		row := map[string]any{"day": day}
		for i, k := range keys {
			row[k] = vals[i].Int64
		}
		out = append(out, row)
	}
	return out, rows.Err()
}
