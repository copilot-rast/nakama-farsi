package main

import (
	"context"
	"net/http"
)

const playerMessage = `m.code=0 AND m.sender_id<>'00000000-0000-0000-0000-000000000000'::uuid AND COALESCE(m.content->>'type','')<>'clan_system'`

func (s *service) communitySummary(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	counts := map[string]int64{}
	for name, query := range map[string]string{
		"messagesToday":      `SELECT count(*) FROM message m WHERE ` + playerMessage + ` AND m.create_time >= now() - interval '24 hours'`,
		"messagesPrevDay":    `SELECT count(*) FROM message m WHERE ` + playerMessage + ` AND m.create_time >= now() - interval '48 hours' AND m.create_time < now() - interval '24 hours'`,
		"senders7":           `SELECT count(DISTINCT m.sender_id) FROM message m WHERE ` + playerMessage + ` AND m.create_time >= now() - interval '7 days'`,
		"sendersPrev7":       `SELECT count(DISTINCT m.sender_id) FROM message m WHERE ` + playerMessage + ` AND m.create_time >= now() - interval '14 days' AND m.create_time < now() - interval '7 days'`,
		"openReports":        `SELECT count(*) FROM base_chat_report WHERE status='open'`,
		"filterFlags":        `SELECT count(*) FROM base_chat_report WHERE status='open' AND source='filter'`,
		"openPlayerReports":  `SELECT count(*) FROM base_player_report WHERE status IN ('open','reviewing')`,
		"reports":            `SELECT (SELECT count(*) FROM base_chat_report)+(SELECT count(*) FROM base_player_report)`,
		"reports7":           `SELECT (SELECT count(*) FROM base_chat_report WHERE created_at >= now() - interval '7 days')+(SELECT count(*) FROM base_player_report WHERE created_at >= now() - interval '7 days')`,
		"resolved30":         `SELECT (SELECT count(*) FROM base_chat_report WHERE status<>'open' AND created_at >= now() - interval '30 days')+(SELECT count(*) FROM base_player_report WHERE status IN ('resolved','dismissed') AND created_at >= now() - interval '30 days')`,
		"reports30":          `SELECT (SELECT count(*) FROM base_chat_report WHERE created_at >= now() - interval '30 days')+(SELECT count(*) FROM base_player_report WHERE created_at >= now() - interval '30 days')`,
		"words":              `SELECT count(*) FROM base_chat_word`,
		"activeWords":        `SELECT count(*) FROM base_chat_word WHERE is_active`,
		"quotaRules":         `SELECT count(*) FROM base_chat_quota_rule`,
		"activeQuotaRules":   `SELECT count(*) FROM base_chat_quota_rule WHERE is_active`,
		"quotaBlocked7":      `SELECT COALESCE(sum(blocked),0) FROM base_chat_quota_day WHERE day > current_date - 7`,
		"stickerPacks":       `SELECT count(*) FROM base_sticker_pack`,
		"activeStickerPacks": `SELECT count(*) FROM base_sticker_pack WHERE is_active`,
		"voiceRooms":         `SELECT count(*) FROM base_voice_room WHERE expires_at > now()`,
		"matchChats":         `SELECT count(*) FROM base_comm_channel WHERE status='open'`,
		"mutes":              `SELECT count(*) FROM base_restriction WHERE kind='mute' AND status='active' AND (ends_at IS NULL OR ends_at > now())`,
		"tickets":            `SELECT count(*) FROM base_support_ticket`,
		"openTickets":        `SELECT count(*) FROM base_support_ticket WHERE status NOT IN ('resolved','closed')`,
		"waitingTickets":     `SELECT count(*) FROM base_support_ticket WHERE status IN ('open','awaiting_staff')`,
		"overdueTickets":     `SELECT count(*) FROM base_support_ticket WHERE status IN ('open','awaiting_staff') AND due_at < now()`,
		"unassignedTickets":  `SELECT count(*) FROM base_support_ticket WHERE status NOT IN ('resolved','closed') AND assignee=''`,
		"tickets7":           `SELECT count(*) FROM base_support_ticket WHERE created_at >= now() - interval '7 days'`,
		"resolvedTickets30":  `SELECT count(*) FROM base_support_ticket WHERE status IN ('resolved','closed') AND created_at >= now() - interval '30 days'`,
		"tickets30":          `SELECT count(*) FROM base_support_ticket WHERE created_at >= now() - interval '30 days'`,
		"rated":              `SELECT count(*) FROM base_support_ticket WHERE rating IS NOT NULL`,
		"waitingChats":       `SELECT count(*) FROM base_live_chat WHERE status='waiting'`,
		"activeChats":        `SELECT count(*) FROM base_live_chat WHERE status='active'`,
		"chats7":             `SELECT count(*) FROM base_live_chat WHERE created_at >= now() - interval '7 days'`,
	} {
		var n int64
		if err := s.db.QueryRowContext(ctx, query).Scan(&n); err != nil {
			s.writeError(w, err)
			return
		}
		counts[name] = n
	}
	out := map[string]any{"counts": counts}
	var avgFirst, avgRating *float64
	if err := s.db.QueryRowContext(ctx, `SELECT avg(EXTRACT(EPOCH FROM first_response_at - created_at) / 60) FILTER (WHERE first_response_at IS NOT NULL AND created_at > now() - interval '30 days'), avg(rating) FILTER (WHERE rating IS NOT NULL) FROM base_support_ticket`).Scan(&avgFirst, &avgRating); err != nil {
		s.writeError(w, err)
		return
	}
	if avgFirst != nil {
		out["avgFirstResponseMinutes"] = int(*avgFirst + 0.5)
	}
	if avgRating != nil {
		out["avgRating"] = float64(int(*avgRating*10+0.5)) / 10
	}
	online, err := agentsOnline(ctx, s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	out["agentsOnline"] = online
	daily, err := s.communityDaily(ctx)
	if err != nil {
		s.writeError(w, err)
		return
	}
	out["daily"] = daily
	writeJSON(w, http.StatusOK, out)
}

func (s *service) communityDaily(ctx context.Context) ([]map[string]any, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT to_char(d, 'YYYY-MM-DD'),
		(SELECT count(*) FROM message m WHERE `+playerMessage+` AND m.create_time >= d AND m.create_time < d + interval '1 day'),
		(SELECT count(*) FROM base_chat_report x WHERE x.created_at >= d AND x.created_at < d + interval '1 day') + (SELECT count(*) FROM base_player_report x WHERE x.created_at >= d AND x.created_at < d + interval '1 day'),
		(SELECT count(*) FROM base_support_ticket x WHERE x.created_at >= d AND x.created_at < d + interval '1 day'),
		(SELECT count(*) FROM base_live_chat x WHERE x.created_at >= d AND x.created_at < d + interval '1 day')
		FROM generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d ORDER BY d`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []map[string]any{}
	for rows.Next() {
		var day string
		var messages, reports, tickets, chats int64
		if err := rows.Scan(&day, &messages, &reports, &tickets, &chats); err != nil {
			return nil, err
		}
		out = append(out, map[string]any{"day": day, "messages": messages, "reports": reports, "tickets": tickets, "chats": chats})
	}
	return out, rows.Err()
}
