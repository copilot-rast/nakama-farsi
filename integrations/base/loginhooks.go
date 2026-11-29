package main

import (
	"context"
	"database/sql"
	"errors"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/heroiclabs/nakama-common/api"
	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/googleid"
	"github.com/heroiclabs/nakama/v3/internal/hookchain"
	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"golang.org/x/crypto/bcrypt"
	"google.golang.org/grpc/codes"
	"google.golang.org/protobuf/types/known/wrapperspb"
)

func loginError(code string, c codes.Code) error {
	return runtime.NewError(code, int(c))
}

func (s *service) gate(ctx context.Context, method string) error {
	if !s.loginSettings(ctx).Methods.Allowed(method) {
		return loginError("LOGIN_METHOD_DISABLED", codes.PermissionDenied)
	}
	return nil
}

func (s *service) googleVerifier() *googleid.Verifier {
	s.googleOnce.Do(func() {
		if s.google == nil {
			s.google = googleid.NewVerifier()
		}
	})
	return s.google
}

func (s *service) checkGoogle(ctx context.Context, st loginpolicy.Settings, token string) (googleid.Claims, error) {
	ids := st.GoogleClientIDs()
	if len(ids) == 0 {
		return googleid.Claims{}, loginError("GOOGLE_NOT_CONFIGURED", codes.FailedPrecondition)
	}
	c, err := s.googleVerifier().Verify(ctx, token, ids)
	switch {
	case err == nil:
		return c, nil
	case errors.Is(err, googleid.ErrAudience):
		return c, loginError("GOOGLE_AUDIENCE_MISMATCH", codes.Unauthenticated)
	case errors.Is(err, googleid.ErrUnavailable):
		s.logger.Warn("Base Google certificates not available: %v", err)
		return c, loginError("GOOGLE_UNAVAILABLE", codes.Unavailable)
	default:
		return c, loginError("GOOGLE_TOKEN_INVALID", codes.Unauthenticated)
	}
}

type emailOwner struct {
	ID       string
	GoogleID string
}

func (s *service) ownerOfEmail(ctx context.Context, email string) (emailOwner, error) {
	var o emailOwner
	var gid sql.NullString
	err := s.db.QueryRowContext(ctx, `SELECT id::text, google_id FROM users WHERE email=$1`, email).Scan(&o.ID, &gid)
	if errors.Is(err, sql.ErrNoRows) {
		return emailOwner{}, nil
	}
	o.GoogleID = gid.String
	return o, err
}

func (s *service) googleCollision(ctx context.Context, st loginpolicy.Settings, c googleid.Claims, caller string, token string) error {
	if c.Email == "" {
		return nil
	}
	var linked string
	err := s.db.QueryRowContext(ctx, `SELECT id::text FROM users WHERE google_id=$1`, c.Sub).Scan(&linked)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return s.hookFailure(err)
	}
	if linked != "" {
		return nil
	}
	owner, err := s.ownerOfEmail(ctx, c.Email)
	if err != nil {
		return s.hookFailure(err)
	}
	if owner.ID == "" || owner.ID == caller {
		return nil
	}
	if caller == "" && st.EmailCollision == loginpolicy.CollisionLinkVerified && c.EmailVerified && owner.GoogleID == "" {
		verified, err := s.emailVerified(ctx, owner.ID, c.Email)
		if err != nil {
			return s.hookFailure(err)
		}
		if verified {
			if err := s.nk.LinkGoogle(ctx, owner.ID, token, false); err != nil {
				s.logger.Warn("Base Google link to verified email owner failed: %v", err)
				return loginError("EMAIL_IN_USE", codes.AlreadyExists)
			}
			s.logger.Info("Base linked Google %s to the account with the same verified email %s", c.Sub, owner.ID)
			return nil
		}
	}
	return loginError("EMAIL_IN_USE", codes.AlreadyExists)
}

func (s *service) beforeAuthGoogle(ctx context.Context, in *api.AuthenticateGoogleRequest) (*api.AuthenticateGoogleRequest, error) {
	st := s.loginSettings(ctx)
	if !st.Methods.Google {
		return nil, loginError("LOGIN_METHOD_DISABLED", codes.PermissionDenied)
	}
	token := in.GetAccount().GetToken()
	if token == "" || !googleid.LooksLikeJWT(token) {
		return in, nil
	}
	c, err := s.checkGoogle(ctx, st, token)
	if err != nil {
		return nil, err
	}
	if !c.EmailVerified {
		in.ImportEmail = wrapperspb.Bool(false)
	}
	if err := s.googleCollision(ctx, st, c, "", token); err != nil {
		return nil, err
	}
	return in, nil
}

func (s *service) beforeLinkGoogle(ctx context.Context, in *api.LinkGoogleRequest) (*api.LinkGoogleRequest, error) {
	st := s.loginSettings(ctx)
	if !st.Methods.Google {
		return nil, loginError("LOGIN_METHOD_DISABLED", codes.PermissionDenied)
	}
	token := in.GetAccount().GetToken()
	if token == "" || !googleid.LooksLikeJWT(token) {
		return in, nil
	}
	c, err := s.checkGoogle(ctx, st, token)
	if err != nil {
		return nil, err
	}
	if !c.EmailVerified {
		in.ImportEmail = wrapperspb.Bool(false)
	}
	caller, _ := ctx.Value(runtime.RUNTIME_CTX_USER_ID).(string)
	if err := s.googleCollision(ctx, st, c, caller, token); err != nil {
		return nil, err
	}
	return in, nil
}

func unverifiedGoogleClaims(token string) (googleid.Claims, bool) {
	if !googleid.LooksLikeJWT(token) {
		return googleid.Claims{}, false
	}
	claims := jwt.MapClaims{}
	if _, _, err := jwt.NewParser().ParseUnverified(token, claims); err != nil {
		return googleid.Claims{}, false
	}
	var c googleid.Claims
	c.Sub, _ = claims["sub"].(string)
	email, _ := claims["email"].(string)
	c.Email = strings.ToLower(strings.TrimSpace(email))
	switch ev := claims["email_verified"].(type) {
	case bool:
		c.EmailVerified = ev
	case string:
		c.EmailVerified = strings.EqualFold(ev, "true")
	}
	return c, c.Sub != ""
}

func (s *service) markGoogleEmail(ctx context.Context, userID, token string) {
	c, ok := unverifiedGoogleClaims(token)
	if !ok || !c.EmailVerified || c.Email == "" {
		return
	}
	q := `SELECT id::text FROM users WHERE google_id=$1 AND email=$2`
	args := []any{c.Sub, c.Email}
	if userID != "" {
		q = `SELECT id::text FROM users WHERE id=$1 AND google_id=$2 AND email=$3`
		args = []any{userID, c.Sub, c.Email}
	}
	var id string
	if err := s.db.QueryRowContext(ctx, q, args...).Scan(&id); err != nil {
		return
	}
	if err := s.markEmailVerified(ctx, s.db, id, c.Email); err != nil {
		s.logger.Warn("Base Google email not marked verified: %v", err)
	}
}

func (s *service) beforeAuthEmailVerified(ctx context.Context, in *api.AuthenticateEmailRequest) (*api.AuthenticateEmailRequest, error) {
	st := s.loginSettings(ctx)
	if st.UnverifiedLogin {
		return in, nil
	}
	email := strings.ToLower(strings.TrimSpace(in.GetAccount().GetEmail()))
	q, arg := `SELECT id::text, coalesce(email,''), password FROM users WHERE email=$1`, email
	if email == "" {
		q, arg = `SELECT id::text, coalesce(email,''), password FROM users WHERE username=$1`, in.GetUsername()
	}
	if strings.TrimSpace(arg) == "" {
		return in, nil
	}
	var id, current string
	var hash []byte
	err := s.db.QueryRowContext(ctx, q, arg).Scan(&id, &current, &hash)
	if errors.Is(err, sql.ErrNoRows) || len(hash) == 0 || current == "" {
		return in, nil
	}
	if err != nil {
		return nil, s.hookFailure(err)
	}
	if bcrypt.CompareHashAndPassword(hash, []byte(in.GetAccount().GetPassword())) != nil {
		return in, nil
	}
	ok, err := s.emailVerified(ctx, id, current)
	if err != nil {
		return nil, s.hookFailure(err)
	}
	if !ok {
		return nil, loginError("EMAIL_NOT_VERIFIED", codes.PermissionDenied)
	}
	return in, nil
}

func (s *service) afterAuthEmail(ctx context.Context, out *api.Session, in *api.AuthenticateEmailRequest) {
	if out == nil || !out.Created {
		return
	}
	st := s.loginSettings(ctx)
	if !st.Codes.VerifyEnabled || !st.Codes.VerifyOnSignup {
		return
	}
	email := strings.ToLower(strings.TrimSpace(in.GetAccount().GetEmail()))
	id := s.userBy(ctx, `SELECT id::text FROM users WHERE email=$1`, email)
	if id == "" {
		return
	}
	if _, err := s.emailCodeRequest(ctx, codeRequest{Kind: codeVerify, Email: email, UserID: id, IP: clientIPFrom(ctx), Lang: ctxLang(ctx), Auto: true}); err != nil {
		s.logger.Info("Base signup verification email not sent: %v", err)
	}
}

func gateFor[T any](s *service, method string) func(context.Context, runtime.Logger, *sql.DB, runtime.NakamaModule, T) (T, error) {
	return func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in T) (T, error) {
		var zero T
		if err := s.gate(ctx, method); err != nil {
			return zero, err
		}
		return in, nil
	}
}

func (s *service) registerLoginGates(initializer runtime.Initializer) error {
	checks := []func() error{
		func() error {
			return initializer.RegisterBeforeAuthenticateDevice(hookchain.Before("AuthenticateDevice", gateFor[*api.AuthenticateDeviceRequest](s, loginpolicy.MethodDevice)))
		},
		func() error {
			return initializer.RegisterBeforeLinkDevice(hookchain.Before("LinkDevice", gateFor[*api.AccountDevice](s, loginpolicy.MethodDevice)))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateCustom(hookchain.Before("AuthenticateCustom", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.AuthenticateCustomRequest) (*api.AuthenticateCustomRequest, error) {
				if err := s.gate(ctx, loginpolicy.CustomMethod(in.GetAccount().GetId())); err != nil {
					return nil, err
				}
				return in, nil
			}))
		},
		func() error {
			return initializer.RegisterBeforeLinkCustom(hookchain.Before("LinkCustom", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.AccountCustom) (*api.AccountCustom, error) {
				if err := s.gate(ctx, loginpolicy.CustomMethod(in.GetId())); err != nil {
					return nil, err
				}
				return in, nil
			}))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateEmail(hookchain.Before("AuthenticateEmail", gateFor[*api.AuthenticateEmailRequest](s, loginpolicy.MethodEmail)))
		},
		func() error {
			return initializer.RegisterBeforeLinkEmail(hookchain.Before("LinkEmail", gateFor[*api.AccountEmail](s, loginpolicy.MethodEmail)))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateGoogle(hookchain.Before("AuthenticateGoogle", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.AuthenticateGoogleRequest) (*api.AuthenticateGoogleRequest, error) {
				return s.beforeAuthGoogle(ctx, in)
			}))
		},
		func() error {
			return initializer.RegisterBeforeLinkGoogle(hookchain.Before("LinkGoogle", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.LinkGoogleRequest) (*api.LinkGoogleRequest, error) {
				return s.beforeLinkGoogle(ctx, in)
			}))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateApple(hookchain.Before("AuthenticateApple", gateFor[*api.AuthenticateAppleRequest](s, loginpolicy.MethodApple)))
		},
		func() error {
			return initializer.RegisterBeforeLinkApple(hookchain.Before("LinkApple", gateFor[*api.LinkAppleRequest](s, loginpolicy.MethodApple)))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateFacebook(hookchain.Before("AuthenticateFacebook", gateFor[*api.AuthenticateFacebookRequest](s, loginpolicy.MethodFacebook)))
		},
		func() error {
			return initializer.RegisterBeforeLinkFacebook(hookchain.Before("LinkFacebook", gateFor[*api.LinkFacebookRequest](s, loginpolicy.MethodFacebook)))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateFacebookInstantGame(hookchain.Before("AuthenticateFacebookInstantGame", gateFor[*api.AuthenticateFacebookInstantGameRequest](s, loginpolicy.MethodFacebook)))
		},
		func() error {
			return initializer.RegisterBeforeLinkFacebookInstantGame(hookchain.Before("LinkFacebookInstantGame", gateFor[*api.AccountFacebookInstantGame](s, loginpolicy.MethodFacebook)))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateSteam(hookchain.Before("AuthenticateSteam", gateFor[*api.AuthenticateSteamRequest](s, loginpolicy.MethodSteam)))
		},
		func() error {
			return initializer.RegisterBeforeLinkSteam(hookchain.Before("LinkSteam", gateFor[*api.LinkSteamRequest](s, loginpolicy.MethodSteam)))
		},
		func() error {
			return initializer.RegisterBeforeAuthenticateGameCenter(hookchain.Before("AuthenticateGameCenter", gateFor[*api.AuthenticateGameCenterRequest](s, loginpolicy.MethodGameCenter)))
		},
		func() error {
			return initializer.RegisterBeforeLinkGameCenter(hookchain.Before("LinkGameCenter", gateFor[*api.AccountGameCenter](s, loginpolicy.MethodGameCenter)))
		},
	}
	for _, register := range checks {
		if err := register(); err != nil {
			return err
		}
	}
	return nil
}

func (s *service) registerLoginAfterHooks(initializer runtime.Initializer) error {
	checks := []func() error{
		func() error {
			return initializer.RegisterBeforeAuthenticateEmail(hookchain.Before("AuthenticateEmail", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.AuthenticateEmailRequest) (*api.AuthenticateEmailRequest, error) {
				return s.beforeAuthEmailVerified(ctx, in)
			}))
		},
		func() error {
			return initializer.RegisterAfterAuthenticateEmail(hookchain.After("AuthenticateEmail", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, out *api.Session, in *api.AuthenticateEmailRequest) error {
				s.afterAuthEmail(ctx, out, in)
				return nil
			}))
		},
		func() error {
			return initializer.RegisterAfterAuthenticateGoogle(hookchain.After("AuthenticateGoogle", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, _ *api.Session, in *api.AuthenticateGoogleRequest) error {
				s.markGoogleEmail(ctx, "", in.GetAccount().GetToken())
				return nil
			}))
		},
		func() error {
			return initializer.RegisterAfterLinkGoogle(hookchain.AfterIn("LinkGoogle", func(ctx context.Context, _ runtime.Logger, _ *sql.DB, _ runtime.NakamaModule, in *api.LinkGoogleRequest) error {
				caller, _ := ctx.Value(runtime.RUNTIME_CTX_USER_ID).(string)
				if caller != "" {
					s.markGoogleEmail(ctx, caller, in.GetAccount().GetToken())
				}
				return nil
			}))
		},
	}
	for _, register := range checks {
		if err := register(); err != nil {
			return err
		}
	}
	return nil
}
