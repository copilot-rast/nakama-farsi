package main

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama-common/api"
	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/clusterkit"
	"github.com/heroiclabs/nakama/v3/internal/hookchain"
	"github.com/heroiclabs/nakama/v3/internal/voice"
	"google.golang.org/grpc/codes"
)

const (
	commsLinksFriends  = "friends"
	commsLinksEveryone = "everyone"
	commsLinksOff      = "off"

	commsEveryoneSpace = "players"
	commsLinkBatch     = 20
	commsLinkTimeout   = 30 * time.Second
	commsPeerLimit     = 60
)

func validCommsLinks(mode string) bool {
	return mode == commsLinksFriends || mode == commsLinksEveryone || mode == commsLinksOff
}

func commsPair(x, y string) (string, string) {
	if x < y {
		return x, y
	}
	return y, x
}

func commsPairSpace(a, b string) string {
	return "fr." + a + "." + b
}

type commsLinkRow struct {
	State        string
	Space        string
	Conversation string
	Err          string
}

func (s *service) commsServer(ctx context.Context) (*voice.CommsServer, voiceSettings, string) {
	settings, err := s.loadVoiceSettings(ctx, s.db)
	if err != nil {
		if !errors.Is(err, errVoiceSeal) {
			s.logger.Warn("Base comms links: %v", err)
		}
		return nil, settings, "COMMS_NOT_CONFIGURED"
	}
	if settings.Provider != voice.KindComms {
		return nil, settings, "COMMS_NOT_CONFIGURED"
	}
	if !settings.UserTokens {
		return nil, settings, "COMMS_TOKENS_DISABLED"
	}
	if settings.CommsLinks == commsLinksOff {
		return nil, settings, "COMMS_LINKS_OFF"
	}
	srv, err := voice.NewCommsServer(voice.Config{Values: settings.Config, Secrets: settings.Secrets}, s.voiceHTTP)
	if err != nil {
		return nil, settings, "COMMS_NOT_CONFIGURED"
	}
	return srv, settings, ""
}

func (s *service) commsRun(fn func(ctx context.Context)) {
	if s.commsSync {
		ctx, cancel := context.WithTimeout(context.Background(), commsLinkTimeout)
		defer cancel()
		fn(ctx)
		return
	}
	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), commsLinkTimeout)
		defer cancel()
		fn(ctx)
	}()
}

func (s *service) commsDisplayName(ctx context.Context, userID string) string {
	var name string
	_ = s.db.QueryRowContext(ctx, `SELECT COALESCE(NULLIF(display_name,''), username) FROM users WHERE id=$1::uuid`, userID).Scan(&name)
	return clip(name, 100)
}

func (s *service) commsMutual(ctx context.Context, a, b string) (bool, error) {
	var ok bool
	err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM user_edge WHERE source_id=$1::uuid AND destination_id=$2::uuid AND state=0)`, a, b).Scan(&ok)
	return ok, err
}

func (s *service) commsLinkRow(ctx context.Context, a, b string) (commsLinkRow, bool, error) {
	var r commsLinkRow
	err := s.db.QueryRowContext(ctx, `SELECT state, space, conversation_id, error FROM base_comms_link WHERE user_a=$1::uuid AND user_b=$2::uuid`, a, b).Scan(&r.State, &r.Space, &r.Conversation, &r.Err)
	if errors.Is(err, sql.ErrNoRows) {
		return r, false, nil
	}
	return r, err == nil, err
}

func (s *service) commsSaveLink(ctx context.Context, a, b string, r commsLinkRow) {
	if _, err := s.db.ExecContext(ctx, `INSERT INTO base_comms_link (user_a, user_b, state, space, conversation_id, error, updated_at) VALUES ($1::uuid,$2::uuid,$3,$4,$5,$6,now())
		ON CONFLICT (user_a, user_b) DO UPDATE SET state=EXCLUDED.state, space=EXCLUDED.space, conversation_id=EXCLUDED.conversation_id, error=EXCLUDED.error, updated_at=now()`,
		a, b, r.State, r.Space, r.Conversation, clip(r.Err, 300)); err != nil {
		s.logger.Warn("Base comms link not saved: %v", err)
	}
}

func commsErrText(err error) string {
	status, code := voice.CommsStatus(err)
	if status != 0 {
		if code == "" {
			code = http.StatusText(status)
		}
		return code
	}
	var pe *voice.ProviderError
	if errors.As(err, &pe) {
		return pe.Code
	}
	return "unavailable"
}

func (s *service) commsLink(ctx context.Context, srv *voice.CommsServer, x, y string) (commsLinkRow, error) {
	a, b := commsPair(x, y)
	prev, found, err := s.commsLinkRow(ctx, a, b)
	if err != nil {
		return prev, err
	}
	space := commsPairSpace(a, b)
	next := commsLinkRow{State: "linked", Space: space, Conversation: prev.Conversation}
	fail := func(err error) (commsLinkRow, error) {
		state := prev.State
		if !found {
			state = "unlinked"
		}
		s.commsSaveLink(ctx, a, b, commsLinkRow{State: state, Space: space, Conversation: next.Conversation, Err: commsErrText(err)})
		s.logger.Warn("Base comms link %s/%s failed: %v", a, b, err)
		return prev, err
	}
	for _, id := range []string{a, b} {
		if err := srv.PutUser(ctx, id, s.commsDisplayName(ctx, id)); err != nil {
			return fail(err)
		}
	}
	if err := srv.PutSpace(ctx, space, "friends"); err != nil {
		return fail(err)
	}
	for _, id := range []string{a, b} {
		if err := srv.PutMember(ctx, space, id); err != nil {
			return fail(err)
		}
	}
	conv, err := srv.Direct(ctx, a, b)
	if err != nil {
		return fail(err)
	}
	next.Conversation = conv
	if found && (prev.State == "unlinked" || prev.Err != "") {
		for _, id := range []string{a, b} {
			if err := srv.Unmute(ctx, conv, id); err != nil {
				if status, _ := voice.CommsStatus(err); status != http.StatusNotFound {
					return fail(err)
				}
			}
		}
	}
	s.commsSaveLink(ctx, a, b, next)
	return next, nil
}

func (s *service) commsUnlink(ctx context.Context, srv *voice.CommsServer, x, y string) error {
	a, b := commsPair(x, y)
	prev, found, err := s.commsLinkRow(ctx, a, b)
	if err != nil || !found {
		return err
	}
	if prev.State == "unlinked" && prev.Err == "" {
		return nil
	}
	space := prev.Space
	if space == "" {
		space = commsPairSpace(a, b)
	}
	fail := func(err error) error {
		s.commsSaveLink(ctx, a, b, commsLinkRow{State: prev.State, Space: space, Conversation: prev.Conversation, Err: commsErrText(err)})
		s.logger.Warn("Base comms unlink %s/%s failed: %v", a, b, err)
		return err
	}
	for _, id := range []string{a, b} {
		if err := srv.RemoveMember(ctx, space, id); err != nil {
			return fail(err)
		}
	}
	if prev.Conversation != "" {
		for _, id := range []string{a, b} {
			if err := srv.Mute(ctx, prev.Conversation, id); err != nil {
				if status, _ := voice.CommsStatus(err); status != http.StatusNotFound {
					return fail(err)
				}
			}
		}
	}
	s.commsSaveLink(ctx, a, b, commsLinkRow{State: "unlinked", Space: space, Conversation: prev.Conversation})
	return nil
}

func (s *service) commsEnsureMember(ctx context.Context, srv *voice.CommsServer, userID, space string) error {
	var ok bool
	if err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM base_comms_member WHERE user_id=$1::uuid AND space=$2)`, userID, space).Scan(&ok); err != nil || ok {
		return err
	}
	if err := srv.PutUser(ctx, userID, s.commsDisplayName(ctx, userID)); err != nil {
		return err
	}
	if err := srv.PutSpace(ctx, space, "players"); err != nil {
		return err
	}
	if err := srv.PutMember(ctx, space, userID); err != nil {
		return err
	}
	_, err := s.db.ExecContext(ctx, `INSERT INTO base_comms_member (user_id, space, updated_at) VALUES ($1::uuid,$2,now()) ON CONFLICT (user_id, space) DO UPDATE SET updated_at=now()`, userID, space)
	return err
}

func (s *service) commsDropMember(ctx context.Context, srv *voice.CommsServer, userID, space string) error {
	var ok bool
	if err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM base_comms_member WHERE user_id=$1::uuid AND space=$2)`, userID, space).Scan(&ok); err != nil || !ok {
		return err
	}
	if err := srv.RemoveMember(ctx, space, userID); err != nil {
		return err
	}
	_, err := s.db.ExecContext(ctx, `DELETE FROM base_comms_member WHERE user_id=$1::uuid AND space=$2`, userID, space)
	return err
}

func (s *service) commsReconcile(ctx context.Context, srv *voice.CommsServer, settings voiceSettings, userID string) {
	if settings.CommsLinks == commsLinksEveryone {
		if err := s.commsEnsureMember(ctx, srv, userID, commsEveryoneSpace); err != nil {
			s.logger.Warn("Base comms everyone space for %s failed: %v", userID, err)
		}
		return
	}
	if err := s.commsDropMember(ctx, srv, userID, commsEveryoneSpace); err != nil {
		s.logger.Warn("Base comms everyone space removal for %s failed: %v", userID, err)
	}
	rows, err := s.db.QueryContext(ctx, `
		WITH friends AS (SELECT destination_id AS id FROM user_edge WHERE source_id=$1::uuid AND state=0),
		links AS (SELECT CASE WHEN user_a=$1::uuid THEN user_b ELSE user_a END AS id, state, error FROM base_comms_link WHERE user_a=$1::uuid OR user_b=$1::uuid)
		SELECT f.id::text, 'link' FROM friends f LEFT JOIN links l ON l.id=f.id WHERE l.id IS NULL OR l.state<>'linked' OR l.error<>''
		UNION ALL
		SELECT l.id::text, 'unlink' FROM links l LEFT JOIN friends f ON f.id=l.id WHERE f.id IS NULL AND (l.state='linked' OR l.error<>'')
		LIMIT $2`, userID, commsLinkBatch)
	if err != nil {
		s.logger.Warn("Base comms reconcile for %s failed: %v", userID, err)
		return
	}
	type op struct{ peer, kind string }
	ops := []op{}
	for rows.Next() {
		var o op
		if err := rows.Scan(&o.peer, &o.kind); err == nil {
			ops = append(ops, o)
		}
	}
	rows.Close()
	for _, o := range ops {
		if ctx.Err() != nil {
			return
		}
		if o.kind == "link" {
			_, _ = s.commsLink(ctx, srv, userID, o.peer)
		} else {
			_ = s.commsUnlink(ctx, srv, userID, o.peer)
		}
	}
}

func (s *service) commsAfterToken(settings voiceSettings, userID string) {
	if settings.CommsLinks == commsLinksOff {
		return
	}
	s.commsRun(func(ctx context.Context) {
		srv, current, reason := s.commsServer(ctx)
		if reason != "" {
			return
		}
		s.commsReconcile(ctx, srv, current, userID)
	})
}

func (s *service) commsAfterFriends(userID string, ids []string, removed bool) {
	if userID == "" || len(ids) == 0 {
		return
	}
	s.commsRun(func(ctx context.Context) {
		srv, settings, reason := s.commsServer(ctx)
		if reason != "" || settings.CommsLinks != commsLinksFriends {
			return
		}
		for _, id := range ids {
			if id == userID {
				continue
			}
			if removed {
				_ = s.commsUnlink(ctx, srv, userID, id)
				continue
			}
			mutual, err := s.commsMutual(ctx, userID, id)
			if err != nil || !mutual {
				continue
			}
			_, _ = s.commsLink(ctx, srv, userID, id)
		}
	})
}

func (s *service) commsFriendIDs(ctx context.Context, userID string, ids, usernames []string) []string {
	targets, err := s.friendTargets(ctx, userID, ids, usernames)
	if err != nil {
		return nil
	}
	out := make([]string, 0, len(targets))
	for _, t := range targets {
		out = append(out, t.ID)
	}
	return out
}

func (s *service) afterDeleteFriendsComms(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.DeleteFriendsRequest) error {
	userID := ctxUser(ctx)
	if userID == "" || in == nil || len(in.GetIds())+len(in.GetUsernames()) > friendLookupMax {
		return nil
	}
	s.commsAfterFriends(userID, s.commsFriendIDs(ctx, userID, in.GetIds(), in.GetUsernames()), true)
	return nil
}

func (s *service) afterBlockFriendsComms(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.BlockFriendsRequest) error {
	userID := ctxUser(ctx)
	if userID == "" || in == nil || len(in.GetIds())+len(in.GetUsernames()) > friendLookupMax {
		return nil
	}
	s.commsAfterFriends(userID, s.commsFriendIDs(ctx, userID, in.GetIds(), in.GetUsernames()), true)
	return nil
}

func (s *service) registerCommsLinkHooks(initializer runtime.Initializer) error {
	if err := initializer.RegisterAfterDeleteFriends(hookchain.AfterIn("DeleteFriends", s.afterDeleteFriendsComms)); err != nil {
		return err
	}
	return initializer.RegisterAfterBlockFriends(hookchain.AfterIn("BlockFriends", s.afterBlockFriendsComms))
}

func (s *service) rpcCommsPeer(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		UserID string `json:"userId"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	peer := strings.TrimSpace(in.UserID)
	if _, err := uuid.FromString(peer); err != nil {
		return nil, badRequest("INVALID_USER", "userId", "userId must be a user id")
	}
	if peer == userID {
		return nil, badRequest("INVALID_USER", "userId", "pick another player")
	}
	srv, settings, reason := s.commsServer(ctx)
	if reason != "" {
		return map[string]any{"enabled": false, "linked": false, "reason": reason}, nil
	}
	d, err := clusterkit.Allow(ctx, s.db, "comms-peer:"+userID, commsPeerLimit, time.Minute)
	if err != nil {
		return nil, err
	}
	if !d.Allowed {
		return nil, fail(http.StatusTooManyRequests, "COMMS_PEER_RATE_LIMITED", "", "too many requests, wait a minute")
	}
	var exists bool
	if err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM users WHERE id=$1::uuid AND disable_time = '1970-01-01 00:00:00 UTC')`, peer).Scan(&exists); err != nil {
		return nil, err
	}
	if !exists {
		return nil, notFound("USER_NOT_FOUND")
	}
	if settings.CommsLinks == commsLinksEveryone {
		for _, id := range []string{userID, peer} {
			if err := s.commsEnsureMember(ctx, srv, id, commsEveryoneSpace); err != nil {
				s.logger.Warn("Base comms peer %s failed: %v", id, err)
				return nil, runtime.NewError("COMMS_UNAVAILABLE", int(codes.Unavailable))
			}
		}
		a, b := commsPair(userID, peer)
		conv, err := srv.Direct(ctx, a, b)
		if err != nil {
			s.logger.Warn("Base comms peer direct chat failed: %v", err)
			return nil, runtime.NewError("COMMS_UNAVAILABLE", int(codes.Unavailable))
		}
		return map[string]any{"enabled": true, "linked": true, "space": commsEveryoneSpace, "conversationId": conv}, nil
	}
	mutual, err := s.commsMutual(ctx, userID, peer)
	if err != nil {
		return nil, err
	}
	if !mutual {
		return map[string]any{"enabled": true, "linked": false, "reason": "NOT_FRIENDS"}, nil
	}
	a, b := commsPair(userID, peer)
	row, found, err := s.commsLinkRow(ctx, a, b)
	if err != nil {
		return nil, err
	}
	if !found || row.State != "linked" || row.Err != "" || row.Conversation == "" {
		if row, err = s.commsLink(ctx, srv, a, b); err != nil {
			return nil, runtime.NewError("COMMS_UNAVAILABLE", int(codes.Unavailable))
		}
	}
	return map[string]any{"enabled": true, "linked": true, "space": row.Space, "conversationId": row.Conversation}, nil
}
