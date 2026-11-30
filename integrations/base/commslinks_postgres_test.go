package main

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/heroiclabs/nakama-common/api"
	"github.com/heroiclabs/nakama-common/runtime"
)

type fakeCommsServer struct {
	mu      sync.Mutex
	users   map[string]string
	spaces  map[string]map[string]bool
	convs   map[string]string
	muted   map[string]bool
	calls   []string
	failing string
	url     string
}

func newFakeCommsServer(t *testing.T) (*fakeCommsServer, *httptest.Server) {
	f := &fakeCommsServer{users: map[string]string{}, spaces: map[string]map[string]bool{}, convs: map[string]string{}, muted: map[string]bool{}}
	srv := httptest.NewServer(http.HandlerFunc(f.serve))
	f.url = srv.URL
	t.Cleanup(srv.Close)
	return f, srv
}

func (f *fakeCommsServer) serve(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, r.Method+" "+r.URL.Path)
	if r.Header.Get("Authorization") != "Bearer ck_good" {
		w.WriteHeader(http.StatusUnauthorized)
		return
	}
	if f.failing != "" && strings.Contains(r.URL.Path, f.failing) {
		w.WriteHeader(http.StatusServiceUnavailable)
		_, _ = io.WriteString(w, `{"error":{"code":"unavailable"}}`)
		return
	}
	raw, _ := io.ReadAll(r.Body)
	var body map[string]any
	_ = json.Unmarshal(raw, &body)
	parts := strings.Split(strings.TrimPrefix(r.URL.Path, "/v1/server/"), "/")
	switch {
	case parts[0] == "users" && len(parts) == 2 && r.Method == http.MethodPut:
		name, _ := body["display_name"].(string)
		f.users[parts[1]] = name
		w.WriteHeader(http.StatusOK)
		_, _ = io.WriteString(w, `{"id":"`+parts[1]+`"}`)
	case parts[0] == "spaces" && len(parts) == 2 && r.Method == http.MethodPut:
		if f.spaces[parts[1]] == nil {
			f.spaces[parts[1]] = map[string]bool{}
		}
		_, _ = io.WriteString(w, `{"id":"`+parts[1]+`"}`)
	case parts[0] == "spaces" && len(parts) == 4 && r.Method == http.MethodPut:
		if f.spaces[parts[1]] == nil || f.users[parts[3]] == "" && !f.known(parts[3]) {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		f.spaces[parts[1]][parts[3]] = true
		_, _ = io.WriteString(w, `{}`)
	case parts[0] == "spaces" && len(parts) == 4 && r.Method == http.MethodDelete:
		if !f.spaces[parts[1]][parts[3]] {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		delete(f.spaces[parts[1]], parts[3])
		w.WriteHeader(http.StatusNoContent)
	case parts[0] == "conversations" && len(parts) == 1 && r.Method == http.MethodPost:
		users, _ := body["users"].([]any)
		if body["kind"] != "direct" || len(users) != 2 {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		key := users[0].(string) + "|" + users[1].(string)
		id, ok := f.convs[key]
		if !ok {
			id = "conv-" + users[0].(string)[:8] + users[1].(string)[:8]
			f.convs[key] = id
			w.WriteHeader(http.StatusCreated)
		}
		_, _ = io.WriteString(w, `{"id":"`+id+`","kind":"direct"}`)
	case parts[0] == "conversations" && len(parts) == 5 && parts[4] == "mute":
		f.muted[parts[1]+"|"+parts[3]] = r.Method == http.MethodPut
		_, _ = io.WriteString(w, `{}`)
	default:
		w.WriteHeader(http.StatusNotFound)
	}
}

func (f *fakeCommsServer) known(id string) bool {
	_, ok := f.users[id]
	return ok
}

func (f *fakeCommsServer) member(space, user string) bool {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.spaces[space][user]
}

func (f *fakeCommsServer) isMuted(conv, user string) bool {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.muted[conv+"|"+user]
}

func (f *fakeCommsServer) count() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return len(f.calls)
}

func commsLinksHarness(t *testing.T, mode string) (*harness, *fakeCommsServer) {
	h, _ := voiceHarness(t)
	h.s.commsSync = true
	fake, srv := newFakeCommsServer(t)
	settings := utSettings(map[string]any{"commsLinks": mode, "userTokensPerMinute": 600,
		"config": map[string]string{"url": srv.URL, "publicUrl": "https://comms.example.com", "appId": utAppID, "tokenIssuer": "nakama-farsi", "tokenKeyId": "game-k1"}})
	h.mustAPI(200, "PUT", "/voice/settings", settings)
	t.Cleanup(func() {
		h.s.db.Exec(`UPDATE base_voice_settings SET comms_links='friends' WHERE id=1`)
		h.s.db.Exec(`DELETE FROM cluster_rate_limit WHERE key LIKE 'comms-peer:%'`)
	})
	return h, fake
}

func (h *harness) commsFriend(a, b string, state int) {
	h.t.Helper()
	other := state
	if state == 1 {
		other = 2
	}
	if _, err := h.s.db.Exec(`INSERT INTO user_edge (source_id, destination_id, state, position, update_time) VALUES ($1,$2,$3,$5,now()),($2,$1,$4,$5,now())
		ON CONFLICT (source_id, destination_id) DO UPDATE SET state=EXCLUDED.state`, a, b, state, other, time.Now().UnixNano()); err != nil {
		h.t.Fatal(err)
	}
	h.t.Cleanup(func() {
		h.s.db.Exec(`DELETE FROM user_edge WHERE (source_id=$1 AND destination_id=$2) OR (source_id=$2 AND destination_id=$1)`, a, b)
		x, y := commsPair(a, b)
		h.s.db.Exec(`DELETE FROM base_comms_link WHERE user_a=$1 AND user_b=$2`, x, y)
		h.s.db.Exec(`DELETE FROM base_comms_member WHERE user_id IN ($1,$2)`, a, b)
	})
}

func (h *harness) unfriend(a, b string) {
	h.t.Helper()
	if _, err := h.s.db.Exec(`DELETE FROM user_edge WHERE (source_id=$1 AND destination_id=$2) OR (source_id=$2 AND destination_id=$1)`, a, b); err != nil {
		h.t.Fatal(err)
	}
}

func userCtx(userID string) context.Context {
	return context.WithValue(context.Background(), runtime.RUNTIME_CTX_USER_ID, userID)
}

func TestCommsLinksSettings(t *testing.T) {
	h, _ := commsLinksHarness(t, "")
	got := h.mustAPI(200, "GET", "/voice/settings", nil)
	if got["commsLinks"] != "friends" {
		t.Fatalf("default mode %v", got["commsLinks"])
	}
	h.expectError(400, "INVALID_RULE", "PUT", "/voice/settings", utSettings(map[string]any{"commsLinks": "all"}))
	saved := h.mustAPI(200, "PUT", "/voice/settings", utSettings(map[string]any{"commsLinks": "everyone", "secrets": map[string]string{"serverKey": secretMask, "tokenSecret": secretMask}}))
	if saved["commsLinks"] != "everyone" {
		t.Fatalf("saved %v", saved["commsLinks"])
	}
}

func TestCommsLinksFriendsLifecycle(t *testing.T) {
	h, fake := commsLinksHarness(t, "friends")
	a, b := h.user("fa"), h.user("fa")
	x, y := commsPair(a, b)
	space := commsPairSpace(x, y)

	if out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b}); out["enabled"] != true || out["linked"] != false || out["reason"] != "NOT_FRIENDS" {
		t.Fatalf("strangers %v", out)
	}
	if fake.count() != 0 {
		t.Fatalf("strangers must not reach comms: %d calls", fake.count())
	}

	h.commsFriend(a, b, 1)
	if err := h.s.afterAddFriends(userCtx(a), nil, nil, nil, &api.AddFriendsRequest{Ids: []string{b}}); err != nil {
		t.Fatal(err)
	}
	if fake.member(space, a) {
		t.Fatal("a pending invite must not link")
	}

	h.commsFriend(a, b, 0)
	if err := h.s.afterAddFriends(userCtx(b), nil, nil, nil, &api.AddFriendsRequest{Ids: []string{a}}); err != nil {
		t.Fatal(err)
	}
	if !fake.member(space, a) || !fake.member(space, b) {
		t.Fatal("mutual friends must share the pair space")
	}
	row, found, _ := h.s.commsLinkRow(h.ctx, x, y)
	if !found || row.State != "linked" || row.Conversation == "" || row.Space != space || row.Err != "" {
		t.Fatalf("row %+v %v", row, found)
	}
	out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b})
	if out["linked"] != true || out["space"] != space || out["conversationId"] != row.Conversation {
		t.Fatalf("peer %v", out)
	}

	h.unfriend(a, b)
	if err := h.s.afterDeleteFriendsComms(userCtx(a), nil, nil, nil, &api.DeleteFriendsRequest{Ids: []string{b}}); err != nil {
		t.Fatal(err)
	}
	if fake.member(space, a) || fake.member(space, b) {
		t.Fatal("unfriend must remove both from the space")
	}
	if !fake.isMuted(row.Conversation, a) || !fake.isMuted(row.Conversation, b) {
		t.Fatal("unfriend must mute both in the direct chat")
	}
	if out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b}); out["reason"] != "NOT_FRIENDS" {
		t.Fatalf("after unfriend %v", out)
	}

	h.commsFriend(a, b, 0)
	out = h.mustRPC(b, "comms_peer", map[string]any{"userId": a})
	if out["linked"] != true || out["conversationId"] != row.Conversation {
		t.Fatalf("relink %v", out)
	}
	if fake.isMuted(row.Conversation, a) || fake.isMuted(row.Conversation, b) || !fake.member(space, a) {
		t.Fatal("relink must unmute and add back")
	}

	if err := h.s.afterBlockFriendsComms(userCtx(b), nil, nil, nil, &api.BlockFriendsRequest{Ids: []string{a}}); err != nil {
		t.Fatal(err)
	}
	if fake.member(space, a) || !fake.isMuted(row.Conversation, b) {
		t.Fatal("block must unlink")
	}
}

func TestCommsLinksReconcileOnToken(t *testing.T) {
	h, fake := commsLinksHarness(t, "friends")
	a, b, c := h.user("fa"), h.user("fa"), h.user("fa")
	h.commsFriend(a, b, 0)
	h.commsFriend(a, c, 0)
	h.mustRPC(a, "comms_user_token", nil)
	for _, p := range []string{b, c} {
		x, y := commsPair(a, p)
		if !fake.member(commsPairSpace(x, y), a) || !fake.member(commsPairSpace(x, y), p) {
			t.Fatalf("reconcile must link %s", p)
		}
	}
	h.unfriend(a, c)
	before := fake.count()
	h.mustRPC(a, "comms_user_token", nil)
	x, y := commsPair(a, c)
	if fake.member(commsPairSpace(x, y), a) {
		t.Fatal("reconcile must unlink a removed friend")
	}
	after := fake.count()
	h.mustRPC(a, "comms_user_token", nil)
	if fake.count() != after || after == before {
		t.Fatalf("nothing left to do must call comms 0 times: %d %d %d", before, after, fake.count())
	}

	fake.mu.Lock()
	fake.failing = "/conversations"
	fake.mu.Unlock()
	d := h.user("fa")
	h.commsFriend(a, d, 0)
	h.mustRPC(a, "comms_user_token", nil)
	x, y = commsPair(a, d)
	row, found, _ := h.s.commsLinkRow(h.ctx, x, y)
	if !found || row.Err == "" || row.State != "unlinked" {
		t.Fatalf("failed link must be kept for retry %+v", row)
	}
	if code := h.rpcCode(a, "comms_peer", map[string]any{"userId": d}); code != "COMMS_UNAVAILABLE" {
		t.Fatalf("peer while comms is down %s", code)
	}
	fake.mu.Lock()
	fake.failing = ""
	fake.mu.Unlock()
	h.mustRPC(a, "comms_user_token", nil)
	row, _, _ = h.s.commsLinkRow(h.ctx, x, y)
	if row.State != "linked" || row.Err != "" {
		t.Fatalf("retry %+v", row)
	}
}

func TestCommsLinksEveryoneAndOff(t *testing.T) {
	h, fake := commsLinksHarness(t, "everyone")
	a, b := h.user("fa"), h.user("fa")
	h.t.Cleanup(func() { h.s.db.Exec(`DELETE FROM base_comms_member WHERE user_id IN ($1,$2)`, a, b) })
	h.mustRPC(a, "comms_user_token", nil)
	if !fake.member(commsEveryoneSpace, a) {
		t.Fatal("everyone mode must add the player to the players space")
	}
	out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b})
	if out["linked"] != true || out["space"] != commsEveryoneSpace || out["conversationId"] == "" || !fake.member(commsEveryoneSpace, b) {
		t.Fatalf("everyone peer %v", out)
	}

	h.mustAPI(200, "PUT", "/voice/settings", utSettings(map[string]any{"commsLinks": "friends", "userTokensPerMinute": 600,
		"config":  map[string]string{"url": fake.url, "publicUrl": "https://comms.example.com", "appId": utAppID, "tokenIssuer": "nakama-farsi", "tokenKeyId": "game-k1"},
		"secrets": map[string]string{"serverKey": secretMask, "tokenSecret": secretMask}}))
	h.mustRPC(a, "comms_user_token", nil)
	if fake.member(commsEveryoneSpace, a) {
		t.Fatal("leaving everyone mode must take the player out of the players space")
	}

	h.s.db.Exec(`UPDATE base_voice_settings SET comms_links='off' WHERE id=1`)
	before := fake.count()
	h.commsFriend(a, b, 0)
	h.mustRPC(a, "comms_user_token", nil)
	if err := h.s.afterAddFriends(userCtx(a), nil, nil, nil, &api.AddFriendsRequest{Ids: []string{b}}); err != nil {
		t.Fatal(err)
	}
	if fake.count() != before {
		t.Fatal("off must never call comms")
	}
	if out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b}); out["enabled"] != false || out["reason"] != "COMMS_LINKS_OFF" {
		t.Fatalf("off peer %v", out)
	}
}

func TestCommsPeerReasons(t *testing.T) {
	h, _ := voiceHarness(t)
	a, b := h.user("fa"), h.user("fa")
	if out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b}); out["enabled"] != false || out["reason"] != "COMMS_NOT_CONFIGURED" {
		t.Fatalf("not configured %v", out)
	}
	h.mustAPI(200, "PUT", "/voice/settings", utSettings(map[string]any{"userTokens": false}))
	if out := h.mustRPC(a, "comms_peer", map[string]any{"userId": b}); out["reason"] != "COMMS_TOKENS_DISABLED" {
		t.Fatalf("tokens off %v", out)
	}
	if code := h.rpcCode(a, "comms_peer", map[string]any{"userId": a}); code != "INVALID_USER" {
		t.Fatalf("self %s", code)
	}
	if code := h.rpcCode(a, "comms_peer", map[string]any{"userId": "x"}); code != "INVALID_USER" {
		t.Fatalf("bad id %s", code)
	}
	if code := h.rpcCode(a, "comms_peer", "{not json"); code != "INVALID_JSON" {
		t.Fatalf("bad body %s", code)
	}
}
