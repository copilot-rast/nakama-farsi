package server

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama-common/api"
	"github.com/heroiclabs/nakama/v3/apigrpc"
	"github.com/heroiclabs/nakama/v3/internal/sessionuser"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/metadata"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/types/known/emptypb"
)

type sessionUserProbe struct {
	t     *testing.T
	token string
}

func sessionUserServer(t *testing.T) func() {
	t.Helper()
	if !strings.Contains(os.Getenv("TEST_DB_URL"), "_disposable") {
		t.Skip("TEST_DB_URL must point at a *_disposable database")
	}
	rt, _, err := runtimeWithModules(t, map[string]string{
		"echo": `
local nakama = require("nakama")
nakama.register_rpc(function(ctx, payload) return "ok" end, "session_user_echo")`,
	})
	if err != nil {
		t.Fatal(err)
	}
	apiServer, _ := NewAPIServer(t, rt)
	return apiServer.Stop
}

func (p sessionUserProbe) grpcAccount() error {
	p.t.Helper()
	conn, err := grpc.NewClient("localhost:7349", grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		p.t.Fatal(err)
	}
	defer conn.Close()
	ctx := metadata.NewOutgoingContext(context.Background(), metadata.New(map[string]string{"authorization": "Bearer " + p.token}))
	_, err = apigrpc.NewNakamaClient(conn).GetAccount(ctx, &emptypb.Empty{})
	return err
}

func (p sessionUserProbe) grpcRpc() error {
	p.t.Helper()
	conn, err := grpc.NewClient("localhost:7349", grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		p.t.Fatal(err)
	}
	defer conn.Close()
	ctx := metadata.NewOutgoingContext(context.Background(), metadata.New(map[string]string{"authorization": "Bearer " + p.token}))
	_, err = apigrpc.NewNakamaClient(conn).RpcFunc(ctx, &api.Rpc{Id: "session_user_echo", Payload: "{}"})
	return err
}

func (p sessionUserProbe) httpRpc() (int, map[string]any) {
	p.t.Helper()
	req, _ := http.NewRequest(http.MethodPost, "http://localhost:7350/v2/rpc/session_user_echo", strings.NewReader(`"{}"`))
	req.Header.Set("Authorization", "Bearer "+p.token)
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		p.t.Fatal(err)
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(res.Body)
	out := map[string]any{}
	_ = json.Unmarshal(raw, &out)
	return res.StatusCode, out
}

func (p sessionUserProbe) httpAccount() int {
	p.t.Helper()
	req, _ := http.NewRequest(http.MethodGet, "http://localhost:7350/v2/account", nil)
	req.Header.Set("Authorization", "Bearer "+p.token)
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		p.t.Fatal(err)
	}
	res.Body.Close()
	return res.StatusCode
}

func (p sessionUserProbe) socket() int {
	p.t.Helper()
	conn, res, err := dialGameWebSocket(p.token, "")
	if err == nil {
		conn.Close()
		return http.StatusSwitchingProtocols
	}
	if res == nil {
		p.t.Fatal(err)
	}
	return res.StatusCode
}

func (p sessionUserProbe) expectRefused(stage string) {
	p.t.Helper()
	for name, err := range map[string]error{"grpc account": p.grpcAccount(), "grpc rpc": p.grpcRpc()} {
		if status.Code(err) != codes.Unauthenticated || status.Convert(err).Message() != sessionUserMissingMessage {
			p.t.Fatalf("%s: %s: want Unauthenticated %q, got %v", stage, name, sessionUserMissingMessage, err)
		}
	}
	if code, body := p.httpRpc(); code != http.StatusUnauthorized || body["code"] != float64(16) || body["message"] != sessionUserMissingMessage {
		p.t.Fatalf("%s: http rpc: want 401 code 16, got %d %v", stage, code, body)
	}
	if code := p.httpAccount(); code != http.StatusUnauthorized {
		p.t.Fatalf("%s: http account: want 401, got %d", stage, code)
	}
	if code := p.socket(); code != http.StatusUnauthorized {
		p.t.Fatalf("%s: socket: want 401, got %d", stage, code)
	}
}

func (p sessionUserProbe) expectServed(stage string) {
	p.t.Helper()
	if err := p.grpcAccount(); err != nil {
		p.t.Fatalf("%s: grpc account: %v", stage, err)
	}
	if err := p.grpcRpc(); err != nil {
		p.t.Fatalf("%s: grpc rpc: %v", stage, err)
	}
	if code, body := p.httpRpc(); code != http.StatusOK {
		p.t.Fatalf("%s: http rpc: want 200, got %d %v", stage, code, body)
	}
	if code := p.httpAccount(); code != http.StatusOK {
		p.t.Fatalf("%s: http account: want 200, got %d", stage, code)
	}
	if code := p.socket(); code != http.StatusSwitchingProtocols {
		p.t.Fatalf("%s: socket: want upgrade, got %d", stage, code)
	}
}

func signedToken(userID uuid.UUID) string {
	token, _ := generateToken(cfg, uuid.Must(uuid.NewV4()).String(), time.Now().Unix(), userID.String(), "ghost-"+userID.String()[:8], nil)
	return token
}

func TestSessionUserMissingIsUnauthenticated(t *testing.T) {
	defer sessionUserServer(t)()
	sessionuser.SetPolicy(nil)

	ghost := sessionUserProbe{t: t, token: signedToken(uuid.Must(uuid.NewV4()))}
	ghost.expectRefused("never existed")
	ghost.expectRefused("second call from the short miss cache")

	conn, _, session, _ := NewSession(t, uuid.Must(uuid.NewV4()).String())
	conn.Close()
	sessionUserProbe{t: t, token: session.Token}.expectServed("normal user")
}

func TestSessionUserPolicyOff(t *testing.T) {
	defer sessionUserServer(t)()
	sessionuser.SetPolicy(func(context.Context) bool { return false })
	defer sessionuser.SetPolicy(nil)

	ghost := sessionUserProbe{t: t, token: signedToken(uuid.Must(uuid.NewV4()))}
	if err := ghost.grpcAccount(); status.Code(err) != codes.NotFound {
		t.Fatalf("policy off: want the old NotFound from GetAccount, got %v", err)
	}
	if code := ghost.socket(); code != http.StatusSwitchingProtocols {
		t.Fatalf("policy off: socket should connect as before, got %d", code)
	}
}

func TestSessionUserDeletedIsRefused(t *testing.T) {
	defer sessionUserServer(t)()
	sessionuser.SetPolicy(nil)
	db := NewDB(t)
	defer db.Close()

	conn, _, session, _ := NewSession(t, uuid.Must(uuid.NewV4()).String())
	conn.Close()
	userID, err := UserIDFromSession(session)
	if err != nil {
		t.Fatal(err)
	}
	p := sessionUserProbe{t: t, token: session.Token}
	p.expectServed("before delete")

	if err := DeleteAccount(context.Background(), logger, db, cfg, nil, nil, NewLocalSessionRegistry(metrics), NewLocalSessionCache(3_600, 7_200), &LocalTracker{}, userID, false); err != nil {
		t.Fatal(err)
	}
	p.expectRefused("deleted through DeleteAccount")

	conn, _, session, _ = NewSession(t, uuid.Must(uuid.NewV4()).String())
	conn.Close()
	otherID, _ := UserIDFromSession(session)
	other := sessionUserProbe{t: t, token: session.Token}
	other.expectServed("second user cached as present")
	if _, err := db.Exec(`DELETE FROM users WHERE id = $1`, otherID); err != nil {
		t.Fatal(err)
	}
	if err := other.grpcAccount(); status.Code(err) == codes.Unauthenticated {
		t.Fatalf("a row removed behind the server's back stays cached until the TTL, got %v", err)
	}
	clock := sessionUsers.now
	sessionUsers.now = func() time.Time { return clock().Add(sessionUsers.presentTTL + time.Second) }
	defer func() { sessionUsers.now = clock }()
	other.expectRefused("deleted behind the cache, after the TTL")
}

func TestSessionUserCacheForgetAndClear(t *testing.T) {
	c := NewSessionUserCache(time.Minute, time.Second, 2)
	c.entries[uuid.Must(uuid.NewV4())] = sessionUserEntry{exists: true, expires: time.Now().Add(time.Minute)}
	c.entries[uuid.Must(uuid.NewV4())] = sessionUserEntry{exists: true, expires: time.Now().Add(-time.Second)}
	id := uuid.Must(uuid.NewV4())
	if !c.Exists(context.Background(), nil, id) {
		t.Fatal("no database means the check stays open")
	}
	c.entries[id] = sessionUserEntry{exists: false, expires: time.Now().Add(time.Minute)}
	if c.Exists(context.Background(), nil, id) {
		t.Fatal("a cached miss is refused")
	}
	c.Forget(id)
	if !c.Exists(context.Background(), nil, id) {
		t.Fatal("forget drops the cached miss")
	}
	c.Clear()
	if len(c.entries) != 0 {
		t.Fatal("clear empties the cache")
	}
}
