package main

import (
	"net/http"
	"strings"
	"testing"
)

func shadHarness(t *testing.T) (*harness, *fakeShad) {
	h, _ := otpHarness(t)
	for _, q := range []string{
		`TRUNCATE publication_shad_account`,
		`DELETE FROM publication_shad_settings`,
	} {
		if _, err := h.s.db.ExecContext(h.ctx, q); err != nil {
			t.Fatal(err)
		}
	}
	t.Cleanup(func() {
		_, _ = h.s.db.ExecContext(h.ctx, `DELETE FROM publication_shad_settings`)
		_, _ = h.s.db.ExecContext(h.ctx, `TRUNCATE publication_shad_account`)
	})
	f := newFakeShad(t)
	return h, f
}

func (h *harness) shadOn(f *fakeShad, extra map[string]any) map[string]any {
	h.t.Helper()
	body := map[string]any{"isEnabled": true, "baseUrl": f.srv.URL, "username": "rakhtkan", "password": f.password, "roles": []string{"manager", "teacher", "student", "user"},
		"linkIds": []string{}, "identity": "uuid", "nameEveryLogin": false, "timeoutSeconds": 5}
	for k, v := range extra {
		body[k] = v
	}
	return h.mustAPI(http.StatusOK, http.MethodPut, "/shad/settings", body)
}

func shadPayload(hash string, link bool) map[string]any {
	return map[string]any{"userHash": hash, "ssoLinkId": shadTestLink, "link": link}
}

func TestShadSettingsSealedPostgres(t *testing.T) {
	h, f := shadHarness(t)
	got := h.mustAPI(http.StatusOK, http.MethodGet, "/shad/settings", nil)
	if got["isEnabled"] != false || got["baseUrl"] != shadDefaultBaseURL || got["identity"] != "uuid" || got["passwordSet"] != false || len(got["roles"].([]any)) != 4 || got["timeoutSeconds"] != float64(10) {
		t.Fatalf("defaults = %v", got)
	}
	if code, out := h.api(http.MethodPut, "/shad/settings", map[string]any{"isEnabled": true, "username": "rakhtkan"}); code != http.StatusBadRequest || out["error"] != "SSO_NOT_CONFIGURED" {
		t.Fatalf("enable without a password = %d %v", code, out)
	}
	out := h.shadOn(f, nil)
	if out["passwordSet"] != true || out["passwordHint"] != "…1234" || out["password"] != nil || out["username"] != "rakhtkan" {
		t.Fatalf("saved = %v", out)
	}
	var stored string
	if err := h.s.db.QueryRowContext(h.ctx, `SELECT password FROM publication_shad_settings`).Scan(&stored); err != nil || stored == "" || strings.Contains(stored, f.password) {
		t.Fatalf("password must be sealed: %q %v", stored, err)
	}
	out = h.mustAPI(http.StatusOK, http.MethodPut, "/shad/settings", map[string]any{"isEnabled": true, "baseUrl": f.srv.URL, "username": "rakhtkan", "roles": []string{"Student"}, "identity": "userHash", "timeoutSeconds": 7})
	if out["passwordSet"] != true || out["identity"] != "userHash" || fmtAny(out["roles"]) != "[student]" || out["timeoutSeconds"] != float64(7) {
		t.Fatalf("empty password keeps the saved one = %v", out)
	}
	if out := h.mustAPI(http.StatusOK, http.MethodPost, "/shad/test", map[string]any{}); out["ok"] != true {
		t.Fatalf("test saved = %v", out)
	}
	if code, out := h.api(http.MethodPost, "/shad/test", map[string]any{"password": "wrong"}); code != http.StatusServiceUnavailable || out["error"] != "SSO_MERCHANT_LOGIN_FAILED" {
		t.Fatalf("test wrong password = %d %v", code, out)
	}
	if code, out := h.api(http.MethodPut, "/shad/settings", map[string]any{"isEnabled": false, "clearPassword": true, "username": "rakhtkan"}); code != http.StatusOK || out["passwordSet"] != false || out["passwordHint"] != "" {
		t.Fatalf("clear = %d %v", code, out)
	}
	if code, out := h.api(http.MethodPost, "/shad/test", map[string]any{}); code != http.StatusBadRequest || out["error"] != "SSO_NOT_CONFIGURED" {
		t.Fatalf("test without a password = %d %v", code, out)
	}
}

func fmtAny(v any) string {
	parts := []string{}
	for _, x := range v.([]any) {
		parts = append(parts, x.(string))
	}
	return "[" + strings.Join(parts, " ") + "]"
}

func TestShadLoginUUIDIdentityPostgres(t *testing.T) {
	h, f := shadHarness(t)
	guest := h.user(nil, "", "fa")
	if _, err := h.rpc(guest, "publication_shad_login", shadPayload("rm_a", true)); appCode(err) != "SSO_DISABLED" {
		t.Fatalf("off by default = %v", err)
	}
	h.shadOn(f, map[string]any{"linkIds": []string{shadTestLink}})
	f.add(shadTestLink, shadUser{UUID: "person-1", UserHash: "rm_student_hash_1", ShadIdentifier: "0012345678", FirstName: "سارا", LastName: "محمدی", Role: "Student"})
	f.add(shadTestLink, shadUser{UUID: "person-1", UserHash: "rm_parent_hash_1", ShadIdentifier: "0012345678", FirstName: "سارا", LastName: "محمدی", Role: "user"})
	out := h.mustRPC(guest, "publication_shad_login", shadPayload("rm_student_hash_1", true))
	if out["userId"] != guest || out["linked"] != true || out["created"] != false || !strings.HasPrefix(out["loginKey"].(string), "sh_") || out["token"] != "token-"+guest || out["displayName"] != "سارا محمدی" {
		t.Fatalf("first login links the guest = %v", out)
	}
	if p := out["profile"].(map[string]any); p["role"] != "student" || p["firstName"] != "سارا" {
		t.Fatalf("profile = %v", p)
	}
	var custom string
	if err := h.s.db.QueryRowContext(h.ctx, `SELECT custom_id FROM users WHERE id=$1`, guest).Scan(&custom); err != nil || custom != out["loginKey"] {
		t.Fatalf("login key linked = %q %v", custom, err)
	}
	if _, err := h.rpc(guest, "publication_shad_login", shadPayload("rm_student_hash_1", true)); appCode(err) != "SSO_LINK_EXPIRED" {
		t.Fatalf("second use of the same return URL = %v", err)
	}
	other := h.user(nil, "", "fa")
	again := h.mustRPC(other, "publication_shad_login", shadPayload("rm_parent_hash_1", true))
	if again["userId"] != guest || again["created"] != false || again["linked"] != false || again["loginKey"] != out["loginKey"] {
		t.Fatalf("same Shad person, other role, uuid identity = %v", again)
	}
	var rows, logins int
	_ = h.s.db.QueryRowContext(h.ctx, `SELECT count(*), max(logins) FROM publication_shad_account`).Scan(&rows, &logins)
	if rows != 1 || logins != 2 {
		t.Fatalf("one mapping row with two logins, got %d rows max %d", rows, logins)
	}
	before := f.fetches.Load()
	bad := map[string]any{"userHash": "rm_x", "ssoLinkId": shadTestOther, "link": true}
	if _, err := h.rpc(other, "publication_shad_login", bad); appCode(err) != "SSO_LINK_NOT_ALLOWED" || f.fetches.Load() != before {
		t.Fatalf("link outside the allow-list = %v (fetches %d→%d)", err, before, f.fetches.Load())
	}
	if _, err := h.rpc(other, "publication_shad_login", map[string]any{"userHash": "", "ssoLinkId": shadTestLink}); appCode(err) != "SSO_BAD_REQUEST" || f.fetches.Load() != before {
		t.Fatalf("missing hash = %v", err)
	}
	h.shadOn(f, map[string]any{"roles": []string{"student", "teacher"}})
	f.add(shadTestLink, shadUser{UUID: "person-2", UserHash: "rm_manager_hash", Role: "Manager"})
	if _, err := h.rpc(other, "publication_shad_login", shadPayload("rm_manager_hash", true)); appCode(err) != "SSO_ROLE_NOT_ALLOWED" {
		t.Fatalf("manager not allowed = %v", err)
	}
	var none int
	_ = h.s.db.QueryRowContext(h.ctx, `SELECT count(*) FROM publication_shad_account WHERE uuid='person-2'`).Scan(&none)
	if none != 0 {
		t.Fatal("a refused role must not create a mapping")
	}
	st := h.mustRPC(guest, "publication_shad_status", map[string]any{})
	if st["enabled"] != true || st["linked"] != true {
		t.Fatalf("status = %v", st)
	}
	list := h.mustAPI(http.StatusOK, http.MethodGet, "/shad/accounts?userId="+guest, nil)
	if list["total"] != float64(1) {
		t.Fatalf("accounts = %v", list)
	}
	view := h.mustAPI(http.StatusOK, http.MethodGet, "/shad/settings", nil)
	if view["accounts"] != float64(1) || view["people"] != float64(1) || view["last24h"] != float64(1) {
		t.Fatalf("counts = %v", view)
	}
}

func TestShadLoginUserHashIdentityPostgres(t *testing.T) {
	h, f := shadHarness(t)
	h.shadOn(f, map[string]any{"identity": "userHash", "nameEveryLogin": true})
	f.add(shadTestLink, shadUser{UUID: "person-9", UserHash: "rm_teacher_hash", FirstName: "رضا", LastName: "کریمی", Role: "TEACHER"})
	f.add(shadTestLink, shadUser{UUID: "person-9", UserHash: "rm_manager_hash9", FirstName: "رضا", LastName: "کریمی", Role: "manager"})
	guest := h.user(nil, "", "fa")
	a := h.mustRPC(guest, "publication_shad_login", shadPayload("rm_teacher_hash", false))
	b := h.mustRPC(guest, "publication_shad_login", shadPayload("rm_manager_hash9", false))
	if a["created"] != true || b["created"] != true || a["userId"] == b["userId"] || a["userId"] == guest {
		t.Fatalf("userHash identity makes one account per role: %v / %v", a, b)
	}
	if a["displayName"] != "رضا کریمی" {
		t.Fatalf("display name on create = %v", a)
	}
	if _, err := h.s.db.ExecContext(h.ctx, `UPDATE users SET display_name='changed' WHERE id=$1`, a["userId"]); err != nil {
		t.Fatal(err)
	}
	f.add(shadTestLink, shadUser{UUID: "person-9", UserHash: "rm_teacher_hash", FirstName: "رضا", LastName: "کریمی‌نژاد", Role: "teacher"})
	f.mu.Lock()
	delete(f.used, shadTestLink+"|rm_teacher_hash")
	f.mu.Unlock()
	c := h.mustRPC(guest, "publication_shad_login", shadPayload("rm_teacher_hash", false))
	if c["userId"] != a["userId"] || c["created"] != false || c["displayName"] != "رضا کریمی‌نژاد" {
		t.Fatalf("same role logs into the same account and refreshes the name = %v", c)
	}
	if _, err := h.s.db.ExecContext(h.ctx, `UPDATE users SET disable_time=now() WHERE id=$1`, b["userId"]); err != nil {
		t.Fatal(err)
	}
	f.mu.Lock()
	delete(f.used, shadTestLink+"|rm_manager_hash9")
	f.mu.Unlock()
	if _, err := h.rpc(guest, "publication_shad_login", shadPayload("rm_manager_hash9", false)); appCode(err) != "ACCOUNT_DISABLED" {
		t.Fatalf("disabled account = %v", err)
	}
	linked := h.user(nil, "", "fa")
	f.add(shadTestLink, shadUser{UUID: "person-10", UserHash: "rm_first_hash10", Role: "student"})
	f.add(shadTestLink, shadUser{UUID: "person-11", UserHash: "rm_other_hash11", Role: "student"})
	h.mustRPC(linked, "publication_shad_login", shadPayload("rm_first_hash10", true))
	if _, err := h.rpc(linked, "publication_shad_login", shadPayload("rm_other_hash11", true)); appCode(err) != "ACCOUNT_HAS_SHAD" {
		t.Fatalf("a second Shad person cannot join the same account = %v", err)
	}
}

func TestShadReportsPostgres(t *testing.T) {
	h, f := shadHarness(t)
	if code, out := h.api(http.MethodGet, "/shad/reports/summary", nil); code != http.StatusServiceUnavailable || out["error"] != "SSO_NOT_CONFIGURED" {
		t.Fatalf("no credentials = %d %v", code, out)
	}
	h.shadOn(f, map[string]any{"isEnabled": false})
	sum := h.mustAPI(http.StatusOK, http.MethodGet, "/shad/reports/summary?from=2026-11-01&to=2026-12-01", nil)
	if d := sum["data"].(map[string]any); d["visits"] != float64(12) || sum["from"] != "2026-11-01" {
		t.Fatalf("summary = %v", sum)
	}
	if !strings.Contains(f.lastQ, "from=2026-11-01") || !strings.Contains(f.lastQ, "to=2026-12-01") {
		t.Fatalf("query = %q", f.lastQ)
	}
	daily := h.mustAPI(http.StatusOK, http.MethodGet, "/shad/reports/daily?linkId="+shadTestLink, nil)
	if rows := daily["data"].([]any); len(rows) != 2 || !strings.Contains(f.lastQ, "link_id="+shadTestLink) {
		t.Fatalf("daily = %v %q", daily, f.lastQ)
	}
	if code, out := h.api(http.MethodGet, "/shad/reports/daily?linkId="+shadTestOther, nil); code != http.StatusNotFound || out["error"] != "SSO_LINK_NOT_FOUND" {
		t.Fatalf("unknown link = %d %v", code, out)
	}
	if code, out := h.api(http.MethodGet, "/shad/reports/daily?from=1405-09-01", nil); code != http.StatusBadRequest || out["error"] != "INVALID_DATE" {
		t.Fatalf("Jalali date = %d %v", code, out)
	}
	if code, out := h.api(http.MethodGet, "/shad/reports/daily?from=2026-12-02&to=2026-12-01", nil); code != http.StatusBadRequest || out["error"] != "INVALID_RANGE" {
		t.Fatalf("range = %d %v", code, out)
	}
	if code, _ := h.api(http.MethodGet, "/shad/reports/yearly", nil); code != http.StatusNotFound {
		t.Fatalf("unknown report = %d", code)
	}
	logins := f.logins.Load()
	f.expire()
	h.mustAPI(http.StatusOK, http.MethodGet, "/shad/reports/weekly", nil)
	if f.logins.Load() != logins+1 {
		t.Fatal("a 401 on a report gets one new token")
	}
}
