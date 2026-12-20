package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
)

type systemCount struct {
	name   string
	tables []string
	query  string
}

var systemCounts = []systemCount{
	{"storage", []string{"storage"}, `SELECT count(*) FROM storage`},
	{"storage7", []string{"storage"}, `SELECT count(*) FROM storage WHERE update_time >= now() - interval '7 days'`},
	{"storagePrev7", []string{"storage"}, `SELECT count(*) FROM storage WHERE update_time >= now() - interval '14 days' AND update_time < now() - interval '7 days'`},
	{"collections", []string{"storage"}, `SELECT count(DISTINCT collection) FROM storage`},
	{"groups", []string{"groups"}, `SELECT count(*) FROM groups WHERE disable_time = '1970-01-01 00:00:00+00'`},
	{"groups7", []string{"groups"}, `SELECT count(*) FROM groups WHERE create_time >= now() - interval '7 days'`},
	{"configKeys", []string{"base_config_key"}, `SELECT count(*) FROM base_config_key`},
	{"activeConfigKeys", []string{"base_config_key"}, `SELECT count(*) FROM base_config_key WHERE is_active`},
	{"configChanges7", []string{"base_config_history"}, `SELECT count(*) FROM base_config_history WHERE created_at >= now() - interval '7 days'`},
	{"configChangesPrev7", []string{"base_config_history"}, `SELECT count(*) FROM base_config_history WHERE created_at >= now() - interval '14 days' AND created_at < now() - interval '7 days'`},
	{"entries", []string{"assets_entry"}, `SELECT count(*) FROM assets_entry`},
	{"entryEdits7", []string{"assets_entry_history"}, `SELECT count(*) FROM assets_entry_history WHERE created_at >= now() - interval '7 days'`},
	{"entryEditsPrev7", []string{"assets_entry_history"}, `SELECT count(*) FROM assets_entry_history WHERE created_at >= now() - interval '14 days' AND created_at < now() - interval '7 days'`},
	{"dataPacks", []string{"assets_pack"}, `SELECT count(*) FROM assets_pack WHERE status = 'ready'`},
	{"liveDataPacks", []string{"assets_pack"}, `SELECT count(*) FROM assets_pack WHERE active`},
	{"contentPacks", []string{"content_pack"}, `SELECT count(*) FROM content_pack WHERE status = 'ready'`},
	{"liveContentPacks", []string{"content_pack"}, `SELECT count(*) FROM content_pack WHERE active`},
	{"apiKeys", []string{"devkit_api_key"}, `SELECT count(*) FROM devkit_api_key WHERE revoked_at IS NULL AND (expires_at IS NULL OR expires_at > now())`},
	{"keysExpiring", []string{"devkit_api_key"}, `SELECT count(*) FROM devkit_api_key WHERE revoked_at IS NULL AND expires_at > now() AND expires_at < now() + interval '7 days'`},
	{"keysExpired", []string{"devkit_api_key"}, `SELECT count(*) FROM devkit_api_key WHERE revoked_at IS NULL AND expires_at <= now()`},
	{"keyUses", []string{"devkit_api_key"}, `SELECT COALESCE(sum(use_count), 0) FROM devkit_api_key`},
	{"customErrors", []string{"devkit_error_message"}, `SELECT count(*) FROM devkit_error_message`},
	{"transfers30", []string{"base_config_transfer_run"}, `SELECT count(*) FROM base_config_transfer_run WHERE created_at >= now() - interval '30 days'`},
}

func (s *service) systemTables(ctx context.Context) (map[string]bool, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT tablename FROM pg_tables WHERE schemaname = current_schema()`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]bool{}
	for rows.Next() {
		var name string
		if err := rows.Scan(&name); err != nil {
			return nil, err
		}
		out[name] = true
	}
	return out, rows.Err()
}

func (s *service) systemSummary(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	have, err := s.systemTables(ctx)
	if err != nil {
		s.writeError(w, err)
		return
	}
	counts := map[string]int64{}
	for _, c := range systemCounts {
		ok := true
		for _, t := range c.tables {
			ok = ok && have[t]
		}
		if !ok {
			counts[c.name] = 0
			continue
		}
		var n int64
		if err := s.db.QueryRowContext(ctx, c.query).Scan(&n); err != nil {
			s.writeError(w, err)
			return
		}
		counts[c.name] = n
	}
	out := map[string]any{"counts": counts}
	update := map[string]any{"status": "never"}
	if have["base_updates_state"] {
		var status, errText string
		var result []byte
		var checkedAt *string
		err := s.db.QueryRowContext(ctx, `SELECT status, error, COALESCE(result::text, ''), to_char(checked_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') FROM base_updates_state WHERE id = 1`).Scan(&status, &errText, &result, &checkedAt)
		if err == nil {
			update["status"] = status
			if checkedAt != nil {
				update["checkedAt"] = *checkedAt
			}
			if len(result) > 0 {
				var res map[string]any
				if json.Unmarshal(result, &res) == nil {
					if n, ok := res["aheadBy"].(float64); ok {
						update["aheadBy"] = int64(n)
					}
				}
			}
		} else if !errors.Is(err, sql.ErrNoRows) {
			s.writeError(w, err)
			return
		}
	}
	out["update"] = update
	daily, err := s.systemDaily(ctx, have)
	if err != nil {
		s.writeError(w, err)
		return
	}
	out["daily"] = daily
	writeJSON(w, http.StatusOK, out)
}

func (s *service) systemDaily(ctx context.Context, have map[string]bool) ([]map[string]any, error) {
	part := func(table, col string) string {
		if !have[table] {
			return `0`
		}
		return `(SELECT count(*) FROM ` + table + ` x WHERE x.` + col + ` >= d AND x.` + col + ` < d + interval '1 day')`
	}
	rows, err := s.db.QueryContext(ctx, `SELECT to_char(d, 'YYYY-MM-DD'), `+
		part("storage", "update_time")+`, `+
		part("assets_entry_history", "created_at")+`, `+
		part("base_config_history", "created_at")+`, `+
		part("groups", "create_time")+`
		FROM generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d ORDER BY d`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []map[string]any{}
	for rows.Next() {
		var day string
		var storage, data, config, groups int64
		if err := rows.Scan(&day, &storage, &data, &config, &groups); err != nil {
			return nil, err
		}
		out = append(out, map[string]any{"day": day, "storage": storage, "data": data, "config": config, "groups": groups})
	}
	return out, rows.Err()
}
