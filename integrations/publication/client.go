package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama/v3/internal/localized"
)

const commentsPerMinute = 5

func (s *service) clientRPCs() map[string]clientRPC {
	return map[string]clientRPC{
		"publication_faq_list":            s.rpcFaqList,
		"publication_news_list":           s.rpcNewsList,
		"publication_news_get":            s.rpcNewsGet,
		"publication_news_by_slug":        s.rpcNewsGet,
		"publication_news_seen":           s.rpcNewsSeen,
		"publication_news_comments":       s.rpcNewsComments,
		"publication_news_comment":        s.rpcNewsComment,
		"publication_news_comment_delete": s.rpcNewsCommentDelete,
		"publication_news_unread":         s.rpcNewsUnread,
		"publication_news_react":          s.rpcNewsReact,
		"publication_news_reaction_types": s.rpcNewsReactionTypes,
		"publication_inbox":               s.rpcInbox,
		"publication_inbox_claim":         s.rpcInboxClaim,
		"publication_inbox_seen":          s.rpcInboxSeen,
		"publication_otp_request":         s.rpcOTPRequest,
		"publication_otp_verify":          s.rpcOTPVerify,
		"publication_phone":               s.rpcPhone,
		"publication_shad_login":          s.rpcShadLogin,
		"publication_shad_status":         s.rpcShadStatus,
		"publication_banners":             s.rpcBanners,
		"publication_banner_view":         s.rpcBannerView,
		"publication_banner_click":        s.rpcBannerClick,
		"publication_sponsors":            s.rpcSponsors,
		"publication_sponsor_view":        s.rpcSponsorView,
		"publication_sponsor_click":       s.rpcSponsorClick,
		"publication_push_register":       s.rpcPushRegister,
		"publication_push_unregister":     s.rpcPushUnregister,
		"publication_push_devices":        s.rpcPushDevices,
		"publication_notify_prefs":        s.rpcNotifyPrefs,
		"publication_notify_prefs_set":    s.rpcNotifyPrefsSet,
		"publication_notification_opened": s.rpcNotificationOpened,
	}
}

func readCursor(cursor string) (int, error) {
	cursor = strings.TrimSpace(cursor)
	if cursor == "" {
		return 0, nil
	}
	n, err := strconv.Atoi(cursor)
	if err != nil || n < 0 || n > 1000000 {
		return 0, badRequest("INVALID_CURSOR", "cursor", "cursor is not valid")
	}
	return n, nil
}

func clampLimit(n, def, max int) int {
	if n <= 0 {
		return def
	}
	if n > max {
		return max
	}
	return n
}

func nextCursor(offset, limit, got int) string {
	if got < limit {
		return ""
	}
	return strconv.Itoa(offset + limit)
}

func parseI18n(raw string) i18n {
	return localized.Parse(raw)
}

func (s *service) clientLang(ctx context.Context, userID, requested string) (*localized.Set, string, error) {
	return localized.ForUser(ctx, s.db, userID, requested)
}

func (s *service) rpcFaqList(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		CategoryKey string `json:"categoryKey"`
		Q           string `json:"q"`
		Lang        string `json:"lang"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	langs, lang, err := s.clientLang(ctx, userID, in.Lang)
	if err != nil {
		return nil, err
	}
	categories := []map[string]any{}
	rows, err := s.db.QueryContext(ctx, `SELECT c.key, c.name::text FROM base_category c WHERE c.key_type='faq'
		AND EXISTS (SELECT 1 FROM publication_faq f WHERE f.category_id=c.id AND f.is_active) ORDER BY c.sort, c.key`)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		var key, name string
		if err := rows.Scan(&key, &name); err != nil {
			rows.Close()
			return nil, err
		}
		categories = append(categories, map[string]any{"key": key, "name": langs.Resolve(parseI18n(name), lang)})
	}
	rows.Close()
	where := &sqlWhere{}
	where.add("f.is_active")
	if k := strings.TrimSpace(in.CategoryKey); k != "" {
		where.add("c.key = ?", k)
	}
	if q := strings.TrimSpace(in.Q); q != "" {
		if len([]rune(q)) > 100 {
			return nil, badRequest("QUERY_TOO_LONG", "q", "search text is too long")
		}
		n := where.next()
		where.args = append(where.args, likePattern(q))
		where.parts = append(where.parts, "(COALESCE("+translatedSearch("f.question")+",'') ILIKE "+n+" OR COALESCE("+translatedSearch("f.answer")+",'') ILIKE "+n+")")
	}
	rows, err = s.db.QueryContext(ctx, `SELECT f.id::text, f.question::text, f.answer::text, COALESCE(c.key,'') FROM publication_faq f LEFT JOIN base_category c ON c.id=f.category_id`+
		where.sql()+` ORDER BY f.sort, f.created_at DESC, f.id LIMIT 500`, where.args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []map[string]any{}
	for rows.Next() {
		var id, q, a, key string
		if err := rows.Scan(&id, &q, &a, &key); err != nil {
			return nil, err
		}
		answer := langs.Resolve(parseI18n(a), lang)
		var cat any
		if key != "" {
			cat = key
		}
		items = append(items, map[string]any{"id": id, "question": langs.Resolve(parseI18n(q), lang), "answer": answer, "answerHtml": renderMarkdown(answer), "categoryKey": cat})
	}
	return map[string]any{"lang": lang, "categories": categories, "items": items}, rows.Err()
}

const commentClientJSON = `jsonb_build_object('id',m.id,'userId',m.user_id,'username',u.username,'displayName',u.display_name,'avatarUrl',u.avatar_url,'message',m.message,
	'parentId',m.parent_id,'isAccepted',m.is_accepted,'mine',m.user_id=$2::uuid,'createdAt',m.created_at)`

func (s *service) rpcNewsComments(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		NewsID string `json:"newsId"`
		Limit  int    `json:"limit"`
		Cursor string `json:"cursor"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	if _, err := s.visibleNews(ctx, s.db, userID, in.NewsID, true); err != nil {
		return nil, err
	}
	limit := clampLimit(in.Limit, 20, 50)
	offset, err := readCursor(in.Cursor)
	if err != nil {
		return nil, err
	}
	rows, err := s.db.QueryContext(ctx, `SELECT `+commentClientJSON+`::text FROM publication_news_comment m JOIN users u ON u.id=m.user_id
		WHERE m.news_id=$1 AND m.parent_id IS NULL AND (m.is_accepted OR m.user_id=$2::uuid)
		ORDER BY m.created_at DESC, m.id DESC LIMIT $3 OFFSET $4`, in.NewsID, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	roots := []map[string]any{}
	ids := []string{}
	for rows.Next() {
		var raw string
		if err := rows.Scan(&raw); err != nil {
			rows.Close()
			return nil, err
		}
		item := map[string]any{}
		_ = json.Unmarshal([]byte(raw), &item)
		item["replies"] = []map[string]any{}
		roots = append(roots, item)
		ids = append(ids, item["id"].(string))
	}
	rows.Close()
	if len(ids) > 0 {
		rows, err := s.db.QueryContext(ctx, `SELECT `+commentClientJSON+`::text FROM publication_news_comment m JOIN users u ON u.id=m.user_id
			WHERE m.news_id=$1 AND m.parent_id = ANY($3::uuid[]) AND (m.is_accepted OR m.user_id=$2::uuid)
			ORDER BY m.created_at, m.id LIMIT 2000`, in.NewsID, userID, "{"+strings.Join(ids, ",")+"}")
		if err != nil {
			return nil, err
		}
		byID := map[string]map[string]any{}
		for _, r := range roots {
			byID[r["id"].(string)] = r
		}
		for rows.Next() {
			var raw string
			if err := rows.Scan(&raw); err != nil {
				rows.Close()
				return nil, err
			}
			item := map[string]any{}
			_ = json.Unmarshal([]byte(raw), &item)
			parent, _ := item["parentId"].(string)
			if root := byID[parent]; root != nil {
				root["replies"] = append(root["replies"].([]map[string]any), item)
			}
		}
		rows.Close()
	}
	return map[string]any{"items": roots, "cursor": nextCursor(offset, limit, len(roots))}, nil
}

func (s *service) rpcNewsComment(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		NewsID   string `json:"newsId"`
		Message  string `json:"message"`
		ParentID string `json:"parentId"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	msg, err := cleanMessage(in.Message)
	if err != nil {
		return nil, err
	}
	parentID, err := cleanUUID("parentId", in.ParentID, false)
	if err != nil {
		return nil, err
	}
	var out map[string]any
	err = s.inTx(ctx, func(tx *sql.Tx) error {
		row, err := s.visibleNews(ctx, tx, userID, in.NewsID, false)
		if err != nil {
			return err
		}
		if !row.AllowComment {
			return badRequest("COMMENT_NOT_ALLOWED", "newsId", "comments are closed on this news")
		}
		if _, err := tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(hashtext('publication-comment:' || $1))`, userID); err != nil {
			return err
		}
		var recent int
		if err := tx.QueryRowContext(ctx, `SELECT count(*) FROM publication_news_comment WHERE user_id=$1 AND created_at > now() - interval '1 minute'`, userID).Scan(&recent); err != nil {
			return err
		}
		st, err := loadNewsSettings(ctx, tx)
		if err != nil {
			return err
		}
		if recent >= st.CommentsPerMinute {
			return fail(http.StatusTooManyRequests, "COMMENT_RATE_LIMITED", "", "too many comments; wait a minute")
		}
		var parent *string
		if parentID != nil {
			var root sql.NullString
			var accepted bool
			var owner string
			err := tx.QueryRowContext(ctx, `SELECT parent_id::text, is_accepted, user_id::text FROM publication_news_comment WHERE id=$1 AND news_id=$2`, *parentID, row.ID).Scan(&root, &accepted, &owner)
			if errors.Is(err, sql.ErrNoRows) || (err == nil && !accepted && owner != userID) {
				return badRequest("PARENT_COMMENT_NOT_FOUND", "parentId", "parent comment not found on this news")
			}
			if err != nil {
				return err
			}
			p := *parentID
			if root.Valid {
				p = root.String
			}
			parent = &p
		}
		id := uuid.Must(uuid.NewV4()).String()
		if _, err := tx.ExecContext(ctx, `INSERT INTO publication_news_comment (id, news_id, user_id, parent_id, message, is_accepted) VALUES ($1,$2,$3,$4,$5,$6)`,
			id, row.ID, userID, parent, msg, row.FreeComment); err != nil {
			return err
		}
		var raw string
		if err := tx.QueryRowContext(ctx, `SELECT `+commentClientJSON+`::text FROM publication_news_comment m JOIN users u ON u.id=m.user_id WHERE m.id=$1`, id, userID).Scan(&raw); err != nil {
			return err
		}
		out = map[string]any{}
		_ = json.Unmarshal([]byte(raw), &out)
		out["replies"] = []map[string]any{}
		return nil
	})
	return out, err
}

func (s *service) unreadCount(ctx context.Context, userID string) (int64, error) {
	var n int64
	err := s.db.QueryRowContext(ctx, `SELECT count(*) FROM publication_notification_recipient r JOIN publication_notification n ON n.id=r.notification_id
		WHERE r.user_id=$1 AND n.channel IN ('in_app','push_in_app') AND r.status='sent' AND r.seen_at IS NULL`, userID).Scan(&n)
	return n, err
}

func (s *service) rpcInbox(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		Limit  int    `json:"limit"`
		Cursor string `json:"cursor"`
		Lang   string `json:"lang"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	langs, lang, err := s.clientLang(ctx, userID, in.Lang)
	if err != nil {
		return nil, err
	}
	limit := clampLimit(in.Limit, 20, 50)
	offset, err := readCursor(in.Cursor)
	if err != nil {
		return nil, err
	}
	rows, err := s.db.QueryContext(ctx, `SELECT n.id::text, n.title::text, n.body::text, COALESCE(n.action::text,'null'), n.created_at, r.seen_at IS NOT NULL, r.vars::text, n.image_url,
		COALESCE(c.key,''), COALESCE(c.name::text,'{}'), r.opened_at IS NOT NULL,
		COALESCE((SELECT jsonb_build_object('id',p.id,'key',p.key,'name',p.name,'items',p.items) FROM economy_prize p WHERE p.id=n.prize_id)::text,''), r.claimed_at
		FROM publication_notification_recipient r JOIN publication_notification n ON n.id=r.notification_id LEFT JOIN publication_notify_category c ON c.id=n.category_id
		WHERE r.user_id=$1 AND n.channel IN ('in_app','push_in_app') AND r.status='sent'
		ORDER BY n.created_at DESC, n.id DESC LIMIT $2 OFFSET $3`, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []map[string]any{}
	for rows.Next() {
		var id, title, body, act, varsRaw, image, catKey, catName string
		var created time.Time
		var seen, opened bool
		var prizeRaw string
		var claimed sql.NullTime
		if err := rows.Scan(&id, &title, &body, &act, &created, &seen, &varsRaw, &image, &catKey, &catName, &opened, &prizeRaw, &claimed); err != nil {
			return nil, err
		}
		var vars map[string]string
		_ = json.Unmarshal([]byte(varsRaw), &vars)
		text := renderVars(langs.Resolve(parseI18n(body), lang), vars)
		var a *action
		_ = json.Unmarshal([]byte(act), &a)
		item := map[string]any{"id": id, "title": renderVars(langs.Resolve(parseI18n(title), lang), vars), "body": text, "bodyHtml": renderMarkdown(text),
			"action": resolveAction(langs, a, lang), "createdAt": created.UTC(), "seen": seen, "opened": opened}
		if image != "" {
			item["imageUrl"] = image
		}
		if catKey != "" {
			item["category"] = map[string]any{"key": catKey, "name": langs.Resolve(parseI18n(catName), lang)}
		}
		if prizeRaw != "" {
			var pz struct {
				ID    string          `json:"id"`
				Key   string          `json:"key"`
				Name  json.RawMessage `json:"name"`
				Items json.RawMessage `json:"items"`
			}
			if json.Unmarshal([]byte(prizeRaw), &pz) == nil {
				item["prize"] = map[string]any{"id": pz.ID, "key": pz.Key, "name": langs.Resolve(parseI18n(string(pz.Name)), lang), "items": pz.Items}
				item["claimed"] = claimed.Valid
				if claimed.Valid {
					item["claimedAt"] = claimed.Time.UTC()
				}
			}
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	unread, err := s.unreadCount(ctx, userID)
	if err != nil {
		return nil, err
	}
	return map[string]any{"lang": lang, "items": items, "unread": unread, "cursor": nextCursor(offset, limit, len(items))}, nil
}

func (s *service) rpcInboxSeen(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		IDs []string `json:"ids"`
		All bool     `json:"all"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	switch {
	case in.All:
		if _, err := s.db.ExecContext(ctx, `UPDATE publication_notification_recipient r SET seen_at=now() FROM publication_notification n
			WHERE n.id=r.notification_id AND n.channel IN ('in_app','push_in_app') AND r.user_id=$1 AND r.status='sent' AND r.seen_at IS NULL`, userID); err != nil {
			return nil, err
		}
	case len(in.IDs) > 0:
		if len(in.IDs) > 200 {
			return nil, badRequest("TOO_MANY_IDS", "ids", "at most 200 ids")
		}
		ids := make([]string, 0, len(in.IDs))
		for _, raw := range in.IDs {
			id, err := cleanUUID("ids", raw, true)
			if err != nil {
				return nil, err
			}
			ids = append(ids, *id)
		}
		if _, err := s.db.ExecContext(ctx, `UPDATE publication_notification_recipient SET seen_at=now()
			WHERE user_id=$1 AND notification_id = ANY($2::uuid[]) AND status='sent' AND seen_at IS NULL`, userID, "{"+strings.Join(ids, ",")+"}"); err != nil {
			return nil, err
		}
	default:
		return nil, badRequest("IDS_REQUIRED", "ids", "pass ids or all:true")
	}
	unread, err := s.unreadCount(ctx, userID)
	if err != nil {
		return nil, err
	}
	return map[string]any{"unread": unread}, nil
}
