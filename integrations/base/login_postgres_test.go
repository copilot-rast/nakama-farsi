package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/golang-jwt/jwt/v5"
	"github.com/heroiclabs/nakama-common/api"
	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/configtransfer"
	"github.com/heroiclabs/nakama/v3/internal/googleid"
	"github.com/heroiclabs/nakama/v3/internal/googleid/googleidtest"
	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"github.com/heroiclabs/nakama/v3/internal/mailer"
	"golang.org/x/crypto/bcrypt"
	"google.golang.org/protobuf/types/known/wrapperspb"
)

const (
	webClient     = "111-web.apps.googleusercontent.com"
	androidClient = "111-android.apps.googleusercontent.com"
)

func (n *fakeNakama) LinkGoogle(ctx context.Context, userID, token string, _ bool) error {
	claims := jwt.MapClaims{}
	if _, _, err := jwt.NewParser().ParseUnverified(token, claims); err != nil {
		return err
	}
	_, err := n.db.ExecContext(ctx, `UPDATE users SET google_id=$2 WHERE id=$1`, userID, claims["sub"])
	return err
}

func (n *fakeNakama) LinkEmail(ctx context.Context, userID, email, password string) error {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.MinCost)
	if err != nil {
		return err
	}
	_, err = n.db.ExecContext(ctx, `UPDATE users SET email=$2, password=$3 WHERE id=$1`, userID, email, hash)
	return err
}

type codeLog struct {
	testLogger
	mu    sync.Mutex
	lines []string
}

func (l *codeLog) Info(format string, v ...any) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.lines = append(l.lines, fmt.Sprintf(format, v...))
}

var sandboxLine = regexp.MustCompile(`^Base email code sandbox (\w+) (\d+) for (\S+) `)

func (l *codeLog) code(kind, email string) string {
	l.mu.Lock()
	defer l.mu.Unlock()
	for i := len(l.lines) - 1; i >= 0; i-- {
		if m := sandboxLine.FindStringSubmatch(l.lines[i]); m != nil && m[1] == kind && m[3] == email {
			return m[2]
		}
	}
	return ""
}

func (l *codeLog) count(kind, email string) int {
	l.mu.Lock()
	defer l.mu.Unlock()
	n := 0
	for _, line := range l.lines {
		if m := sandboxLine.FindStringSubmatch(line); m != nil && m[1] == kind && m[3] == email {
			n++
		}
	}
	return n
}

type loginHarness struct {
	*harness
	iss *googleidtest.Issuer
	log *codeLog
}

func newLoginHarness(t *testing.T) *loginHarness {
	h := newHarness(t)
	iss, err := googleidtest.Start()
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(iss.Close)
	h.s.google = &googleid.Verifier{URL: iss.URL()}
	log := &codeLog{}
	h.s.logger = log
	for _, q := range []string{`DELETE FROM base_login_settings`, `DELETE FROM base_email_code`, `DELETE FROM cluster_rate_limit WHERE key LIKE 'ec:%'`} {
		if _, err := h.s.db.Exec(q); err != nil {
			t.Fatal(err)
		}
	}
	loginStore.Invalidate()
	t.Cleanup(func() {
		_, _ = h.s.db.Exec(`DELETE FROM base_login_settings`)
		loginStore.Invalidate()
	})
	return &loginHarness{harness: h, iss: iss, log: log}
}

func (h *loginHarness) settings(mut func(*loginpolicy.Settings)) {
	h.t.Helper()
	st := loginpolicy.Defaults()
	mut(&st)
	if err := loginStore.Save(h.ctx, h.s.db, st, "test"); err != nil {
		h.t.Fatal(err)
	}
}

func (h *loginHarness) emailUser(email, password string) string {
	h.t.Helper()
	id := h.user("en")
	hash, _ := bcrypt.GenerateFromPassword([]byte(password), bcrypt.MinCost)
	if _, err := h.s.db.Exec(`UPDATE users SET email=$2, password=$3 WHERE id=$1`, id, email, hash); err != nil {
		h.t.Fatal(err)
	}
	return id
}

func rtCode(err error) string {
	if err == nil {
		return ""
	}
	if e, ok := err.(*runtime.Error); ok {
		return e.Message
	}
	if app, ok := asApp(err); ok {
		return app.Code
	}
	return err.Error()
}

func uniq(prefix string) string {
	return prefix + strings.ReplaceAll(uuid.Must(uuid.NewV4()).String()[:12], "-", "")
}

func TestLoginSettingsConsolePostgres(t *testing.T) {
	h := newLoginHarness(t)
	got := h.mustAPI(200, http.MethodGet, "/login-settings", nil)
	methods := got["methods"].(map[string]any)
	for _, m := range loginpolicy.MethodNames() {
		if methods[m] != true {
			t.Fatalf("default %s must be on: %v", m, methods)
		}
	}
	if got["emailCollision"] != "link_verified" || got["unverifiedLogin"] != true || len(got["googleClients"].([]any)) != 0 {
		t.Fatalf("defaults %v", got)
	}
	codes := got["codes"].(map[string]any)
	if codes["codeLength"] != float64(6) || codes["ttlSeconds"] != float64(900) || codes["maxAttempts"] != float64(5) || codes["logoutOnReset"] != true {
		t.Fatalf("code defaults %v", codes)
	}
	body := func(mut func(map[string]any)) map[string]any {
		raw, _ := json.Marshal(loginpolicy.Defaults())
		m := map[string]any{}
		_ = json.Unmarshal(raw, &m)
		mut(m)
		return m
	}
	off := map[string]any{}
	for _, m := range loginpolicy.MethodNames() {
		off[m] = false
	}
	h.expectError(400, "LOGIN_METHODS_EMPTY", http.MethodPut, "/login-settings", body(func(m map[string]any) { m["methods"] = off }))
	h.expectError(400, "INVALID_VALUE", http.MethodPut, "/login-settings", body(func(m map[string]any) {
		m["googleClients"] = []any{map[string]any{"platform": "windows", "clientId": webClient}}
	}))
	h.expectError(400, "GOOGLE_CLIENT_ID_INVALID", http.MethodPut, "/login-settings", body(func(m map[string]any) {
		m["googleClients"] = []any{map[string]any{"platform": "web", "clientId": "bad id"}}
	}))
	h.expectError(400, "GOOGLE_CLIENT_ID_DUPLICATE", http.MethodPut, "/login-settings", body(func(m map[string]any) {
		m["googleClients"] = []any{map[string]any{"platform": "web", "clientId": webClient}, map[string]any{"platform": "android", "clientId": webClient}}
	}))
	h.expectError(400, "INVALID_VALUE", http.MethodPut, "/login-settings", body(func(m map[string]any) { m["emailCollision"] = "merge" }))
	h.expectError(400, "INVALID_VALUE", http.MethodPut, "/login-settings", body(func(m map[string]any) { m["codes"].(map[string]any)["codeLength"] = 3 }))
	h.expectError(400, "DAILY_BELOW_HOURLY", http.MethodPut, "/login-settings", body(func(m map[string]any) { m["codes"].(map[string]any)["emailDaily"] = 2 }))
	h.expectError(400, "TEMPLATE_NEEDS_CODE", http.MethodPut, "/login-settings", body(func(m map[string]any) {
		m["templates"].(map[string]any)["resetBody"] = map[string]any{"fa": "بدون کد", "en": "no code"}
	}))
	h.expectError(400, "DEFAULT_LANGUAGE_REQUIRED", http.MethodPut, "/login-settings", body(func(m map[string]any) {
		m["templates"].(map[string]any)["verifySubject"] = map[string]any{"en": "Only English"}
	}))
	saved := h.mustAPI(200, http.MethodPut, "/login-settings", body(func(m map[string]any) {
		m["googleClients"] = []any{map[string]any{"platform": "web", "clientId": " " + webClient + " ", "label": "site"}, map[string]any{"platform": "Android", "clientId": androidClient}, map[string]any{"platform": "ios", "clientId": ""}}
		m["methods"].(map[string]any)["steam"] = false
		m["emailCollision"] = "refuse"
		m["unverifiedLogin"] = false
	}))
	clients := saved["googleClients"].([]any)
	if len(clients) != 2 || clients[0].(map[string]any)["clientId"] != webClient || clients[1].(map[string]any)["platform"] != "android" || saved["updatedBy"] == "" {
		t.Fatalf("saved %v", saved)
	}
	if saved["methods"].(map[string]any)["steam"] != false || saved["emailCollision"] != "refuse" || saved["unverifiedLogin"] != false {
		t.Fatalf("saved %v", saved)
	}

	view := h.mustRPC(h.user("en"), "base_login_methods", nil)
	vm := view["methods"].(map[string]any)
	if vm["google"] != true || vm["steam"] != false || vm["device"] != true || view["google"].(map[string]any)["web"] != webClient || view["google"].(map[string]any)["android"] != androidClient {
		t.Fatalf("public view %v", view)
	}
	if _, ok := view["google"].(map[string]any)["ios"]; ok {
		t.Fatalf("empty ios must not be listed: %v", view)
	}

	if err := configtransfer.Register(configtransfer.BaseAreas()...); err != nil {
		t.Fatal(err)
	}
	f, err := configtransfer.Export(h.ctx, h.s.db, configtransfer.ExportOptions{Areas: []string{"login"}})
	if err != nil {
		t.Fatal(err)
	}
	raw, _ := json.Marshal(f)
	if !strings.Contains(string(raw), webClient) || !strings.Contains(string(raw), "{code}") || !strings.Contains(string(raw), "base_login_settings") {
		t.Fatalf("export must carry client IDs and templates: %s", raw)
	}
}

func TestLoginMethodGatesPostgres(t *testing.T) {
	h := newLoginHarness(t)
	ctx := h.ctx
	if _, err := gateFor[*api.AuthenticateDeviceRequest](h.s, loginpolicy.MethodDevice)(ctx, nil, nil, nil, &api.AuthenticateDeviceRequest{}); err != nil {
		t.Fatalf("default device must pass: %v", err)
	}
	h.settings(func(st *loginpolicy.Settings) {
		st.Methods.Device, st.Methods.Custom, st.Methods.Steam = false, false, false
	})
	for _, m := range []string{loginpolicy.MethodDevice, loginpolicy.MethodCustom, loginpolicy.MethodSteam} {
		if c := rtCode(h.s.gate(ctx, m)); c != "LOGIN_METHOD_DISABLED" {
			t.Fatalf("%s: %q", m, c)
		}
	}
	if c := rtCode(h.s.gate(ctx, loginpolicy.CustomMethod("ph_abc"))); c != "" {
		t.Fatalf("phone keys follow the phone switch, got %q", c)
	}
	if c := rtCode(h.s.gate(ctx, loginpolicy.CustomMethod("game-123"))); c != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("custom: %q", c)
	}
	if c := rtCode(h.s.gate(ctx, loginpolicy.MethodEmail)); c != "" {
		t.Fatalf("email stays on: %q", c)
	}
	if _, err := gateFor[*api.AccountDevice](h.s, loginpolicy.MethodDevice)(ctx, nil, nil, nil, &api.AccountDevice{Id: "x"}); rtCode(err) != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("link device: %v", err)
	}
	h.settings(func(st *loginpolicy.Settings) { st.Methods.Phone = false })
	if c := rtCode(h.s.gate(ctx, loginpolicy.CustomMethod("ph_abc"))); c != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("phone off: %q", c)
	}
	h.settings(func(st *loginpolicy.Settings) { st.Methods.Google = false })
	tok := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient})
	if _, err := h.s.beforeAuthGoogle(ctx, &api.AuthenticateGoogleRequest{Account: &api.AccountGoogle{Token: tok}}); rtCode(err) != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("google off: %v", err)
	}
	view := h.mustRPC(h.user("en"), "base_login_methods", nil)
	if view["methods"].(map[string]any)["google"] != false {
		t.Fatalf("view %v", view)
	}
}

func googleReq(tok string) *api.AuthenticateGoogleRequest {
	return &api.AuthenticateGoogleRequest{Account: &api.AccountGoogle{Token: tok}}
}

func TestGoogleAudiencePostgres(t *testing.T) {
	h := newLoginHarness(t)
	ctx := h.ctx
	tok := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, Email: uniq("a") + "@gmail.com", EmailVerified: true})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok)); rtCode(err) != "GOOGLE_NOT_CONFIGURED" {
		t.Fatalf("empty list: %v", err)
	}
	if _, err := h.s.beforeLinkGoogle(ctx, &api.LinkGoogleRequest{Account: &api.AccountGoogle{Token: tok}}); rtCode(err) != "GOOGLE_NOT_CONFIGURED" {
		t.Fatalf("link with empty list: %v", err)
	}
	view := h.mustRPC(h.user("en"), "base_login_methods", nil)
	if view["methods"].(map[string]any)["google"] != false {
		t.Fatalf("an empty list hides the Google button: %v", view)
	}
	h.settings(func(st *loginpolicy.Settings) {
		st.GoogleClients = []loginpolicy.GoogleClient{{Platform: "web", ClientID: webClient}, {Platform: "android", ClientID: androidClient}}
	})
	out, err := h.s.beforeAuthGoogle(ctx, googleReq(tok))
	if err != nil || out.ImportEmail != nil {
		t.Fatalf("good token: %v %v", out, err)
	}
	other := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: "999-someone-else.apps.googleusercontent.com"})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(other)); rtCode(err) != "GOOGLE_AUDIENCE_MISMATCH" {
		t.Fatalf("bad audience: %v", err)
	}
	if _, err := h.s.beforeLinkGoogle(ctx, &api.LinkGoogleRequest{Account: &api.AccountGoogle{Token: other}}); rtCode(err) != "GOOGLE_AUDIENCE_MISMATCH" {
		t.Fatalf("link bad audience: %v", err)
	}
	android := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: "999-other-web.apps.googleusercontent.com", Azp: androidClient})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(android)); err != nil {
		t.Fatalf("azp in list: %v", err)
	}
	expired := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, TTL: -time.Minute})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(expired)); rtCode(err) != "GOOGLE_TOKEN_INVALID" {
		t.Fatalf("expired: %v", err)
	}
	forgedIss, _ := googleidtest.Start()
	defer forgedIss.Close()
	forged := forgedIss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(forged)); rtCode(err) != "GOOGLE_TOKEN_INVALID" {
		t.Fatalf("forged: %v", err)
	}
	unverified := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, Email: uniq("u") + "@gmail.com", EmailVerified: false})
	out, err = h.s.beforeAuthGoogle(ctx, googleReq(unverified))
	if err != nil || out.ImportEmail == nil || out.ImportEmail.Value {
		t.Fatalf("unverified email must not be imported: %v %v", out, err)
	}
	if out, err := h.s.beforeAuthGoogle(ctx, googleReq("4/0AbCdEf-server-auth-code")); err != nil || out == nil {
		t.Fatalf("Play Games auth codes go to core: %v %v", out, err)
	}
	h.s.google = &googleid.Verifier{URL: "http://127.0.0.1:1/down"}
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok)); rtCode(err) != "GOOGLE_UNAVAILABLE" {
		t.Fatalf("certs down: %v", err)
	}
}

func TestGoogleEmailCollisionPostgres(t *testing.T) {
	h := newLoginHarness(t)
	ctx := h.ctx
	h.settings(func(st *loginpolicy.Settings) {
		st.GoogleClients = []loginpolicy.GoogleClient{{Platform: "web", ClientID: webClient}}
	})
	email := uniq("c") + "@gmail.com"
	owner := h.emailUser(email, "secret123")
	sub := uniq("g")
	tok := h.iss.Sign(googleidtest.Token{Sub: sub, Aud: webClient, Email: email, EmailVerified: true})

	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok)); rtCode(err) != "EMAIL_IN_USE" {
		t.Fatalf("unverified owner: %v", err)
	}
	var gid *string
	_ = h.s.db.QueryRow(`SELECT google_id FROM users WHERE id=$1`, owner).Scan(&gid)
	if gid != nil {
		t.Fatalf("must not link: %v", *gid)
	}
	if err := h.s.markEmailVerified(ctx, h.s.db, owner, email); err != nil {
		t.Fatal(err)
	}
	unv := h.iss.Sign(googleidtest.Token{Sub: sub, Aud: webClient, Email: email, EmailVerified: false})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(unv)); rtCode(err) != "EMAIL_IN_USE" {
		t.Fatalf("Google not verified: %v", err)
	}
	h.settings(func(st *loginpolicy.Settings) {
		st.GoogleClients = []loginpolicy.GoogleClient{{Platform: "web", ClientID: webClient}}
		st.EmailCollision = loginpolicy.CollisionRefuse
	})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok)); rtCode(err) != "EMAIL_IN_USE" {
		t.Fatalf("refuse policy: %v", err)
	}
	h.settings(func(st *loginpolicy.Settings) {
		st.GoogleClients = []loginpolicy.GoogleClient{{Platform: "web", ClientID: webClient}}
	})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok)); err != nil {
		t.Fatalf("both verified must link: %v", err)
	}
	var linked string
	_ = h.s.db.QueryRow(`SELECT coalesce(google_id,'') FROM users WHERE id=$1`, owner).Scan(&linked)
	if linked != sub {
		t.Fatalf("google_id %q, want %q", linked, sub)
	}
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok)); err != nil {
		t.Fatalf("second login with the linked account: %v", err)
	}

	email2 := uniq("d") + "@gmail.com"
	second := h.emailUser(email2, "secret123")
	_ = h.s.markEmailVerified(ctx, h.s.db, second, email2)
	if _, err := h.s.db.Exec(`UPDATE users SET google_id=$2 WHERE id=$1`, second, uniq("old")); err != nil {
		t.Fatal(err)
	}
	tok2 := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, Email: email2, EmailVerified: true})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(tok2)); rtCode(err) != "EMAIL_IN_USE" {
		t.Fatalf("owner already has another Google: %v", err)
	}

	guest := h.user("en")
	email3 := uniq("e") + "@gmail.com"
	h.emailUser(email3, "secret123")
	tok3 := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, Email: email3, EmailVerified: true})
	linkCtx := context.WithValue(ctx, runtime.RUNTIME_CTX_USER_ID, guest)
	if _, err := h.s.beforeLinkGoogle(linkCtx, &api.LinkGoogleRequest{Account: &api.AccountGoogle{Token: tok3}}); rtCode(err) != "EMAIL_IN_USE" {
		t.Fatalf("link a Google whose email is another account: %v", err)
	}
	own := uniq("f") + "@gmail.com"
	me := h.emailUser(own, "secret123")
	tok4 := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, Email: own, EmailVerified: true})
	out, err := h.s.beforeLinkGoogle(context.WithValue(ctx, runtime.RUNTIME_CTX_USER_ID, me), &api.LinkGoogleRequest{Account: &api.AccountGoogle{Token: tok4}, ImportEmail: wrapperspb.Bool(true)})
	if err != nil || !out.ImportEmail.Value {
		t.Fatalf("link own Google: %v %v", out, err)
	}
	fresh := h.iss.Sign(googleidtest.Token{Sub: uniq("g"), Aud: webClient, Email: uniq("n") + "@gmail.com", EmailVerified: true})
	if _, err := h.s.beforeAuthGoogle(ctx, googleReq(fresh)); err != nil {
		t.Fatalf("new email: %v", err)
	}

	gsub := uniq("g")
	gmail := uniq("m") + "@gmail.com"
	gu := h.user("en")
	_, _ = h.s.db.Exec(`UPDATE users SET google_id=$2, email=$3 WHERE id=$1`, gu, gsub, gmail)
	h.s.markGoogleEmail(ctx, "", h.iss.Sign(googleidtest.Token{Sub: gsub, Aud: webClient, Email: gmail, EmailVerified: true}))
	if ok, _ := h.s.emailVerified(ctx, gu, gmail); !ok {
		t.Fatal("a verified Google email marks the account email verified")
	}
	gu2 := h.user("en")
	gsub2, gmail2 := uniq("g"), uniq("m")+"@gmail.com"
	_, _ = h.s.db.Exec(`UPDATE users SET google_id=$2, email=$3 WHERE id=$1`, gu2, gsub2, gmail2)
	h.s.markGoogleEmail(ctx, "", h.iss.Sign(googleidtest.Token{Sub: gsub2, Aud: webClient, Email: gmail2, EmailVerified: false}))
	if ok, _ := h.s.emailVerified(ctx, gu2, gmail2); ok {
		t.Fatal("an unverified Google email must not mark verified")
	}
}

func TestUnverifiedLoginPostgres(t *testing.T) {
	h := newLoginHarness(t)
	ctx := h.ctx
	email := uniq("v") + "@example.com"
	id := h.emailUser(email, "secret123")
	req := func(pw string) *api.AuthenticateEmailRequest {
		return &api.AuthenticateEmailRequest{Account: &api.AccountEmail{Email: strings.ToUpper(email), Password: pw}}
	}
	if _, err := h.s.beforeAuthEmailVerified(ctx, req("secret123")); err != nil {
		t.Fatalf("default lets unverified log in: %v", err)
	}
	h.settings(func(st *loginpolicy.Settings) { st.UnverifiedLogin = false })
	if _, err := h.s.beforeAuthEmailVerified(ctx, req("wrong-pass")); err != nil {
		t.Fatalf("a wrong password must reach core untouched: %v", err)
	}
	if _, err := h.s.beforeAuthEmailVerified(ctx, req("secret123")); rtCode(err) != "EMAIL_NOT_VERIFIED" {
		t.Fatalf("unverified: %v", err)
	}
	if _, err := h.s.beforeAuthEmailVerified(ctx, &api.AuthenticateEmailRequest{Account: &api.AccountEmail{Email: uniq("new") + "@example.com", Password: "secret123"}}); err != nil {
		t.Fatalf("sign up passes: %v", err)
	}
	_ = h.s.markEmailVerified(ctx, h.s.db, id, email)
	if _, err := h.s.beforeAuthEmailVerified(ctx, req("secret123")); err != nil {
		t.Fatalf("verified: %v", err)
	}
	_, _ = h.s.db.Exec(`UPDATE users SET email=$2 WHERE id=$1`, id, "changed-"+email)
	if ok, _ := h.s.emailVerified(ctx, id, "changed-"+email); ok {
		t.Fatal("a changed email is not verified")
	}
}

func (h *loginHarness) sandboxCodes(mut func(*loginpolicy.Settings)) {
	h.settings(func(st *loginpolicy.Settings) {
		st.Codes.Sandbox = true
		if mut != nil {
			mut(st)
		}
	})
}

func TestPasswordResetFlowPostgres(t *testing.T) {
	h := newLoginHarness(t)
	ctx := context.WithValue(h.ctx, runtime.RUNTIME_CTX_CLIENT_IP, "10.1.0."+fmt.Sprint(time.Now().UnixNano()%200))
	h.ctx = ctx
	mailer.SetSender(nil)
	guest := h.user("en")
	email := uniq("r") + "@example.com"
	id := h.emailUser(email, "oldpass123")

	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": email}); c != "EMAIL_UNAVAILABLE" {
		t.Fatalf("no email service: %s", c)
	}
	h.sandboxCodes(nil)
	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": "not-an-email"}); c != "EMAIL_INVALID" {
		t.Fatalf("bad email: %s", c)
	}
	known := h.mustRPC(guest, "base_password_reset_request", map[string]any{"email": " " + strings.ToUpper(email) + " "})
	unknownEmail := uniq("nobody") + "@example.com"
	unknown := h.mustRPC(guest, "base_password_reset_request", map[string]any{"email": unknownEmail})
	kj, _ := json.Marshal(known)
	uj, _ := json.Marshal(unknown)
	if string(kj) != string(uj) || known["sent"] != true || known["codeLength"] != float64(6) {
		t.Fatalf("answers must not show whether the email exists: %s vs %s", kj, uj)
	}
	if h.log.count("reset", unknownEmail) != 0 {
		t.Fatal("no code is sent for an unknown email")
	}
	code := h.log.code("reset", email)
	if len(code) != 6 {
		t.Fatalf("code %q", code)
	}
	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": email}); c != "EMAIL_TOO_SOON" {
		t.Fatalf("resend: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": unknownEmail}); c != "EMAIL_TOO_SOON" {
		t.Fatalf("resend unknown must look the same: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": code, "password": "short"}); c != "PASSWORD_TOO_SHORT" {
		t.Fatalf("rules: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": "000000", "password": "newpass123"}); c != "EMAIL_CODE_INVALID" && code != "000000" {
		t.Fatalf("wrong code: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": unknownEmail, "code": "000000", "password": "newpass123"}); c != "EMAIL_CODE_INVALID" {
		t.Fatalf("unknown email wrong code must look the same: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": uniq("never") + "@example.com", "code": "000000", "password": "newpass123"}); c != "EMAIL_CODE_NOT_FOUND" {
		t.Fatalf("no request: %s", c)
	}
	fake := h.s.nk.(*fakeNakama)
	before := len(fake.logouts)
	out := h.mustRPC(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": toPersian(code), "password": "newpass123"})
	if out["ok"] != true || out["loggedOut"] != true || len(fake.logouts) != before+1 || fake.logouts[len(fake.logouts)-1] != id {
		t.Fatalf("confirm %v logouts %v", out, fake.logouts)
	}
	var hash []byte
	_ = h.s.db.QueryRow(`SELECT password FROM users WHERE id=$1`, id).Scan(&hash)
	if bcrypt.CompareHashAndPassword(hash, []byte("newpass123")) != nil {
		t.Fatal("password not changed")
	}
	if ok, _ := h.s.emailVerified(ctx, id, email); !ok {
		t.Fatal("a finished reset proves the email")
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": code, "password": "another123"}); c != "EMAIL_CODE_NOT_FOUND" {
		t.Fatalf("a used code cannot be used again: %s", c)
	}
}

func toPersian(s string) string {
	var b strings.Builder
	for _, r := range s {
		b.WriteRune('۰' + (r - '0'))
	}
	return b.String()
}

func TestEmailCodeAttemptsTTLAndLimitsPostgres(t *testing.T) {
	h := newLoginHarness(t)
	h.ctx = context.WithValue(h.ctx, runtime.RUNTIME_CTX_CLIENT_IP, "10.2.0."+fmt.Sprint(time.Now().UnixNano()%200))
	guest := h.user("en")
	email := uniq("t") + "@example.com"
	h.emailUser(email, "oldpass123")
	h.sandboxCodes(func(st *loginpolicy.Settings) {
		st.Codes.MaxAttempts = 2
		st.Codes.ResendSeconds = 10
		st.Codes.EmailHourly = 2
		st.Codes.EmailDaily = 2
		st.Codes.LogoutOnReset = false
	})
	h.mustRPC(guest, "base_password_reset_request", map[string]any{"email": email})
	code := h.log.code("reset", email)
	wrong := "999999"
	if code == wrong {
		wrong = "888888"
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": wrong, "password": "newpass123"}); c != "EMAIL_CODE_INVALID" {
		t.Fatalf("1st wrong: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": wrong, "password": "newpass123"}); c != "EMAIL_CODE_TOO_MANY_ATTEMPTS" {
		t.Fatalf("2nd wrong: %s", c)
	}
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": code, "password": "newpass123"}); c != "EMAIL_CODE_TOO_MANY_ATTEMPTS" {
		t.Fatalf("locked code: %s", c)
	}
	_, _ = h.s.db.Exec(`DELETE FROM cluster_rate_limit WHERE key=$1`, "ec:reset:resend:"+email)
	h.mustRPC(guest, "base_password_reset_request", map[string]any{"email": email})
	code = h.log.code("reset", email)
	_, _ = h.s.db.Exec(`UPDATE base_email_code SET expires_at=now() - interval '1 second' WHERE email=$1 AND status='pending'`, email)
	if c := h.rpcCode(guest, "base_password_reset_confirm", map[string]any{"email": email, "code": code, "password": "newpass123"}); c != "EMAIL_CODE_EXPIRED" {
		t.Fatalf("ttl: %s", c)
	}
	_, _ = h.s.db.Exec(`DELETE FROM cluster_rate_limit WHERE key=$1`, "ec:reset:resend:"+email)
	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": email}); c != "EMAIL_RATE_LIMITED" {
		t.Fatalf("hourly limit: %s", c)
	}

	h.sandboxCodes(func(st *loginpolicy.Settings) { st.Codes.IPHourly = 1 })
	ip := context.WithValue(h.ctx, runtime.RUNTIME_CTX_CLIENT_IP, "10.3.0."+fmt.Sprint(time.Now().UnixNano()%200))
	h.ctx = ip
	h.mustRPC(h.user("en"), "base_password_reset_request", map[string]any{"email": uniq("ip1") + "@example.com"})
	if c := h.rpcCode(h.user("en"), "base_password_reset_request", map[string]any{"email": uniq("ip2") + "@example.com"}); c != "EMAIL_RATE_LIMITED" {
		t.Fatalf("ip limit: %s", c)
	}

	h.sandboxCodes(func(st *loginpolicy.Settings) { st.Codes.ResetEnabled = false })
	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": email}); c != "PASSWORD_RESET_DISABLED" {
		t.Fatalf("off: %s", c)
	}
	h.sandboxCodes(func(st *loginpolicy.Settings) { st.Methods.Email = false })
	if c := h.rpcCode(guest, "base_password_reset_request", map[string]any{"email": email}); c != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("email login off: %s", c)
	}
	h.sandboxCodes(func(st *loginpolicy.Settings) { st.Codes.CodeLength = 8 })
	e2 := uniq("len") + "@example.com"
	h.emailUser(e2, "oldpass123")
	if out := h.mustRPC(guest, "base_password_reset_request", map[string]any{"email": e2}); out["codeLength"] != float64(8) || len(h.log.code("reset", e2)) != 8 {
		t.Fatalf("code length setting: %v %q", out, h.log.code("reset", e2))
	}
}

func TestEmailVerificationPostgres(t *testing.T) {
	h := newLoginHarness(t)
	h.ctx = context.WithValue(h.ctx, runtime.RUNTIME_CTX_CLIENT_IP, "10.4.0."+fmt.Sprint(time.Now().UnixNano()%200))
	h.sandboxCodes(nil)
	noEmail := h.user("en")
	if c := h.rpcCode(noEmail, "base_email_verify_send", nil); c != "EMAIL_NOT_SET" {
		t.Fatalf("no email: %s", c)
	}
	email := uniq("ver") + "@example.com"
	id := h.emailUser(email, "secret123")
	st := h.mustRPC(id, "base_email_status", nil)
	if st["email"] != email || st["verified"] != false || st["unverifiedLogin"] != true {
		t.Fatalf("status %v", st)
	}
	sent := h.mustRPC(id, "base_email_verify_send", map[string]any{"lang": "fa"})
	if sent["sent"] != true || sent["email"] != email {
		t.Fatalf("send %v", sent)
	}
	code := h.log.code("verify", email)
	if c := h.rpcCode(id, "base_email_verify_confirm", map[string]any{"code": "abc"}); c != "EMAIL_CODE_INVALID" {
		t.Fatalf("letters: %s", c)
	}
	other := h.emailUser(uniq("o")+"@example.com", "secret123")
	if c := h.rpcCode(other, "base_email_verify_confirm", map[string]any{"code": code}); c != "EMAIL_CODE_NOT_FOUND" {
		t.Fatalf("another account: %s", c)
	}
	out := h.mustRPC(id, "base_email_verify_confirm", map[string]any{"code": code})
	if out["verified"] != true {
		t.Fatalf("confirm %v", out)
	}
	if c := h.rpcCode(id, "base_email_verify_send", nil); c != "EMAIL_ALREADY_VERIFIED" {
		t.Fatalf("already: %s", c)
	}
	if h.mustRPC(id, "base_email_status", nil)["verified"] != true {
		t.Fatal("status after confirm")
	}
	var meta string
	_ = h.s.db.QueryRow(`SELECT metadata::text FROM users WHERE id=$1`, id).Scan(&meta)
	if strings.Contains(meta, "verified") || strings.Contains(meta, email) {
		t.Fatalf("verified state must not be in public metadata: %s", meta)
	}

	pre := uniq("pre") + "@example.com"
	preID := h.emailUser(pre, "secret123")
	a, err := h.s.emailCodeRequest(h.ctx, codeRequest{Kind: codeVerify, Email: pre, IP: "10.9.9.9"})
	if err != nil {
		t.Fatal(err)
	}
	b, err := h.s.emailCodeRequest(h.ctx, codeRequest{Kind: codeVerify, Email: uniq("ghost") + "@example.com", IP: "10.9.9.9"})
	if err != nil {
		t.Fatal(err)
	}
	if fmt.Sprint(a) != fmt.Sprint(b) {
		t.Fatalf("pre-login verify must not show existence: %v %v", a, b)
	}
	if _, err := h.s.emailVerifyConfirm(h.ctx, pre, h.log.code("verify", pre), "10.9.9.9", ""); err != nil {
		t.Fatal(err)
	}
	if ok, _ := h.s.emailVerified(h.ctx, preID, pre); !ok {
		t.Fatal("pre-login confirm")
	}

	h.sandboxCodes(func(st *loginpolicy.Settings) { st.Codes.VerifyEnabled = false })
	if c := h.rpcCode(noEmail, "base_email_verify_send", nil); c != "EMAIL_VERIFY_DISABLED" {
		t.Fatalf("off: %s", c)
	}

	h.sandboxCodes(nil)
	signup := uniq("signup") + "@example.com"
	h.emailUser(signup, "secret123")
	h.s.afterAuthEmail(h.ctx, &api.Session{Created: true}, &api.AuthenticateEmailRequest{Account: &api.AccountEmail{Email: signup}})
	if h.log.code("verify", signup) == "" {
		t.Fatal("sign up sends a verification code")
	}
	quiet := uniq("quiet") + "@example.com"
	h.emailUser(quiet, "secret123")
	h.sandboxCodes(func(st *loginpolicy.Settings) { st.Codes.VerifyOnSignup = false })
	h.s.afterAuthEmail(h.ctx, &api.Session{Created: true}, &api.AuthenticateEmailRequest{Account: &api.AccountEmail{Email: quiet}})
	if h.log.code("verify", quiet) != "" {
		t.Fatal("verifyOnSignup off")
	}
}

type fakeMail struct {
	mu   sync.Mutex
	sent []mailer.Message
	mode string
}

func (f *fakeMail) Mode(context.Context) (string, error) { return f.mode, nil }
func (f *fakeMail) Send(_ context.Context, m mailer.Message) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.sent = append(f.sent, m)
	return nil
}

func TestEmailCodeLiveSendPostgres(t *testing.T) {
	h := newLoginHarness(t)
	h.ctx = context.WithValue(h.ctx, runtime.RUNTIME_CTX_CLIENT_IP, "10.5.0."+fmt.Sprint(time.Now().UnixNano()%200))
	f := &fakeMail{mode: mailer.ModeLive}
	mailer.SetSender(f)
	defer mailer.SetSender(nil)
	h.settings(func(st *loginpolicy.Settings) {})
	email := uniq("live") + "@example.com"
	h.emailUser(email, "secret123")
	h.mustRPC(h.user("fa"), "base_password_reset_request", map[string]any{"email": email, "lang": "fa"})
	deadline := time.Now().Add(5 * time.Second)
	for {
		f.mu.Lock()
		n := len(f.sent)
		f.mu.Unlock()
		if n > 0 || time.Now().After(deadline) {
			break
		}
		time.Sleep(20 * time.Millisecond)
	}
	f.mu.Lock()
	defer f.mu.Unlock()
	if len(f.sent) != 1 {
		t.Fatalf("sent %v", f.sent)
	}
	m := f.sent[0]
	if m.To != email || m.Lang != "fa" || !strings.Contains(m.Text, "کد تغییر رمز شما") || !strings.Contains(m.HTML, `dir="rtl"`) || strings.Contains(m.Text, "{code}") {
		t.Fatalf("message %+v", m)
	}
	if h.log.code("reset", email) != "" {
		t.Fatal("a live send must not log the code")
	}
}
