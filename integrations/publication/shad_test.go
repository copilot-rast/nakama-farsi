package main

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

const (
	shadTestLink  = "ae155cff-e083-48a9-be3d-5b4e1609fd0c"
	shadTestOther = "11111111-2222-4333-8444-555555555555"
)

type fakeShad struct {
	t        *testing.T
	srv      *httptest.Server
	mu       sync.Mutex
	logins   atomic.Int32
	fetches  atomic.Int32
	reports  atomic.Int32
	password string
	token    string
	n        int
	users    map[string]shadUser
	used     map[string]bool
	lastQ    string
	delay    time.Duration
}

func newFakeShad(t *testing.T) *fakeShad {
	f := &fakeShad{t: t, password: "merchant-pass-1234", users: map[string]shadUser{}, used: map[string]bool{}}
	f.srv = httptest.NewServer(http.HandlerFunc(f.serve))
	t.Cleanup(f.srv.Close)
	return f
}

func (f *fakeShad) add(link string, u shadUser) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.users[link+"|"+u.UserHash] = u
}

func (f *fakeShad) expire() {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.token = "revoked-" + f.token
}

func (f *fakeShad) serve(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if f.delay > 0 {
		time.Sleep(f.delay)
	}
	switch {
	case r.URL.Path == "/api/v1/merchant/login" && r.Method == http.MethodPost:
		f.logins.Add(1)
		var in struct{ Username, Password string }
		_ = json.NewDecoder(r.Body).Decode(&in)
		if in.Username == "" || in.Password == "" {
			w.WriteHeader(400)
			_, _ = w.Write([]byte(`{"errors":{"password":"required"}}`))
			return
		}
		if in.Username != "rakhtkan" || in.Password != f.password {
			w.WriteHeader(401)
			_, _ = w.Write([]byte(`{"error":"invalid credentials"}`))
			return
		}
		f.mu.Lock()
		f.n++
		f.token = fmt.Sprintf("tok-%d", f.n)
		tok := f.token
		f.mu.Unlock()
		_, _ = w.Write([]byte(`{"data":{"access_token":"` + tok + `"}}`))
		return
	}
	f.mu.Lock()
	good := r.Header.Get("Authorization") == "Bearer "+f.token && f.token != ""
	f.mu.Unlock()
	if !good {
		w.WriteHeader(401)
		_, _ = w.Write([]byte(`{"error":"unauthorized"}`))
		return
	}
	switch {
	case r.URL.Path == "/api/v1/merchant/user":
		f.fetches.Add(1)
		link, hash := r.URL.Query().Get("ssoLinkId"), r.URL.Query().Get("userHash")
		if link == "" || hash == "" {
			w.WriteHeader(400)
			_, _ = w.Write([]byte(`{"errors":{"ssoLinkId":"required"}}`))
			return
		}
		f.mu.Lock()
		key := link + "|" + hash
		u, ok := f.users[key]
		if ok && f.used[key] {
			ok = false
		}
		f.used[key] = true
		f.mu.Unlock()
		if !ok {
			w.WriteHeader(404)
			_, _ = w.Write([]byte(`{"error":"not found"}`))
			return
		}
		raw, _ := json.Marshal(map[string]any{"data": u})
		_, _ = w.Write(raw)
	case strings.HasPrefix(r.URL.Path, "/api/v1/merchant/reports/"):
		f.reports.Add(1)
		f.mu.Lock()
		f.lastQ = r.URL.RawQuery
		f.mu.Unlock()
		if r.URL.Query().Get("link_id") == shadTestOther {
			w.WriteHeader(404)
			_, _ = w.Write([]byte(`{"error":"link not found","code":"link_not_found"}`))
			return
		}
		if from := r.URL.Query().Get("from"); from == "2026-13-01" {
			w.WriteHeader(400)
			_, _ = w.Write([]byte(`{"errors":{"from":"invalid date"}}`))
			return
		}
		kind := strings.TrimPrefix(r.URL.Path, "/api/v1/merchant/reports/")
		if kind == "summary" {
			_, _ = w.Write([]byte(`{"data":{"visits":12,"successful_logins":9,"unique_users":7}}`))
			return
		}
		_, _ = w.Write([]byte(`{"data":[{"bucket_start":"2026-12-01","label":"۱۰ آذر","visits":5,"successful_logins":4,"unique_users":3},{"bucket_start":"2026-12-02","label":"۱۱ آذر","visits":7,"successful_logins":5,"unique_users":4}]}`))
	default:
		w.WriteHeader(404)
		_, _ = w.Write([]byte(`{"error":"no route"}`))
	}
}

func (f *fakeShad) creds() shadCreds {
	return shadCreds{baseURL: f.srv.URL, username: "rakhtkan", password: f.password, timeout: 5 * time.Second}
}

func shadTestService() *service {
	s := testService()
	s.logger = &otpLogger{}
	return s
}

func TestShadTokenIsReusedAndRefreshedOn401(t *testing.T) {
	f := newFakeShad(t)
	s := shadTestService()
	c := f.creds()
	f.add(shadTestLink, shadUser{UUID: "u-1", UserHash: "rm_hash_one_123456", Role: "Student"})
	f.add(shadTestLink, shadUser{UUID: "u-2", UserHash: "rm_hash_two_123456", Role: "Teacher"})
	f.add(shadTestLink, shadUser{UUID: "u-3", UserHash: "rm_hash_three_1234", Role: "user"})
	if _, err := s.shadFetchUser(context.Background(), c, shadTestLink, "rm_hash_one_123456"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.shadFetchUser(context.Background(), c, shadTestLink, "rm_hash_two_123456"); err != nil {
		t.Fatal(err)
	}
	if n := f.logins.Load(); n != 1 {
		t.Fatalf("token must be reused, logins = %d", n)
	}
	f.expire()
	u, err := s.shadFetchUser(context.Background(), c, shadTestLink, "rm_hash_three_1234")
	if err != nil || u.UUID != "u-3" || u.Role != "user" {
		t.Fatalf("after 401 = %+v %v", u, err)
	}
	if n := f.logins.Load(); n != 2 {
		t.Fatalf("one new token after a 401, logins = %d", n)
	}
	if n := f.fetches.Load(); n != 3 {
		t.Fatalf("the refused fetch is sent again once and answered, fetches = %d", n)
	}
}

func TestShadConcurrentCallsShareOneLogin(t *testing.T) {
	f := newFakeShad(t)
	f.delay = 30 * time.Millisecond
	s := shadTestService()
	c := f.creds()
	var wg sync.WaitGroup
	errs := make(chan error, 20)
	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if _, err := s.shadToken(context.Background(), c, ""); err != nil {
				errs <- err
			}
		}()
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		t.Fatal(err)
	}
	if n := f.logins.Load(); n != 1 {
		t.Fatalf("20 concurrent callers must share one merchant login, got %d", n)
	}
	tok, _ := s.shadToken(context.Background(), c, "")
	var wg2 sync.WaitGroup
	for i := 0; i < 10; i++ {
		wg2.Add(1)
		go func() {
			defer wg2.Done()
			_, _ = s.shadToken(context.Background(), c, tok)
		}()
	}
	wg2.Wait()
	if n := f.logins.Load(); n != 2 {
		t.Fatalf("10 callers refreshing the same stale token must share one login, got %d", n)
	}
	c2 := c
	c2.username = "someone-else"
	if _, err := s.shadToken(context.Background(), c2, ""); appCode(err) != "SSO_MERCHANT_LOGIN_FAILED" {
		t.Fatalf("other credentials must not reuse the cached token: %v", err)
	}
}

func TestShadUserFetchOnceOnlyAndErrors(t *testing.T) {
	f := newFakeShad(t)
	s := shadTestService()
	c := f.creds()
	f.add(shadTestLink, shadUser{UUID: "u-1", UserHash: "rm_once_1234567", FirstName: " علی ", LastName: "رضایی", Role: "Manager"})
	u, err := s.shadFetchUser(context.Background(), c, shadTestLink, "rm_once_1234567")
	if err != nil || u.Role != "manager" || u.FirstName != "علی" || shadDisplayName(u) != "علی رضایی" {
		t.Fatalf("first fetch = %+v %v", u, err)
	}
	if _, err := s.shadFetchUser(context.Background(), c, shadTestLink, "rm_once_1234567"); appCode(err) != "SSO_LINK_EXPIRED" {
		t.Fatalf("second fetch = %v", err)
	}
	if _, err := s.shadFetchUser(context.Background(), c, shadTestLink, ""); appCode(err) != "SSO_BAD_REQUEST" {
		t.Fatalf("missing hash = %v", err)
	}
	bad := c
	bad.password = "wrong"
	if _, err := s.shadFetchUser(context.Background(), bad, shadTestLink, "x"); appCode(err) != "SSO_MERCHANT_LOGIN_FAILED" {
		t.Fatalf("wrong merchant password = %v", err)
	}
	down := c
	down.baseURL = "http://127.0.0.1:1"
	if _, err := s.shadFetchUser(context.Background(), down, shadTestLink, "x"); appCode(err) != "SSO_PROVIDER_ERROR" {
		t.Fatalf("provider down = %v", err)
	}
	slow := newFakeShad(t)
	slow.delay = 300 * time.Millisecond
	sc := slow.creds()
	sc.timeout = 50 * time.Millisecond
	if _, err := s.shadFetchUser(context.Background(), sc, shadTestLink, "x"); appCode(err) != "SSO_PROVIDER_ERROR" {
		t.Fatalf("timeout = %v", err)
	}
	log := s.logger.(*otpLogger)
	for _, line := range log.lines {
		if strings.Contains(line, f.password) || strings.Contains(line, "tok-") || strings.Contains(line, "rm_once_1234567") {
			t.Fatalf("log leaks a secret: %q", line)
		}
	}
}

func TestShadSettingsRulesAndFilters(t *testing.T) {
	s := shadTestService()
	in := defaultShadSettings()
	in.Roles = []string{"Student", "TEACHER", "student"}
	in.LinkIDs = []string{" AE155CFF-E083-48A9-BE3D-5B4E1609FD0C ", "", shadTestLink}
	st, err := s.cleanShadSettings(in)
	if err != nil {
		t.Fatal(err)
	}
	if strings.Join(st.Roles, ",") != "teacher,student" || len(st.LinkIDs) != 1 || st.LinkIDs[0] != shadTestLink || st.BaseURL != shadDefaultBaseURL || st.Identity != shadIdentityUUID {
		t.Fatalf("clean = %+v", st)
	}
	if !st.roleAllowed("Teacher") || !st.roleAllowed("student") || st.roleAllowed("Manager") || st.roleAllowed("user") {
		t.Fatal("role filter must compare case-insensitively")
	}
	if !st.linkAllowed(strings.ToUpper(shadTestLink)) || st.linkAllowed(shadTestOther) {
		t.Fatal("link allow-list")
	}
	if !defaultShadSettings().linkAllowed(shadTestOther) {
		t.Fatal("an empty list accepts any link")
	}
	for _, d := range defaultShadSettings().Roles {
		if !defaultShadSettings().roleAllowed(d) {
			t.Fatal("all four roles by default")
		}
	}
	for name, mod := range map[string]func(*shadSettings){
		"INVALID_VALUE":      func(x *shadSettings) { x.Roles = []string{"admin"} },
		"SSO_ROLES_REQUIRED": func(x *shadSettings) { x.Roles = []string{} },
		"INVALID_LINK_ID":    func(x *shadSettings) { x.LinkIDs = []string{"nope"} },
		"INVALID_URL":        func(x *shadSettings) { x.BaseURL = "http://sso-api.noyanet.com" },
	} {
		x := defaultShadSettings()
		mod(&x)
		if _, err := s.cleanShadSettings(x); appCode(err) != name {
			t.Fatalf("%s: got %v", name, err)
		}
	}
	x := defaultShadSettings()
	x.Identity = "email"
	if _, err := s.cleanShadSettings(x); appCode(err) != "INVALID_VALUE" {
		t.Fatalf("identity = %v", err)
	}
	x = defaultShadSettings()
	x.TimeoutSeconds = 1
	if _, err := s.cleanShadSettings(x); appCode(err) != "INVALID_VALUE" {
		t.Fatalf("timeout = %v", err)
	}
	for _, ok := range []string{"http://127.0.0.1:7499", "https://sso.example.com/", "http://localhost:8080"} {
		if _, err := cleanShadBaseURL(ok); err != nil {
			t.Fatalf("%s: %v", ok, err)
		}
	}
	if _, _, err := cleanShadInput("a b", shadTestLink); appCode(err) != "SSO_BAD_REQUEST" {
		t.Fatal("space in userHash")
	}
	if _, _, err := cleanShadInput("abc", "not-a-uuid"); appCode(err) != "SSO_BAD_REQUEST" {
		t.Fatal("bad link id")
	}
	if h, l, err := cleanShadInput(" rm_x ", strings.ToUpper(shadTestLink)); err != nil || h != "rm_x" || l != shadTestLink {
		t.Fatalf("clean input = %q %q %v", h, l, err)
	}
}

func TestShadTokenExpiry(t *testing.T) {
	now := time.Unix(1_800_000_000, 0)
	claims := base64.RawURLEncoding.EncodeToString([]byte(`{"exp":1800000600}`))
	exp := shadTokenExpiry("h."+claims+".s", now)
	if !exp.Equal(time.Unix(1_800_000_600, 0).Add(-shadTokenEarly)) {
		t.Fatalf("jwt exp = %v", exp)
	}
	if shadTokenExpiry("opaque", now) != now.Add(shadTokenNoExp) {
		t.Fatal("opaque token falls back to an hour")
	}
	old := base64.RawURLEncoding.EncodeToString([]byte(`{"exp":1700000000}`))
	if shadTokenExpiry("h."+old+".s", now) != now {
		t.Fatal("an expired token is not cached")
	}
	tk := newShadTokens()
	tk.now = func() time.Time { return now }
	tk.store("k", "t1", now.Add(time.Minute))
	if tk.cached("k", "") != "t1" || tk.cached("k", "t1") != "" || tk.cached("other", "") != "" {
		t.Fatal("cache lookups")
	}
	tk.now = func() time.Time { return now.Add(2 * time.Minute) }
	if tk.cached("k", "") != "" {
		t.Fatal("expired token must not be served")
	}
	if maskHash("rm_DdxEgL4xHDVRitf1Vi") != "rm_D…f1Vi" || maskHash("short") != "***" {
		t.Fatal(maskHash("rm_DdxEgL4xHDVRitf1Vi"))
	}
	if k, _ := newShadLoginKey(); !strings.HasPrefix(k, "sh_") || len(k) != 43 {
		t.Fatal(k)
	}
}
