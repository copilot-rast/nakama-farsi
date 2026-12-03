package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama/v3/internal/activity"
	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"github.com/heroiclabs/nakama/v3/internal/playerevents"
	"github.com/heroiclabs/nakama/v3/internal/restrict"
)

const (
	shadDefaultBaseURL = "https://sso-api.noyanet.com"
	shadIdentityUUID   = "uuid"
	shadIdentityHash   = "userHash"
	shadNameMax        = 128
	shadBodyMax        = 1 << 20
	shadTokenEarly     = 30 * time.Second
	shadTokenNoExp     = time.Hour
)

var (
	shadRoles       = []string{"manager", "teacher", "student", "user"}
	shadReportKinds = []string{"summary", "hourly", "daily", "weekly", "monthly", "links"}
	shadDateRe      = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)
)

type shadSettings struct {
	IsEnabled      bool       `json:"isEnabled"`
	BaseURL        string     `json:"baseUrl"`
	Username       string     `json:"username"`
	Password       string     `json:"password,omitempty"`
	ClearPassword  bool       `json:"clearPassword,omitempty"`
	PasswordSet    bool       `json:"passwordSet"`
	PasswordHint   string     `json:"passwordHint"`
	PasswordSetAt  *time.Time `json:"passwordSetAt,omitempty"`
	Roles          []string   `json:"roles"`
	LinkIDs        []string   `json:"linkIds"`
	Identity       string     `json:"identity"`
	NameEveryLogin bool       `json:"nameEveryLogin"`
	TimeoutSeconds int        `json:"timeoutSeconds"`
	UpdatedBy      string     `json:"updatedBy,omitempty"`
	UpdatedAt      time.Time  `json:"updatedAt"`

	sealed string
}

func defaultShadSettings() shadSettings {
	return shadSettings{BaseURL: shadDefaultBaseURL, Roles: append([]string{}, shadRoles...), LinkIDs: []string{}, Identity: shadIdentityUUID, TimeoutSeconds: 10}
}

func loadShadSettings(ctx context.Context, q queryer) (shadSettings, error) {
	st := defaultShadSettings()
	var roles, links string
	var setAt sql.NullTime
	err := q.QueryRowContext(ctx, `SELECT is_enabled, base_url, username, password, password_hint, password_set_at, roles::text, link_ids::text, identity, name_every_login, timeout_seconds, updated_by, updated_at
		FROM publication_shad_settings WHERE id=1`).Scan(&st.IsEnabled, &st.BaseURL, &st.Username, &st.sealed, &st.PasswordHint, &setAt, &roles, &links, &st.Identity, &st.NameEveryLogin, &st.TimeoutSeconds, &st.UpdatedBy, &st.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return defaultShadSettings(), nil
	}
	if err != nil {
		return st, err
	}
	st.Roles, st.LinkIDs = []string{}, []string{}
	_ = json.Unmarshal([]byte(roles), &st.Roles)
	_ = json.Unmarshal([]byte(links), &st.LinkIDs)
	st.PasswordSet = st.sealed != ""
	if setAt.Valid {
		t := setAt.Time
		st.PasswordSetAt = &t
	}
	return st, nil
}

func (st shadSettings) roleAllowed(role string) bool {
	role = strings.ToLower(strings.TrimSpace(role))
	for _, r := range st.Roles {
		if r == role {
			return true
		}
	}
	return false
}

func (st shadSettings) linkAllowed(id string) bool {
	if len(st.LinkIDs) == 0 {
		return true
	}
	for _, l := range st.LinkIDs {
		if strings.EqualFold(l, id) {
			return true
		}
	}
	return false
}

func (st shadSettings) timeout() time.Duration {
	if st.TimeoutSeconds < 2 {
		return 10 * time.Second
	}
	return time.Duration(st.TimeoutSeconds) * time.Second
}

func cleanShadBaseURL(raw string) (string, error) {
	raw = strings.TrimRight(strings.TrimSpace(raw), "/")
	if raw == "" {
		return shadDefaultBaseURL, nil
	}
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" {
		return "", badRequest("INVALID_URL", "baseUrl", "enter an address like https://sso-api.noyanet.com")
	}
	switch u.Scheme {
	case "https":
	case "http":
		host := u.Hostname()
		ip := net.ParseIP(host)
		if host != "localhost" && (ip == nil || !ip.IsLoopback()) {
			return "", badRequest("INVALID_URL", "baseUrl", "use https; plain http is only allowed for a local test server")
		}
	default:
		return "", badRequest("INVALID_URL", "baseUrl", "enter an address like https://sso-api.noyanet.com")
	}
	return raw, nil
}

func (s *service) cleanShadSettings(in shadSettings) (shadSettings, error) {
	var err error
	if in.BaseURL, err = cleanShadBaseURL(in.BaseURL); err != nil {
		return in, err
	}
	in.Username = strings.TrimSpace(in.Username)
	if utf8.RuneCountInString(in.Username) > 128 || strings.ContainsAny(in.Username, "\r\n\t") {
		return in, badRequest("INVALID_VALUE", "username", "the merchant username is too long")
	}
	if len(in.Password) > 512 || strings.ContainsAny(in.Password, "\r\n") {
		return in, badRequest("INVALID_VALUE", "password", "the merchant password is too long")
	}
	if err := between("timeoutSeconds", in.TimeoutSeconds, 2, 60); err != nil {
		return in, err
	}
	switch in.Identity {
	case shadIdentityUUID, shadIdentityHash:
	case "":
		in.Identity = shadIdentityUUID
	default:
		return in, badRequest("INVALID_VALUE", "identity", "choose uuid or userHash")
	}
	roles := []string{}
	for _, want := range shadRoles {
		for _, r := range in.Roles {
			if strings.EqualFold(strings.TrimSpace(r), want) {
				roles = append(roles, want)
				break
			}
		}
	}
	for _, r := range in.Roles {
		ok := false
		for _, want := range shadRoles {
			ok = ok || strings.EqualFold(strings.TrimSpace(r), want)
		}
		if !ok {
			return in, badRequest("INVALID_VALUE", "roles", "unknown role "+truncate(r, 20))
		}
	}
	if len(roles) == 0 {
		return in, badRequest("SSO_ROLES_REQUIRED", "roles", "allow at least one role")
	}
	in.Roles = roles
	links := []string{}
	seen := map[string]bool{}
	for _, l := range in.LinkIDs {
		l = strings.ToLower(strings.TrimSpace(l))
		if l == "" || seen[l] {
			continue
		}
		if _, err := uuid.FromString(l); err != nil {
			return in, badRequest("INVALID_LINK_ID", "linkIds", "every link ID must be a UUID")
		}
		seen[l] = true
		links = append(links, l)
	}
	if len(links) > 100 {
		return in, badRequest("INVALID_VALUE", "linkIds", "at most 100 link IDs")
	}
	in.LinkIDs = links
	return in, nil
}

func (s *service) shadView(ctx context.Context) (map[string]any, error) {
	st, err := loadShadSettings(ctx, s.db)
	if err != nil {
		return nil, err
	}
	st.Password = ""
	raw, _ := json.Marshal(st)
	out := map[string]any{}
	_ = json.Unmarshal(raw, &out)
	delete(out, "password")
	var accounts, people, today int64
	if err := s.db.QueryRowContext(ctx, `SELECT count(*), count(DISTINCT uuid), count(*) FILTER (WHERE last_login_at > now() - interval '24 hours') FROM publication_shad_account`).Scan(&accounts, &people, &today); err != nil {
		return nil, err
	}
	out["accounts"], out["people"], out["last24h"] = accounts, people, today
	out["roleOptions"] = shadRoles
	out["defaultBaseUrl"] = shadDefaultBaseURL
	return out, nil
}

func (s *service) consoleShadSettingsGet(w http.ResponseWriter, r *http.Request) {
	out, err := s.shadView(r.Context())
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *service) consoleShadSettingsPut(w http.ResponseWriter, r *http.Request) {
	in := defaultShadSettings()
	in.Roles, in.LinkIDs = nil, nil
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	if in.Roles == nil {
		in.Roles = append([]string{}, shadRoles...)
	}
	st, err := s.cleanShadSettings(in)
	if err != nil {
		s.writeError(w, err)
		return
	}
	cur, err := loadShadSettings(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	sealed, hint, setAt := cur.sealed, cur.PasswordHint, cur.PasswordSetAt
	switch {
	case st.Password != "":
		if sealed, err = seal(s.cfg.sealKey, []byte(st.Password)); err != nil {
			s.writeError(w, err)
			return
		}
		now := time.Now().UTC()
		hint, setAt = secretHint(st.Password), &now
	case st.ClearPassword:
		sealed, hint, setAt = "", "", nil
	}
	if st.IsEnabled && (st.Username == "" || sealed == "") {
		s.writeError(w, badRequest("SSO_NOT_CONFIGURED", "username", "enter the merchant username and password before turning Shad login on"))
		return
	}
	roles, _ := json.Marshal(st.Roles)
	links, _ := json.Marshal(st.LinkIDs)
	_, err = s.db.ExecContext(r.Context(), `INSERT INTO publication_shad_settings (id, is_enabled, base_url, username, password, password_hint, password_set_at, roles, link_ids, identity, name_every_login, timeout_seconds, updated_by, updated_at)
		VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now())
		ON CONFLICT (id) DO UPDATE SET is_enabled=EXCLUDED.is_enabled, base_url=EXCLUDED.base_url, username=EXCLUDED.username, password=EXCLUDED.password, password_hint=EXCLUDED.password_hint,
		password_set_at=EXCLUDED.password_set_at, roles=EXCLUDED.roles, link_ids=EXCLUDED.link_ids, identity=EXCLUDED.identity, name_every_login=EXCLUDED.name_every_login,
		timeout_seconds=EXCLUDED.timeout_seconds, updated_by=EXCLUDED.updated_by, updated_at=now()`,
		st.IsEnabled, st.BaseURL, st.Username, sealed, hint, setAt, string(roles), string(links), st.Identity, st.NameEveryLogin, st.TimeoutSeconds, consoleUser(r))
	if err != nil {
		s.writeError(w, err)
		return
	}
	s.consoleShadSettingsGet(w, r)
}

type shadCreds struct {
	baseURL  string
	username string
	password string
	timeout  time.Duration
}

func (c shadCreds) cacheKey() string {
	sum := sha256.Sum256([]byte(c.baseURL + "\x00" + c.username + "\x00" + c.password))
	return hex.EncodeToString(sum[:])
}

func (s *service) shadCredsFrom(st shadSettings) (shadCreds, error) {
	c := shadCreds{baseURL: st.BaseURL, username: st.Username, timeout: st.timeout()}
	if st.sealed != "" {
		plain, err := unseal(s.cfg.sealKey, st.sealed)
		if err != nil {
			s.logger.Error("Publication Shad SSO password cannot be opened; enter it again in the console")
			return c, fail(http.StatusServiceUnavailable, "SSO_NOT_CONFIGURED", "", "Shad login is not set up")
		}
		c.password = string(plain)
	}
	if c.username == "" || c.password == "" {
		return c, fail(http.StatusServiceUnavailable, "SSO_NOT_CONFIGURED", "", "Shad login is not set up")
	}
	return c, nil
}

type shadTokens struct {
	mu    sync.Mutex
	fetch sync.Mutex
	key   string
	token string
	exp   time.Time
	now   func() time.Time
}

func newShadTokens() *shadTokens {
	return &shadTokens{now: time.Now}
}

func (t *shadTokens) cached(key, stale string) string {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.key != key || t.token == "" || t.token == stale || !t.now().Before(t.exp) {
		return ""
	}
	return t.token
}

func (t *shadTokens) store(key, token string, exp time.Time) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.key, t.token, t.exp = key, token, exp
}

func (t *shadTokens) forget(key string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.key == key {
		t.token = ""
	}
}

func shadTokenExpiry(token string, now time.Time) time.Time {
	parts := strings.Split(token, ".")
	if len(parts) == 3 {
		if raw, err := base64.RawURLEncoding.DecodeString(strings.TrimRight(parts[1], "=")); err == nil {
			var claims struct {
				Exp json.Number `json:"exp"`
			}
			if json.Unmarshal(raw, &claims) == nil {
				if n, err := claims.Exp.Int64(); err == nil && n > 0 {
					exp := time.Unix(n, 0).Add(-shadTokenEarly)
					if exp.After(now) {
						return exp
					}
					return now
				}
			}
		}
	}
	return now.Add(shadTokenNoExp)
}

type shadCall struct {
	status int
	body   []byte
}

func (s *service) shadDo(ctx context.Context, c shadCreds, method, path string, query url.Values, body any, bearer string) (shadCall, error) {
	ctx, cancel := context.WithTimeout(ctx, c.timeout)
	defer cancel()
	u := c.baseURL + path
	if len(query) > 0 {
		u += "?" + query.Encode()
	}
	var rd io.Reader
	if body != nil {
		raw, _ := json.Marshal(body)
		rd = bytes.NewReader(raw)
	}
	req, err := http.NewRequestWithContext(ctx, method, u, rd)
	if err != nil {
		return shadCall{}, err
	}
	req.Header.Set("Accept", "application/json")
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if bearer != "" {
		req.Header.Set("Authorization", "Bearer "+bearer)
	}
	res, err := s.shadClient.Do(req)
	if err != nil {
		return shadCall{}, err
	}
	defer res.Body.Close()
	raw, err := io.ReadAll(io.LimitReader(res.Body, shadBodyMax))
	if err != nil {
		return shadCall{}, err
	}
	return shadCall{status: res.StatusCode, body: raw}, nil
}

func shadProviderMessage(raw []byte) string {
	var e struct {
		Error  string            `json:"error"`
		Errors map[string]string `json:"errors"`
		Code   string            `json:"code"`
	}
	if json.Unmarshal(raw, &e) != nil {
		return ""
	}
	parts := []string{}
	if e.Error != "" {
		parts = append(parts, e.Error)
	}
	for k, v := range e.Errors {
		parts = append(parts, k+": "+v)
	}
	return truncate(strings.Join(parts, "; "), 300)
}

func shadProviderCode(raw []byte) string {
	var e struct {
		Code string `json:"code"`
	}
	_ = json.Unmarshal(raw, &e)
	return e.Code
}

func (s *service) shadProviderDown(what string, err error) error {
	if errors.Is(err, context.DeadlineExceeded) || errors.Is(err, context.Canceled) {
		s.logger.Warn("Publication Shad SSO %s timed out", what)
	} else {
		s.logger.Warn("Publication Shad SSO %s failed: %v", what, err)
	}
	return fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad is not answering; try again")
}

func (s *service) shadMerchantLogin(ctx context.Context, c shadCreds) (string, time.Time, error) {
	res, err := s.shadDo(ctx, c, http.MethodPost, "/api/v1/merchant/login", nil, map[string]string{"username": c.username, "password": c.password}, "")
	if err != nil {
		return "", time.Time{}, s.shadProviderDown("merchant login", err)
	}
	switch {
	case res.status == http.StatusOK:
	case res.status == http.StatusUnauthorized || res.status == http.StatusBadRequest:
		s.logger.Warn("Publication Shad SSO merchant login refused (%d): %s", res.status, shadProviderMessage(res.body))
		return "", time.Time{}, fail(http.StatusServiceUnavailable, "SSO_MERCHANT_LOGIN_FAILED", "password", "Shad refused the merchant username or password")
	default:
		s.logger.Warn("Publication Shad SSO merchant login answered %d: %s", res.status, shadProviderMessage(res.body))
		return "", time.Time{}, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad is not answering; try again")
	}
	var out struct {
		Data struct {
			AccessToken string `json:"access_token"`
		} `json:"data"`
	}
	if json.Unmarshal(res.body, &out) != nil || out.Data.AccessToken == "" {
		s.logger.Warn("Publication Shad SSO merchant login answered without a token")
		return "", time.Time{}, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad answered without a token")
	}
	now := s.now()
	return out.Data.AccessToken, shadTokenExpiry(out.Data.AccessToken, now), nil
}

func (s *service) shadToken(ctx context.Context, c shadCreds, stale string) (string, error) {
	key := c.cacheKey()
	if tok := s.shadTokens.cached(key, stale); tok != "" {
		return tok, nil
	}
	s.shadTokens.fetch.Lock()
	defer s.shadTokens.fetch.Unlock()
	if tok := s.shadTokens.cached(key, stale); tok != "" {
		return tok, nil
	}
	tok, exp, err := s.shadMerchantLogin(ctx, c)
	if err != nil {
		return "", err
	}
	s.shadTokens.store(key, tok, exp)
	return tok, nil
}

func (s *service) shadGet(ctx context.Context, c shadCreds, path string, query url.Values) (shadCall, error) {
	tok, err := s.shadToken(ctx, c, "")
	if err != nil {
		return shadCall{}, err
	}
	res, err := s.shadDo(ctx, c, http.MethodGet, path, query, nil, tok)
	if err != nil {
		return res, err
	}
	if res.status != http.StatusUnauthorized {
		return res, nil
	}
	if tok, err = s.shadToken(ctx, c, tok); err != nil {
		return shadCall{}, err
	}
	res, err = s.shadDo(ctx, c, http.MethodGet, path, query, nil, tok)
	if err == nil && res.status == http.StatusUnauthorized {
		s.shadTokens.forget(c.cacheKey())
	}
	return res, err
}

type shadUser struct {
	UUID           string `json:"uuid"`
	UserHash       string `json:"userHash"`
	ShadIdentifier string `json:"shadIdentifier"`
	FirstName      string `json:"firstName"`
	LastName       string `json:"lastName"`
	Role           string `json:"role"`
}

func maskHash(v string) string {
	r := []rune(v)
	if len(r) <= 8 {
		return "***"
	}
	return string(r[:4]) + "…" + string(r[len(r)-4:])
}

func (s *service) shadFetchUser(ctx context.Context, c shadCreds, linkID, userHash string) (shadUser, error) {
	var u shadUser
	res, err := s.shadGet(ctx, c, "/api/v1/merchant/user", url.Values{"ssoLinkId": {linkID}, "userHash": {userHash}})
	if err != nil {
		if _, ok := asApp(err); ok {
			return u, err
		}
		return u, s.shadProviderDown("user fetch", err)
	}
	switch res.status {
	case http.StatusOK:
	case http.StatusNotFound:
		return u, badRequest("SSO_LINK_EXPIRED", "", "this Shad sign-in was already used or has expired; open the game from Shad again")
	case http.StatusBadRequest:
		s.logger.Warn("Publication Shad SSO user fetch refused for %s: %s", maskHash(userHash), shadProviderMessage(res.body))
		return u, badRequest("SSO_BAD_REQUEST", "", "the Shad sign-in values are not valid")
	case http.StatusUnauthorized:
		s.logger.Warn("Publication Shad SSO user fetch refused the merchant token twice")
		return u, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad refused the server token")
	default:
		s.logger.Warn("Publication Shad SSO user fetch answered %d for %s", res.status, maskHash(userHash))
		return u, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad is not answering; try again")
	}
	var out struct {
		Data shadUser `json:"data"`
	}
	if err := json.Unmarshal(res.body, &out); err != nil || strings.TrimSpace(out.Data.UUID) == "" || strings.TrimSpace(out.Data.UserHash) == "" {
		s.logger.Warn("Publication Shad SSO user fetch answered without uuid/userHash")
		return u, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad answered without the user")
	}
	u = out.Data
	u.UUID = strings.TrimSpace(u.UUID)
	u.UserHash = strings.TrimSpace(u.UserHash)
	u.Role = strings.ToLower(strings.TrimSpace(u.Role))
	u.FirstName = truncate(strings.TrimSpace(u.FirstName), shadNameMax)
	u.LastName = truncate(strings.TrimSpace(u.LastName), shadNameMax)
	u.ShadIdentifier = truncate(strings.TrimSpace(u.ShadIdentifier), 128)
	return u, nil
}

func newShadLoginKey() (string, error) {
	raw := make([]byte, 20)
	if _, err := rand.Read(raw); err != nil {
		return "", err
	}
	return loginpolicy.ShadKeyPrefix + hex.EncodeToString(raw), nil
}

func shadDisplayName(u shadUser) string {
	return truncate(strings.TrimSpace(strings.Join(strings.Fields(u.FirstName+" "+u.LastName), " ")), shadNameMax)
}

type shadLogin struct {
	UserID   string
	LoginKey string
	Created  bool
	Linked   bool
}

func shadAccountKey(mode string, u shadUser) string {
	if mode == shadIdentityHash {
		return "hash:" + u.UserHash
	}
	return "uuid:" + u.UUID
}

func (s *service) shadAccount(ctx context.Context, tx *sql.Tx, st shadSettings, u shadUser, linkID, caller string, link bool) (shadLogin, error) {
	var out shadLogin
	key := shadAccountKey(st.Identity, u)
	fallback := `uuid=$1`
	fallbackArg := u.UUID
	if st.Identity == shadIdentityHash {
		fallback, fallbackArg = `user_hash=$1`, u.UserHash
	}
	err := tx.QueryRowContext(ctx, `SELECT user_id::text, login_key FROM publication_shad_account WHERE key=$1`, key).Scan(&out.UserID, &out.LoginKey)
	found := err == nil
	if errors.Is(err, sql.ErrNoRows) {
		err = tx.QueryRowContext(ctx, `SELECT user_id::text, login_key FROM publication_shad_account WHERE `+fallback+` ORDER BY created_at LIMIT 1`, fallbackArg).Scan(&out.UserID, &out.LoginKey)
		if err == nil {
			found = true
		} else if !errors.Is(err, sql.ErrNoRows) {
			return out, err
		}
	} else if err != nil {
		return out, err
	}
	if found {
		var disabled bool
		if err := tx.QueryRowContext(ctx, `SELECT disable_time > '1970-01-01 00:00:00+00' FROM users WHERE id=$1`, out.UserID).Scan(&disabled); err != nil {
			return out, err
		}
		if disabled {
			return out, fail(http.StatusForbidden, "ACCOUNT_DISABLED", "", "this account is disabled")
		}
		out.Linked = out.UserID == caller
	} else if link {
		var has bool
		var customID string
		if err := tx.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM publication_shad_account WHERE user_id=$1), coalesce(custom_id,'') FROM users WHERE id=$1`, caller).Scan(&has, &customID); err != nil {
			return out, err
		}
		if has {
			return out, fail(http.StatusConflict, "ACCOUNT_HAS_SHAD", "link", "this account is already joined to another Shad account")
		}
		out.UserID, out.Linked = caller, true
		if customID == "" {
			k, err := newShadLoginKey()
			if err != nil {
				return out, err
			}
			if err := s.nk.LinkCustom(ctx, caller, k); err != nil {
				return out, err
			}
			out.LoginKey = k
		}
	} else {
		k, err := newShadLoginKey()
		if err != nil {
			return out, err
		}
		uid, _, created, err := s.nk.AuthenticateCustom(ctx, k, "", true)
		if err != nil {
			return out, err
		}
		out.UserID, out.LoginKey, out.Created = uid, k, created
	}
	_, err = tx.ExecContext(ctx, `INSERT INTO publication_shad_account (key, uuid, user_hash, shad_identifier, role, first_name, last_name, link_id, user_id, login_key)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
		ON CONFLICT (key) DO UPDATE SET uuid=EXCLUDED.uuid, user_hash=EXCLUDED.user_hash, shad_identifier=EXCLUDED.shad_identifier, role=EXCLUDED.role, first_name=EXCLUDED.first_name,
		last_name=EXCLUDED.last_name, link_id=EXCLUDED.link_id, logins=publication_shad_account.logins+1, last_login_at=now()`,
		key, u.UUID, u.UserHash, u.ShadIdentifier, u.Role, u.FirstName, u.LastName, linkID, out.UserID, out.LoginKey)
	if err != nil {
		return out, err
	}
	name := shadDisplayName(u)
	if name == "" {
		return out, nil
	}
	switch {
	case out.Created || st.NameEveryLogin:
		_, err = tx.ExecContext(ctx, `UPDATE users SET display_name=$2, update_time=now() WHERE id=$1`, out.UserID, name)
	case out.Linked:
		_, err = tx.ExecContext(ctx, `UPDATE users SET display_name=$2, update_time=now() WHERE id=$1 AND coalesce(display_name,'')=''`, out.UserID, name)
	}
	return out, err
}

func cleanShadInput(userHash, linkID string) (string, string, error) {
	userHash = strings.TrimSpace(userHash)
	linkID = strings.ToLower(strings.TrimSpace(linkID))
	if userHash == "" || len(userHash) > 512 || strings.IndexFunc(userHash, func(r rune) bool { return r <= ' ' || r == 0x7f }) != -1 {
		return "", "", badRequest("SSO_BAD_REQUEST", "userHash", "userHash is missing or not valid")
	}
	if _, err := uuid.FromString(linkID); err != nil || linkID == "" {
		return "", "", badRequest("SSO_BAD_REQUEST", "ssoLinkId", "ssoLinkId must be a UUID")
	}
	return userHash, linkID, nil
}

func (s *service) rpcShadStatus(ctx context.Context, userID, payload string) (any, error) {
	st, err := loadShadSettings(ctx, s.db)
	if err != nil {
		return nil, err
	}
	var role, first, last string
	var linked bool
	err = s.db.QueryRowContext(ctx, `SELECT role, first_name, last_name FROM publication_shad_account WHERE user_id=$1 ORDER BY last_login_at DESC LIMIT 1`, userID).Scan(&role, &first, &last)
	if err == nil {
		linked = true
	} else if !errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}
	out := map[string]any{"enabled": st.IsEnabled && st.Username != "" && st.sealed != "", "linked": linked}
	if linked {
		out["profile"] = map[string]any{"firstName": first, "lastName": last, "role": role}
	}
	return out, nil
}

func (s *service) rpcShadLogin(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		UserHash  string `json:"userHash"`
		SSOLinkID string `json:"ssoLinkId"`
		Link      bool   `json:"link"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	st, err := loadShadSettings(ctx, s.db)
	if err != nil {
		return nil, err
	}
	if !st.IsEnabled {
		return nil, fail(http.StatusServiceUnavailable, "SSO_DISABLED", "", "Shad login is turned off")
	}
	userHash, linkID, err := cleanShadInput(in.UserHash, in.SSOLinkID)
	if err != nil {
		return nil, err
	}
	if !st.linkAllowed(linkID) {
		return nil, fail(http.StatusForbidden, "SSO_LINK_NOT_ALLOWED", "ssoLinkId", "this Shad link is not accepted here")
	}
	creds, err := s.shadCredsFrom(st)
	if err != nil {
		return nil, err
	}
	u, err := s.shadFetchUser(ctx, creds, linkID, userHash)
	if err != nil {
		return nil, err
	}
	if !st.roleAllowed(u.Role) {
		s.logger.Info("Publication Shad SSO refused role %q for %s", u.Role, maskHash(u.UserHash))
		return nil, fail(http.StatusForbidden, "SSO_ROLE_NOT_ALLOWED", "role", "this Shad role cannot sign in here")
	}
	var login shadLogin
	err = s.inTx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(hashtext('publication-shad:' || $1))`, u.UUID); err != nil {
			return err
		}
		var err error
		login, err = s.shadAccount(ctx, tx, st, u, linkID, userID, in.Link)
		return err
	})
	if err != nil {
		return nil, err
	}
	if err := restrict.RefuseSuspended(ctx, s.db, login.UserID, ""); err != nil {
		return nil, err
	}
	var username, display string
	if err := s.db.QueryRowContext(ctx, `SELECT username, coalesce(display_name,'') FROM users WHERE id=$1`, login.UserID).Scan(&username, &display); err != nil {
		return nil, err
	}
	token, exp, err := s.nk.AuthenticateTokenGenerate(login.UserID, username, 0, nil)
	if err != nil {
		return nil, err
	}
	if _, err := playerevents.Record(ctx, playerevents.Event{UserID: login.UserID, Key: "login", Value: 1, Metadata: map[string]any{"method": "shad", "created": login.Created, "role": u.Role}}); err != nil && !errors.Is(err, playerevents.ErrUnavailable) {
		s.logger.Warn("Publication Shad login event not recorded: %v", err)
	}
	activity.Safe(ctx, s.db, s.logger, activity.FromContext(ctx, activity.Entry{UserID: login.UserID, Kind: activity.KindSignIn, Action: "shad", Actor: "player", Data: map[string]any{"created": login.Created, "linked": login.Linked, "role": u.Role}}))
	s.logger.Info("Publication Shad SSO login %s role %s user %s (created %v, linked %v)", maskHash(u.UserHash), u.Role, login.UserID, login.Created, login.Linked)
	return map[string]any{"token": token, "expiresAt": exp, "loginKey": login.LoginKey, "userId": login.UserID, "username": username, "displayName": display,
		"created": login.Created, "linked": login.Linked, "profile": map[string]any{"firstName": u.FirstName, "lastName": u.LastName, "role": u.Role}}, nil
}

func (s *service) consoleShadTest(w http.ResponseWriter, r *http.Request) {
	var in struct {
		BaseURL        string `json:"baseUrl"`
		Username       string `json:"username"`
		Password       string `json:"password"`
		TimeoutSeconds int    `json:"timeoutSeconds"`
	}
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	st, err := loadShadSettings(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	if strings.TrimSpace(in.BaseURL) != "" {
		st.BaseURL = in.BaseURL
	}
	if st.BaseURL, err = cleanShadBaseURL(st.BaseURL); err != nil {
		s.writeError(w, err)
		return
	}
	if strings.TrimSpace(in.Username) != "" {
		st.Username = strings.TrimSpace(in.Username)
	}
	if in.TimeoutSeconds >= 2 && in.TimeoutSeconds <= 60 {
		st.TimeoutSeconds = in.TimeoutSeconds
	}
	var c shadCreds
	if in.Password != "" {
		c = shadCreds{baseURL: st.BaseURL, username: st.Username, password: in.Password, timeout: st.timeout()}
		if c.username == "" {
			s.writeError(w, badRequest("SSO_NOT_CONFIGURED", "username", "enter the merchant username"))
			return
		}
	} else if c, err = s.shadCredsFrom(st); err != nil {
		s.writeError(w, badRequest("SSO_NOT_CONFIGURED", "password", "enter the merchant username and password"))
		return
	}
	started := time.Now()
	_, exp, err := s.shadMerchantLogin(r.Context(), c)
	if err != nil {
		s.writeError(w, err)
		return
	}
	out := map[string]any{"ok": true, "ms": time.Since(started).Milliseconds(), "baseUrl": c.baseURL}
	if exp.Sub(s.now()) != shadTokenNoExp {
		out["tokenExpiresAt"] = exp.Add(shadTokenEarly).UTC()
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *service) consoleShadReport(w http.ResponseWriter, r *http.Request) {
	kind := pathVar(r, "kind")
	ok := false
	for _, k := range shadReportKinds {
		ok = ok || k == kind
	}
	if !ok {
		s.writeError(w, notFound("REPORT_NOT_FOUND"))
		return
	}
	q := url.Values{}
	for _, name := range []string{"from", "to"} {
		v := strings.TrimSpace(latinDigits(r.URL.Query().Get(name)))
		if v == "" {
			continue
		}
		d, err := time.Parse("2006-01-02", v)
		if err != nil || !shadDateRe.MatchString(v) || d.Year() < 2000 || d.Year() > 2100 {
			s.writeError(w, badRequest("INVALID_DATE", name, "use a Gregorian date like 2026-12-01"))
			return
		}
		q.Set(name, v)
	}
	if q.Get("from") != "" && q.Get("to") != "" && q.Get("from") > q.Get("to") {
		s.writeError(w, badRequest("INVALID_RANGE", "to", "the end is before the start"))
		return
	}
	if v := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("linkId"))); v != "" {
		if _, err := uuid.FromString(v); err != nil {
			s.writeError(w, badRequest("INVALID_LINK_ID", "linkId", "the link ID must be a UUID"))
			return
		}
		q.Set("link_id", v)
	}
	st, err := loadShadSettings(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	c, err := s.shadCredsFrom(st)
	if err != nil {
		s.writeError(w, err)
		return
	}
	res, err := s.shadGet(r.Context(), c, "/api/v1/merchant/reports/"+kind, q)
	if err != nil {
		if _, ok := asApp(err); !ok {
			err = s.shadProviderDown("report "+kind, err)
		}
		s.writeError(w, err)
		return
	}
	switch {
	case res.status == http.StatusOK:
	case res.status == http.StatusNotFound:
		s.writeError(w, fail(http.StatusNotFound, "SSO_LINK_NOT_FOUND", "linkId", "Shad does not know this link"))
		return
	case res.status == http.StatusBadRequest:
		s.writeError(w, badRequest("SSO_REPORT_BAD_REQUEST", "", shadProviderMessage(res.body)))
		return
	default:
		s.logger.Warn("Publication Shad SSO report %s answered %d: %s", kind, res.status, shadProviderMessage(res.body))
		s.writeError(w, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad is not answering; try again"))
		return
	}
	var body any
	if err := json.Unmarshal(res.body, &body); err != nil {
		s.writeError(w, fail(http.StatusBadGateway, "SSO_PROVIDER_ERROR", "", "Shad answered with something that is not JSON"))
		return
	}
	if m, ok := body.(map[string]any); ok {
		if d, has := m["data"]; has {
			body = d
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{"kind": kind, "from": q.Get("from"), "to": q.Get("to"), "linkId": q.Get("link_id"), "data": body})
}

func (s *service) consoleShadAccounts(w http.ResponseWriter, r *http.Request) {
	p := readPage(r)
	where := &sqlWhere{}
	if p.Q != "" {
		pat := likePattern(p.Q)
		where.add("(a.first_name || ' ' || a.last_name ILIKE ? OR u.username ILIKE ? OR a.uuid ILIKE ?)", pat, pat, pat)
	}
	if role := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("role"))); role != "" {
		where.add("a.role = ?", role)
	}
	if uid := strings.TrimSpace(r.URL.Query().Get("userId")); uid != "" {
		if _, err := uuid.FromString(uid); err != nil {
			s.writeError(w, badRequest("INVALID_FILTER", "userId", "not a UUID"))
			return
		}
		where.add("a.user_id = ?", uid)
	}
	from := ` FROM publication_shad_account a LEFT JOIN users u ON u.id = a.user_id`
	var total int64
	if err := s.db.QueryRowContext(r.Context(), `SELECT count(*)`+from+where.sql(), where.args...).Scan(&total); err != nil {
		s.writeError(w, err)
		return
	}
	n := len(where.args)
	rows, err := s.db.QueryContext(r.Context(), `SELECT jsonb_build_object('key',split_part(a.key,':',1),'uuid',a.uuid,'role',a.role,'firstName',a.first_name,'lastName',a.last_name,'linkId',a.link_id,
		'userId',a.user_id,'username',u.username,'displayName',u.display_name,'logins',a.logins,'createdAt',a.created_at,'lastLoginAt',a.last_login_at)::text`+from+where.sql()+
		` ORDER BY a.last_login_at DESC, a.key LIMIT $`+itoa(n+1)+` OFFSET $`+itoa(n+2), append(append([]any{}, where.args...), p.Limit, p.Offset)...)
	if err != nil {
		s.writeError(w, err)
		return
	}
	items, err := rawRows(rows)
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "total": total, "page": p.Page, "limit": p.Limit})
}
