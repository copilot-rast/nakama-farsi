package main

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"html"
	"math/big"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/clusterkit"
	"github.com/heroiclabs/nakama/v3/internal/localized"
	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"github.com/heroiclabs/nakama/v3/internal/mailer"
)

const (
	codeReset      = "reset"
	codeVerify     = "verify"
	emailCodeKeep  = 7 * 24 * time.Hour
	emailMaxLength = 254
)

type codeRequest struct {
	Kind    string
	Email   string
	UserID  string
	Caller  string
	IP      string
	Lang    string
	Auto    bool
	Session bool
}

func clientIPFrom(ctx context.Context) string {
	ip, _ := ctx.Value(runtime.RUNTIME_CTX_CLIENT_IP).(string)
	return strings.TrimSpace(ip)
}

func cleanEmail(raw string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(raw))
	if email == "" || len(email) > emailMaxLength {
		return "", badRequest("EMAIL_INVALID", "email", "enter an email address")
	}
	addr, err := mail.ParseAddress(email)
	if err != nil || addr.Address != email || !strings.Contains(email[strings.LastIndex(email, "@")+1:], ".") {
		return "", badRequest("EMAIL_INVALID", "email", "enter an email address")
	}
	return email, nil
}

func emailDigits(n int) (string, error) {
	var b strings.Builder
	for i := 0; i < n; i++ {
		d, err := rand.Int(rand.Reader, big.NewInt(10))
		if err != nil {
			return "", err
		}
		b.WriteByte(byte('0' + d.Int64()))
	}
	return b.String(), nil
}

func (s *service) codeKey() []byte {
	if s.config != nil && s.config.GetSession() != nil {
		if k := s.config.GetSession().GetEncryptionKey(); k != "" {
			return []byte("base-email-code|" + k)
		}
	}
	return []byte("base-email-code")
}

func (s *service) codeHash(id, email, code string) string {
	mac := hmac.New(sha256.New, s.codeKey())
	mac.Write([]byte(id + "|" + email + "|" + code))
	return hex.EncodeToString(mac.Sum(nil))
}

func (s *service) emailVerified(ctx context.Context, userID, email string) (bool, error) {
	var ok bool
	err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM base_email_verified WHERE user_id=$1 AND email=$2)`, userID, strings.ToLower(email)).Scan(&ok)
	return ok, err
}

func (s *service) markEmailVerified(ctx context.Context, q execQueryer, userID, email string) error {
	_, err := q.ExecContext(ctx, `INSERT INTO base_email_verified (user_id, email, method, verified_at) VALUES ($1,$2,'code',now())
		ON CONFLICT (user_id) DO UPDATE SET email=EXCLUDED.email, verified_at=now()`, userID, strings.ToLower(email))
	return err
}

func (s *service) codeLimit(ctx context.Context, key string, limit int, window time.Duration, code string) error {
	d, err := clusterkit.Allow(ctx, s.db, key, int64(limit), window)
	if err != nil {
		return err
	}
	if !d.Allowed {
		return fail(http.StatusTooManyRequests, code, "email", "try again in "+strconv.Itoa(int(d.RetryAfter.Seconds())+1)+" seconds")
	}
	return nil
}

func (s *service) codeSettings(ctx context.Context, kind string) (loginpolicy.Settings, error) {
	st := s.loginSettings(ctx)
	switch kind {
	case codeReset:
		if !st.Methods.Email {
			return st, fail(http.StatusForbidden, "LOGIN_METHOD_DISABLED", "", "email login is turned off")
		}
		if !st.Codes.ResetEnabled {
			return st, fail(http.StatusForbidden, "PASSWORD_RESET_DISABLED", "", "password reset is turned off")
		}
	case codeVerify:
		if !st.Codes.VerifyEnabled {
			return st, fail(http.StatusForbidden, "EMAIL_VERIFY_DISABLED", "", "email verification is turned off")
		}
	}
	return st, nil
}

func (s *service) mailSandbox(ctx context.Context, st loginpolicy.Settings) (bool, error) {
	mode, err := mailer.Mode(ctx)
	if err != nil {
		mode = mailer.ModeNone
	}
	if st.Codes.Sandbox || mode == mailer.ModeSandbox {
		return true, nil
	}
	if mode != mailer.ModeLive {
		return false, fail(http.StatusServiceUnavailable, "EMAIL_UNAVAILABLE", "", "no email service is set up")
	}
	return false, nil
}

func (s *service) codeTarget(ctx context.Context, kind, email string) (string, error) {
	var id string
	var disabled bool
	err := s.db.QueryRowContext(ctx, `SELECT id::text, disable_time > '1970-01-01 00:00:00+00' FROM users WHERE email=$1`, email).Scan(&id, &disabled)
	if errors.Is(err, sql.ErrNoRows) || disabled {
		return "", nil
	}
	if err != nil {
		return "", err
	}
	if kind == codeVerify {
		ok, err := s.emailVerified(ctx, id, email)
		if err != nil || ok {
			return "", err
		}
	}
	return id, nil
}

func (s *service) emailCodeRequest(ctx context.Context, req codeRequest) (map[string]any, error) {
	st, err := s.codeSettings(ctx, req.Kind)
	if err != nil {
		return nil, err
	}
	email, err := cleanEmail(req.Email)
	if err != nil {
		return nil, err
	}
	sandbox, err := s.mailSandbox(ctx, st)
	if err != nil {
		return nil, err
	}
	c := st.Codes
	pre := "ec:" + req.Kind + ":"
	if err := s.codeLimit(ctx, pre+"resend:"+email, 1, time.Duration(c.ResendSeconds)*time.Second, "EMAIL_TOO_SOON"); err != nil {
		return nil, err
	}
	if err := s.codeLimit(ctx, pre+"h:"+email, c.EmailHourly, time.Hour, "EMAIL_RATE_LIMITED"); err != nil {
		return nil, err
	}
	if err := s.codeLimit(ctx, pre+"d:"+email, c.EmailDaily, 24*time.Hour, "EMAIL_RATE_LIMITED"); err != nil {
		return nil, err
	}
	if req.IP != "" && !req.Auto {
		if err := s.codeLimit(ctx, "ec:ip:h:"+req.IP, c.IPHourly, time.Hour, "EMAIL_RATE_LIMITED"); err != nil {
			return nil, err
		}
	}
	if req.Caller != "" {
		if err := s.codeLimit(ctx, "ec:user:h:"+req.Caller, c.IPHourly, time.Hour, "EMAIL_RATE_LIMITED"); err != nil {
			return nil, err
		}
	}
	target := req.UserID
	if target == "" {
		if target, err = s.codeTarget(ctx, req.Kind, email); err != nil {
			return nil, err
		}
	}
	langs, lang, err := localized.ForUser(ctx, s.db, target, req.Lang)
	if err != nil {
		return nil, err
	}
	code, err := emailDigits(c.CodeLength)
	if err != nil {
		return nil, err
	}
	id := uuid.Must(uuid.NewV4()).String()
	hashed := code
	if target == "" {
		if hashed, err = emailDigits(c.CodeLength + 8); err != nil {
			return nil, err
		}
	}
	var owner any
	if target != "" {
		owner = target
	}
	err = s.inTx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `UPDATE base_email_code SET status='replaced' WHERE kind=$1 AND email=$2 AND status='pending'`, req.Kind, email); err != nil {
			return err
		}
		_, err := tx.ExecContext(ctx, `INSERT INTO base_email_code (id, kind, email, user_id, code_hash, max_attempts, sandbox, lang, client_ip, expires_at)
			VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now() + $10::INT8 * INTERVAL '1 second')`,
			id, req.Kind, email, owner, s.codeHash(id, email, hashed), c.MaxAttempts, sandbox, lang, req.IP, c.TTLSeconds)
		return err
	})
	if err != nil {
		return nil, err
	}
	if target != "" {
		msg := s.codeMessage(ctx, st, langs, lang, req.Kind, id, email, code)
		if sandbox {
			s.logger.Info("Base email code sandbox %s %s for %s (request %s, %s)", req.Kind, code, email, id, lang)
			_, _ = s.db.ExecContext(ctx, `UPDATE base_email_code SET send_status='sandbox' WHERE id=$1`, id)
		} else {
			go s.sendCode(id, msg)
		}
	}
	return map[string]any{"sent": true, "expiresIn": c.TTLSeconds, "resendAfter": c.ResendSeconds, "codeLength": c.CodeLength}, nil
}

func (s *service) sendCode(id string, msg mailer.Message) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	status, errText := "sent", ""
	if err := mailer.Send(ctx, msg); err != nil {
		status, errText = "send_failed", truncateText(err.Error(), 500)
		s.logger.Warn("Base email code %s not sent: %v", id, err)
	}
	_, _ = s.db.ExecContext(ctx, `UPDATE base_email_code SET send_status=$2, error=$3 WHERE id=$1`, id, status, errText)
}

func truncateText(v string, n int) string {
	if len([]rune(v)) <= n {
		return v
	}
	return string([]rune(v)[:n])
}

func (s *service) appTitle(ctx context.Context, langs *localized.Set, lang string) string {
	b, err := loadBrand(ctx, s.db)
	if err != nil {
		return ""
	}
	if v := langs.Resolve(b.Name, lang); v != "" {
		return v
	}
	return b.ShortName
}

func fillCode(tmpl, code, app, email string, ttl int) string {
	return strings.NewReplacer("{code}", code, "{minutes}", strconv.Itoa((ttl+59)/60), "{app}", app, "{email}", email).Replace(tmpl)
}

func (s *service) codeMessage(ctx context.Context, st loginpolicy.Settings, langs *localized.Set, lang, kind, id, email, code string) mailer.Message {
	t := st.Templates
	defs := loginpolicy.DefaultTemplates()
	subject, body := t.VerifySubject, t.VerifyBody
	defSubject, defBody := defs.VerifySubject, defs.VerifyBody
	if kind == codeReset {
		subject, body = t.ResetSubject, t.ResetBody
		defSubject, defBody = defs.ResetSubject, defs.ResetBody
	}
	pick := func(v, def localized.Text) string {
		if out := langs.Resolve(v, lang); out != "" {
			return out
		}
		return langs.Resolve(def, lang)
	}
	app := s.appTitle(ctx, langs, lang)
	ttl := st.Codes.TTLSeconds
	text := fillCode(pick(body, defBody), code, app, email, ttl)
	dir := langs.Direction(lang)
	if dir == "" {
		dir = "ltr"
	}
	htmlBody := `<div dir="` + dir + `" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.8">` +
		strings.ReplaceAll(html.EscapeString(text), "\n", "<br>") + `</div>`
	return mailer.Message{To: email, Subject: strings.TrimSpace(fillCode(pick(subject, defSubject), code, app, email, ttl)), Text: text, HTML: htmlBody, Lang: lang, IdempotencyKey: "email-code-" + id}
}

type codeVerdict struct{ err *appError }

func (v *codeVerdict) Error() string { return v.err.Error() }

func (s *service) checkEmailCode(ctx context.Context, tx *sql.Tx, kind, email, code string) (string, error) {
	var id, hash, status string
	var owner sql.NullString
	var attempts, max int
	var expired bool
	err := tx.QueryRowContext(ctx, `SELECT id::text, user_id::text, code_hash, status, attempts, max_attempts, expires_at <= now() FROM base_email_code
		WHERE kind=$1 AND email=$2 ORDER BY created_at DESC LIMIT 1 FOR UPDATE`, kind, email).Scan(&id, &owner, &hash, &status, &attempts, &max, &expired)
	if errors.Is(err, sql.ErrNoRows) {
		return "", &codeVerdict{badRequest("EMAIL_CODE_NOT_FOUND", "code", "ask for a new code")}
	}
	if err != nil {
		return "", err
	}
	switch {
	case status == "failed":
		return "", &codeVerdict{badRequest("EMAIL_CODE_TOO_MANY_ATTEMPTS", "code", "too many wrong codes; ask for a new one")}
	case status != "pending":
		return "", &codeVerdict{badRequest("EMAIL_CODE_NOT_FOUND", "code", "ask for a new code")}
	case expired:
		if _, err := tx.ExecContext(ctx, `UPDATE base_email_code SET status='expired' WHERE id=$1`, id); err != nil {
			return "", err
		}
		return "", &codeVerdict{badRequest("EMAIL_CODE_EXPIRED", "code", "the code has expired; ask for a new one")}
	}
	if !hmac.Equal([]byte(s.codeHash(id, email, code)), []byte(hash)) || !owner.Valid {
		attempts++
		next := "pending"
		if attempts >= max {
			next = "failed"
		}
		if _, err := tx.ExecContext(ctx, `UPDATE base_email_code SET attempts=$2, status=$3 WHERE id=$1`, id, attempts, next); err != nil {
			return "", err
		}
		if next == "failed" {
			return "", &codeVerdict{badRequest("EMAIL_CODE_TOO_MANY_ATTEMPTS", "code", "too many wrong codes; ask for a new one")}
		}
		return "", &codeVerdict{badRequest("EMAIL_CODE_INVALID", "code", strconv.Itoa(max-attempts)+" tries left")}
	}
	if _, err := tx.ExecContext(ctx, `UPDATE base_email_code SET status='used', attempts=attempts+1, used_at=now() WHERE id=$1`, id); err != nil {
		return "", err
	}
	return owner.String, nil
}

func cleanCode(raw string) (string, error) {
	code := strings.TrimSpace(toLatinDigits(raw))
	if code == "" || len(code) > 10 || strings.Trim(code, "0123456789") != "" {
		return "", badRequest("EMAIL_CODE_INVALID", "code", "enter the digits from the email")
	}
	return code, nil
}

func toLatinDigits(s string) string {
	var b strings.Builder
	for _, r := range s {
		switch {
		case r >= '۰' && r <= '۹':
			b.WriteRune('0' + (r - '۰'))
		case r >= '٠' && r <= '٩':
			b.WriteRune('0' + (r - '٠'))
		default:
			b.WriteRune(r)
		}
	}
	return b.String()
}

func (s *service) consumeCode(ctx context.Context, st loginpolicy.Settings, kind, email, rawCode, ip string) (string, error) {
	code, err := cleanCode(rawCode)
	if err != nil {
		return "", err
	}
	if ip != "" {
		if err := s.codeLimit(ctx, "ec:confirm:ip:"+ip, st.Codes.IPHourly*st.Codes.MaxAttempts, time.Hour, "EMAIL_RATE_LIMITED"); err != nil {
			return "", err
		}
	}
	var owner string
	var verdict *codeVerdict
	err = s.inTx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(hashtext('base-email-code:' || $1 || ':' || $2))`, kind, email); err != nil {
			return err
		}
		var err error
		owner, err = s.checkEmailCode(ctx, tx, kind, email, code)
		if errors.As(err, &verdict) {
			return nil
		}
		return err
	})
	if err != nil {
		return "", err
	}
	if verdict != nil {
		return "", verdict.err
	}
	return owner, nil
}

func (s *service) passwordResetConfirm(ctx context.Context, rawEmail, code, password, ip string) (map[string]any, error) {
	st, err := s.codeSettings(ctx, codeReset)
	if err != nil {
		return nil, err
	}
	email, err := cleanEmail(rawEmail)
	if err != nil {
		return nil, err
	}
	rules, err := loadRules(ctx, s.db)
	if err != nil {
		return nil, err
	}
	if c := rules.passwordError(password); c != "" {
		return nil, badRequest(c, "password", "the new password does not follow the rules")
	}
	userID, err := s.consumeCode(ctx, st, codeReset, email, code, ip)
	if err != nil {
		return nil, err
	}
	if err := s.nk.LinkEmail(ctx, userID, email, password); err != nil {
		s.logger.Warn("Base password reset for %s failed: %v", userID, err)
		return nil, fail(http.StatusConflict, "PASSWORD_RESET_FAILED", "", "the password could not be changed; ask for a new code")
	}
	if st.Codes.VerifyOnReset {
		if err := s.markEmailVerified(ctx, s.db, userID, email); err != nil {
			return nil, err
		}
	}
	loggedOut := false
	if st.Codes.LogoutOnReset {
		if err := s.nk.SessionLogout(userID, "", ""); err != nil {
			s.logger.Warn("Base password reset logout for %s failed: %v", userID, err)
		} else {
			loggedOut = true
		}
	}
	s.logger.Info("Base password reset done for %s", userID)
	return map[string]any{"ok": true, "loggedOut": loggedOut}, nil
}

func (s *service) emailVerifyConfirm(ctx context.Context, rawEmail, code, ip, caller string) (map[string]any, error) {
	st, err := s.codeSettings(ctx, codeVerify)
	if err != nil {
		return nil, err
	}
	email, err := cleanEmail(rawEmail)
	if err != nil {
		return nil, err
	}
	userID, err := s.consumeCode(ctx, st, codeVerify, email, code, ip)
	if err != nil {
		return nil, err
	}
	if caller != "" && caller != userID {
		return nil, badRequest("EMAIL_CODE_INVALID", "code", "this code is for another account")
	}
	var current string
	if err := s.db.QueryRowContext(ctx, `SELECT coalesce(email,'') FROM users WHERE id=$1`, userID).Scan(&current); err != nil {
		return nil, err
	}
	if current != email {
		return nil, badRequest("EMAIL_CODE_NOT_FOUND", "code", "the account email has changed; ask for a new code")
	}
	if err := s.markEmailVerified(ctx, s.db, userID, email); err != nil {
		return nil, err
	}
	return map[string]any{"verified": true, "email": email}, nil
}

func (s *service) accountEmail(ctx context.Context, userID string) (string, bool, error) {
	var email string
	if err := s.db.QueryRowContext(ctx, `SELECT coalesce(email,'') FROM users WHERE id=$1`, userID).Scan(&email); err != nil {
		return "", false, err
	}
	if email == "" {
		return "", false, nil
	}
	ok, err := s.emailVerified(ctx, userID, email)
	return email, ok, err
}

func (s *service) rpcEmailStatus(ctx context.Context, userID, _ string) (any, error) {
	email, ok, err := s.accountEmail(ctx, userID)
	if err != nil {
		return nil, err
	}
	st := s.loginSettings(ctx)
	return map[string]any{"email": email, "verified": ok, "unverifiedLogin": st.UnverifiedLogin, "verifyEnabled": st.Codes.VerifyEnabled}, nil
}

func (s *service) rpcEmailVerifySend(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		Lang string `json:"lang,omitempty"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	if _, err := s.codeSettings(ctx, codeVerify); err != nil {
		return nil, err
	}
	email, ok, err := s.accountEmail(ctx, userID)
	if err != nil {
		return nil, err
	}
	if email == "" {
		return nil, badRequest("EMAIL_NOT_SET", "email", "this account has no email")
	}
	if ok {
		return nil, conflict("EMAIL_ALREADY_VERIFIED", "this email is already confirmed")
	}
	out, err := s.emailCodeRequest(ctx, codeRequest{Kind: codeVerify, Email: email, UserID: userID, Caller: userID, IP: clientIPFrom(ctx), Lang: in.Lang, Session: true})
	if err != nil {
		return nil, err
	}
	out["email"] = email
	return out, nil
}

func (s *service) rpcEmailVerifyConfirm(ctx context.Context, userID, payload string) (any, error) {
	var in struct {
		Code string `json:"code"`
	}
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	email, ok, err := s.accountEmail(ctx, userID)
	if err != nil {
		return nil, err
	}
	if email == "" {
		return nil, badRequest("EMAIL_NOT_SET", "email", "this account has no email")
	}
	if ok {
		return map[string]any{"verified": true, "email": email}, nil
	}
	return s.emailVerifyConfirm(ctx, email, in.Code, clientIPFrom(ctx), userID)
}

type resetRequestIn struct {
	Email string `json:"email"`
	Lang  string `json:"lang,omitempty"`
}

type resetConfirmIn struct {
	Email    string `json:"email"`
	Code     string `json:"code"`
	Password string `json:"password"`
}

type verifyConfirmIn struct {
	Email string `json:"email"`
	Code  string `json:"code"`
}

func (s *service) rpcPasswordResetRequest(ctx context.Context, userID, payload string) (any, error) {
	var in resetRequestIn
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	return s.emailCodeRequest(ctx, codeRequest{Kind: codeReset, Email: in.Email, Caller: userID, IP: clientIPFrom(ctx), Lang: in.Lang})
}

func (s *service) rpcPasswordResetConfirm(ctx context.Context, _ string, payload string) (any, error) {
	var in resetConfirmIn
	if err := decodeStrict(payload, &in); err != nil {
		return nil, err
	}
	return s.passwordResetConfirm(ctx, in.Email, in.Code, in.Password, clientIPFrom(ctx))
}

func (s *service) publicResetRequest(w http.ResponseWriter, r *http.Request) {
	var in resetRequestIn
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	out, err := s.emailCodeRequest(r.Context(), codeRequest{Kind: codeReset, Email: in.Email, IP: httpClientIP(r), Lang: in.Lang})
	s.writePublic(w, out, err)
}

func (s *service) publicResetConfirm(w http.ResponseWriter, r *http.Request) {
	var in resetConfirmIn
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	out, err := s.passwordResetConfirm(r.Context(), in.Email, in.Code, in.Password, httpClientIP(r))
	s.writePublic(w, out, err)
}

func (s *service) publicVerifyRequest(w http.ResponseWriter, r *http.Request) {
	var in resetRequestIn
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	out, err := s.emailCodeRequest(r.Context(), codeRequest{Kind: codeVerify, Email: in.Email, IP: httpClientIP(r), Lang: in.Lang})
	s.writePublic(w, out, err)
}

func (s *service) publicVerifyConfirm(w http.ResponseWriter, r *http.Request) {
	var in verifyConfirmIn
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	out, err := s.emailVerifyConfirm(r.Context(), in.Email, in.Code, httpClientIP(r), "")
	s.writePublic(w, out, err)
}

func (s *service) writePublic(w http.ResponseWriter, out map[string]any, err error) {
	if err != nil {
		if _, ok := asApp(err); !ok {
			s.logger.Error("Base login request failed: %v", err)
			err = fail(http.StatusInternalServerError, "INTERNAL_ERROR", "", "internal error")
		}
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *service) registerLoginHTTP(initializer runtime.Initializer) error {
	routes := []struct {
		path   string
		fn     http.HandlerFunc
		method string
	}{
		{loginPublicPrefix + "/methods", s.publicLoginMethods, http.MethodGet},
		{loginPublicPrefix + "/password-reset/request", s.publicResetRequest, http.MethodPost},
		{loginPublicPrefix + "/password-reset/confirm", s.publicResetConfirm, http.MethodPost},
		{loginPublicPrefix + "/email-verify/request", s.publicVerifyRequest, http.MethodPost},
		{loginPublicPrefix + "/email-verify/confirm", s.publicVerifyConfirm, http.MethodPost},
	}
	for _, rt := range routes {
		if err := initializer.RegisterHttp(rt.path, s.publicLogin(rt.fn), rt.method, http.MethodOptions); err != nil {
			return err
		}
	}
	return nil
}

func (s *service) emailCodeSweepLoop(ctx context.Context) {
	ticker := time.NewTicker(30 * time.Minute)
	defer ticker.Stop()
	holder := clusterkit.Holder(ctx)
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			ok, err := clusterkit.AcquireLease(ctx, s.db, "base-email-code-sweep", holder, 29*time.Minute)
			if err != nil || !ok {
				continue
			}
			if _, err := s.db.ExecContext(ctx, `DELETE FROM base_email_code WHERE created_at < now() - $1::INT8 * INTERVAL '1 second'`, int64(emailCodeKeep.Seconds())); err != nil && ctx.Err() == nil {
				s.logger.Error("Base email code sweep failed: %v", err)
			}
		}
	}
}
