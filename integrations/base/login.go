package main

import (
	"context"
	"crypto/subtle"
	"encoding/base64"
	"net"
	"net/http"
	"regexp"
	"strconv"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/localized"
	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"github.com/heroiclabs/nakama/v3/internal/mailer"
)

const (
	loginPublicPrefix   = "/v2/login"
	loginSubjectMax     = 200
	loginBodyMax        = 4000
	loginMaxGoogleIDs   = 20
	loginGoogleLabelMax = 64
)

var googleClientIDPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]{4,199}$`)

var loginStore = loginpolicy.NewStore()

func inRange(field string, v, lo, hi int) error {
	if v < lo || v > hi {
		return badRequest("INVALID_VALUE", field, "between "+strconv.Itoa(lo)+" and "+strconv.Itoa(hi))
	}
	return nil
}

func cleanLoginSettings(langs *localized.Set, in loginpolicy.Settings) (loginpolicy.Settings, error) {
	on := false
	for _, m := range loginpolicy.MethodNames() {
		on = on || in.Methods.Allowed(m)
	}
	if !on {
		return in, badRequest("LOGIN_METHODS_EMPTY", "methods", "keep at least one login method on")
	}
	clients := make([]loginpolicy.GoogleClient, 0, len(in.GoogleClients))
	seen := map[string]bool{}
	for i, c := range in.GoogleClients {
		field := "googleClients." + strconv.Itoa(i)
		c.ClientID = strings.TrimSpace(c.ClientID)
		c.Platform = strings.ToLower(strings.TrimSpace(c.Platform))
		c.Label = strings.TrimSpace(c.Label)
		if c.ClientID == "" && c.Label == "" {
			continue
		}
		if !validKeyType(loginpolicy.GooglePlatforms(), c.Platform) {
			return in, badRequest("INVALID_VALUE", field+".platform", "web, android or ios")
		}
		if !googleClientIDPattern.MatchString(c.ClientID) {
			return in, badRequest("GOOGLE_CLIENT_ID_INVALID", field+".clientId", "paste the client ID from Google Cloud Console")
		}
		if seen[c.ClientID] {
			return in, badRequest("GOOGLE_CLIENT_ID_DUPLICATE", field+".clientId", "this client ID is already in the list")
		}
		if len([]rune(c.Label)) > loginGoogleLabelMax {
			return in, badRequest("TEXT_TOO_LONG", field+".label", "at most 64 letters")
		}
		seen[c.ClientID] = true
		clients = append(clients, c)
	}
	if len(clients) > loginMaxGoogleIDs {
		return in, badRequest("TOO_MANY", "googleClients", "at most 20 client IDs")
	}
	in.GoogleClients = clients
	switch in.EmailCollision {
	case loginpolicy.CollisionLinkVerified, loginpolicy.CollisionRefuse:
	default:
		return in, badRequest("INVALID_VALUE", "emailCollision", "link_verified or refuse")
	}
	c := in.Codes
	for _, err := range []error{
		inRange("codes.codeLength", c.CodeLength, 4, 10),
		inRange("codes.ttlSeconds", c.TTLSeconds, 60, 86400),
		inRange("codes.maxAttempts", c.MaxAttempts, 1, 20),
		inRange("codes.resendSeconds", c.ResendSeconds, 10, 3600),
		inRange("codes.emailHourly", c.EmailHourly, 1, 100),
		inRange("codes.emailDaily", c.EmailDaily, 1, 1000),
		inRange("codes.ipHourly", c.IPHourly, 1, 10000),
	} {
		if err != nil {
			return in, err
		}
	}
	if c.EmailDaily < c.EmailHourly {
		return in, badRequest("DAILY_BELOW_HOURLY", "codes.emailDaily", "the daily limit cannot be lower than the hourly limit")
	}
	t := &in.Templates
	for _, f := range []struct {
		name string
		text *localized.Text
		max  int
	}{
		{"templates.resetSubject", &t.ResetSubject, loginSubjectMax},
		{"templates.resetBody", &t.ResetBody, loginBodyMax},
		{"templates.verifySubject", &t.VerifySubject, loginSubjectMax},
		{"templates.verifyBody", &t.VerifyBody, loginBodyMax},
	} {
		clean, err := langs.Clean(f.name, *f.text, true, f.max)
		if err != nil {
			if le, ok := err.(*localized.Error); ok {
				return in, badRequest(le.Code, le.Field, le.Message)
			}
			return in, err
		}
		if f.max == loginBodyMax {
			for lang, v := range clean {
				if !strings.Contains(v, "{code}") {
					return in, badRequest("TEMPLATE_NEEDS_CODE", f.name+"."+lang, "every text must contain {code}")
				}
			}
		}
		*f.text = clean
	}
	return in, nil
}

func (s *service) loginSettings(ctx context.Context) loginpolicy.Settings {
	st, err := loginStore.Load(ctx, s.db)
	if err != nil {
		s.logger.Warn("Base login settings not read, using defaults: %v", err)
	}
	return st
}

func (s *service) loginSettingsGet(w http.ResponseWriter, r *http.Request) {
	st, meta, err := loginStore.Read(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	mode, _ := mailer.Mode(r.Context())
	writeJSON(w, http.StatusOK, map[string]any{"methods": st.Methods, "googleClients": st.GoogleClients, "emailCollision": st.EmailCollision,
		"unverifiedLogin": st.UnverifiedLogin, "codes": st.Codes, "templates": st.Templates, "mailMode": mode, "otpEnabled": s.otpEnabled(r.Context()),
		"updatedBy": meta.UpdatedBy, "updatedAt": meta.UpdatedAt})
}

func (s *service) loginSettingsPut(w http.ResponseWriter, r *http.Request) {
	in := loginpolicy.Defaults()
	in.Templates = loginpolicy.Templates{}
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	langs, err := localized.Load(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	st, err := cleanLoginSettings(langs, in)
	if err != nil {
		s.writeError(w, err)
		return
	}
	if err := loginStore.Save(r.Context(), s.db, st, consoleUser(r)); err != nil {
		s.writeError(w, err)
		return
	}
	s.loginSettingsGet(w, r)
}

func (s *service) otpEnabled(ctx context.Context) bool {
	var on bool
	if err := s.db.QueryRowContext(ctx, `SELECT is_enabled FROM publication_otp_settings WHERE id=1`).Scan(&on); err != nil {
		return true
	}
	return on
}

func (s *service) loginMethodsView(ctx context.Context) map[string]any {
	st := s.loginSettings(ctx)
	methods := map[string]bool{}
	for _, m := range loginpolicy.MethodNames() {
		methods[m] = st.Methods.Allowed(m)
	}
	methods[loginpolicy.MethodGoogle] = st.GoogleReady()
	methods[loginpolicy.MethodPhone] = st.Methods.Phone && s.otpEnabled(ctx)
	google := map[string]string{}
	if st.GoogleReady() {
		for _, p := range loginpolicy.GooglePlatforms() {
			if id := st.GoogleClientFor(p); id != "" {
				google[p] = id
			}
		}
	}
	mode, _ := mailer.Mode(ctx)
	mail := mode != mailer.ModeNone || st.Codes.Sandbox
	return map[string]any{
		"methods": methods,
		"google":  google,
		"email": map[string]any{
			"unverifiedLogin": st.UnverifiedLogin,
			"reset":           st.Methods.Email && st.Codes.ResetEnabled && mail,
			"verify":          st.Codes.VerifyEnabled && mail,
			"codeLength":      st.Codes.CodeLength,
		},
	}
}

func (s *service) rpcLoginMethods(ctx context.Context, _ string, _ string) (any, error) {
	return s.loginMethodsView(ctx), nil
}

func (s *service) serverKeyOK(r *http.Request) bool {
	want := ""
	if s.config != nil && s.config.GetSocket() != nil {
		want = s.config.GetSocket().GetServerKey()
	}
	if want == "" {
		return false
	}
	got := ""
	auth := r.Header.Get("Authorization")
	if strings.HasPrefix(auth, "Basic ") {
		raw, err := base64.StdEncoding.DecodeString(strings.TrimSpace(auth[len("Basic "):]))
		if err == nil {
			got, _, _ = strings.Cut(string(raw), ":")
		}
	}
	if got == "" {
		got = r.URL.Query().Get("server_key")
	}
	return subtle.ConstantTimeCompare([]byte(got), []byte(want)) == 1
}

func httpClientIP(r *http.Request) string {
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		first, _, _ := strings.Cut(xff, ",")
		if ip := strings.TrimSpace(first); ip != "" {
			return ip
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func (s *service) publicLogin(fn func(w http.ResponseWriter, r *http.Request)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		if !s.serverKeyOK(r) {
			s.writeError(w, fail(http.StatusUnauthorized, "SERVER_KEY_INVALID", "", "send the server key as Basic auth"))
			return
		}
		fn(w, r)
	}
}

func (s *service) publicLoginMethods(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, s.loginMethodsView(r.Context()))
}
