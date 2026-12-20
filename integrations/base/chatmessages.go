package main

import (
	"net/http"
	"strings"
	"time"

	"github.com/gofrs/uuid/v5"
)

const chatMessageJSON = `jsonb_build_object('id',m.id,'code',m.code,'kind',CASE m.stream_mode WHEN 2 THEN 'room' WHEN 3 THEN 'group' WHEN 4 THEN 'direct' ELSE 'other' END,
	'system',(m.sender_id='00000000-0000-0000-0000-000000000000'::uuid OR m.content->>'type'='clan_system'),
	'senderId',NULLIF(m.sender_id,'00000000-0000-0000-0000-000000000000'::uuid),'senderUsername',m.username,'senderName',COALESCE(su.display_name,''),
	'room',m.stream_label,'groupId',CASE WHEN m.stream_mode=3 THEN m.stream_subject END,'groupName',COALESCE(g.name,''),
	'peerId',CASE WHEN m.stream_mode=4 THEN CASE WHEN m.stream_subject=m.sender_id THEN m.stream_descriptor ELSE m.stream_subject END END,
	'peerUsername',COALESCE(pu.username,''),'peerName',COALESCE(pu.display_name,''),
	'content',m.content,'createdAt',m.create_time,'updatedAt',m.update_time)`

const chatMessageFrom = ` FROM message m LEFT JOIN users su ON su.id=m.sender_id LEFT JOIN groups g ON m.stream_mode=3 AND g.id=m.stream_subject
	LEFT JOIN users pu ON m.stream_mode=4 AND pu.id=CASE WHEN m.stream_subject=m.sender_id THEN m.stream_descriptor ELSE m.stream_subject END`

const chatMessageCountCap = 10000

func (s *service) chatMessageWhere(r *http.Request) (*sqlWhere, error) {
	where := &sqlWhere{}
	where.parts = append(where.parts, "m.code IN (0,1)")
	q := r.URL.Query()
	if v := strings.TrimSpace(q.Get("q")); v != "" {
		n := where.next()
		where.args = append(where.args, likePattern(v))
		where.parts = append(where.parts, "(m.content::text ILIKE "+n+" OR m.username ILIKE "+n+" OR su.display_name ILIKE "+n+" OR m.stream_label ILIKE "+n+" OR g.name ILIKE "+n+")")
	}
	switch q.Get("kind") {
	case "":
	case "room":
		where.parts = append(where.parts, "m.stream_mode=2")
	case "group":
		where.parts = append(where.parts, "m.stream_mode=3")
	case "direct":
		where.parts = append(where.parts, "m.stream_mode=4")
	default:
		return nil, badRequest("INVALID_FILTER", "kind", "kind must be room, group or direct")
	}
	switch q.Get("from") {
	case "":
	case "player":
		where.parts = append(where.parts, "m.sender_id<>'00000000-0000-0000-0000-000000000000'::uuid AND COALESCE(m.content->>'type','')<>'clan_system'")
	case "system":
		where.parts = append(where.parts, "(m.sender_id='00000000-0000-0000-0000-000000000000'::uuid OR m.content->>'type'='clan_system')")
	default:
		return nil, badRequest("INVALID_FILTER", "from", "from must be player or system")
	}
	if v := strings.TrimSpace(q.Get("senderId")); v != "" {
		if _, err := uuid.FromString(v); err != nil {
			return nil, badRequest("USER_NOT_FOUND", "senderId", "player id is not valid")
		}
		where.add("(m.sender_id = ?::uuid OR (m.stream_mode=4 AND (m.stream_subject = ?::uuid OR m.stream_descriptor = ?::uuid)))", v, v, v)
	}
	if v := strings.TrimSpace(q.Get("groupId")); v != "" {
		if _, err := uuid.FromString(v); err != nil {
			return nil, badRequest("INVALID_FILTER", "groupId", "group id is not valid")
		}
		where.add("m.stream_mode=3 AND m.stream_subject = ?::uuid", v)
	}
	if v := strings.TrimSpace(q.Get("room")); v != "" {
		where.add("m.stream_mode=2 AND m.stream_label = ?", v)
	}
	return where, nil
}

func (s *service) chatMessageList(w http.ResponseWriter, r *http.Request) {
	p := readPage(r)
	where, err := s.chatMessageWhere(r)
	if err != nil {
		s.writeError(w, err)
		return
	}
	var total int64
	if err := s.db.QueryRowContext(r.Context(), `SELECT count(*) FROM (SELECT 1`+chatMessageFrom+where.sql()+` LIMIT `+itoa(chatMessageCountCap)+`) x`, where.args...).Scan(&total); err != nil {
		s.writeError(w, err)
		return
	}
	n := len(where.args)
	rows, err := s.db.QueryContext(r.Context(), `SELECT `+chatMessageJSON+`::text`+chatMessageFrom+where.sql()+` ORDER BY m.create_time DESC, m.id LIMIT $`+itoa(n+1)+` OFFSET $`+itoa(n+2),
		append(append([]any{}, where.args...), p.Limit, p.Offset)...)
	if err != nil {
		s.writeError(w, err)
		return
	}
	items, err := rawRows(rows)
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "total": total, "capped": total >= chatMessageCountCap, "page": p.Page, "limit": p.Limit})
}

func (s *service) chatMessageDelete(w http.ResponseWriter, r *http.Request) {
	id := pathVar(r, "id")
	if _, err := uuid.FromString(id); err != nil {
		s.writeError(w, notFound("MESSAGE_NOT_FOUND"))
		return
	}
	var exists bool
	if err := s.db.QueryRowContext(r.Context(), `SELECT EXISTS (SELECT 1 FROM message WHERE id=$1)`, id).Scan(&exists); err != nil {
		s.writeError(w, err)
		return
	}
	if !exists {
		s.writeError(w, notFound("MESSAGE_NOT_FOUND"))
		return
	}
	if _, err := s.removeMessage(r.Context(), id); err != nil {
		s.writeError(w, err)
		return
	}
	_, _ = s.db.ExecContext(r.Context(), `UPDATE base_chat_report SET message_deleted=true WHERE message_id=$1::uuid`, id)
	writeJSON(w, http.StatusOK, map[string]any{})
}

func (s *service) chatMessagePurge(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Before string `json:"before"`
		DryRun bool   `json:"dryRun"`
	}
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	before, err := time.Parse(time.RFC3339, strings.TrimSpace(in.Before))
	if err != nil {
		s.writeError(w, badRequest("PURGE_DATE_REQUIRED", "before", "pick a date"))
		return
	}
	if before.After(time.Now()) {
		s.writeError(w, badRequest("PURGE_DATE_FUTURE", "before", "the date must be in the past"))
		return
	}
	if in.DryRun {
		var n int64
		if err := s.db.QueryRowContext(r.Context(), `SELECT count(*) FROM message WHERE create_time < $1`, before).Scan(&n); err != nil {
			s.writeError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"count": n})
		return
	}
	res, err := s.db.ExecContext(r.Context(), `DELETE FROM message WHERE create_time < $1`, before)
	if err != nil {
		s.writeError(w, err)
		return
	}
	n, _ := res.RowsAffected()
	writeJSON(w, http.StatusOK, map[string]any{"deleted": n})
}
