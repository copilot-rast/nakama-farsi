package loginpolicy

import (
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/localized"
	"github.com/heroiclabs/nakama/v3/internal/settingsrow"
)

const (
	Table = "base_login_settings"

	MethodDevice     = "device"
	MethodCustom     = "custom"
	MethodEmail      = "email"
	MethodGoogle     = "google"
	MethodApple      = "apple"
	MethodFacebook   = "facebook"
	MethodSteam      = "steam"
	MethodGameCenter = "gameCenter"
	MethodPhone      = "phone"
	MethodShad       = "shad"

	CollisionLinkVerified = "link_verified"
	CollisionRefuse       = "refuse"

	PhoneKeyPrefix = "ph_"
	ShadKeyPrefix  = "sh_"
)

func MethodNames() []string {
	return []string{MethodDevice, MethodCustom, MethodEmail, MethodGoogle, MethodApple, MethodFacebook, MethodSteam, MethodGameCenter, MethodPhone}
}

func GooglePlatforms() []string { return []string{"web", "android", "ios"} }

type Methods struct {
	Device     bool `json:"device"`
	Custom     bool `json:"custom"`
	Email      bool `json:"email"`
	Google     bool `json:"google"`
	Apple      bool `json:"apple"`
	Facebook   bool `json:"facebook"`
	Steam      bool `json:"steam"`
	GameCenter bool `json:"gameCenter"`
	Phone      bool `json:"phone"`
}

func (m Methods) Allowed(method string) bool {
	switch method {
	case MethodDevice:
		return m.Device
	case MethodCustom:
		return m.Custom
	case MethodEmail:
		return m.Email
	case MethodGoogle:
		return m.Google
	case MethodApple:
		return m.Apple
	case MethodFacebook:
		return m.Facebook
	case MethodSteam:
		return m.Steam
	case MethodGameCenter:
		return m.GameCenter
	case MethodPhone:
		return m.Phone
	case MethodShad:
		return true
	}
	return false
}

func (m Methods) List() []map[string]any {
	out := make([]map[string]any, 0, len(MethodNames()))
	for _, n := range MethodNames() {
		out = append(out, map[string]any{"method": n, "enabled": m.Allowed(n)})
	}
	return out
}

type GoogleClient struct {
	Platform string `json:"platform"`
	ClientID string `json:"clientId"`
	Label    string `json:"label,omitempty"`
}

type Codes struct {
	ResetEnabled   bool `json:"resetEnabled"`
	VerifyEnabled  bool `json:"verifyEnabled"`
	Sandbox        bool `json:"sandbox"`
	CodeLength     int  `json:"codeLength"`
	TTLSeconds     int  `json:"ttlSeconds"`
	MaxAttempts    int  `json:"maxAttempts"`
	ResendSeconds  int  `json:"resendSeconds"`
	EmailHourly    int  `json:"emailHourly"`
	EmailDaily     int  `json:"emailDaily"`
	IPHourly       int  `json:"ipHourly"`
	LogoutOnReset  bool `json:"logoutOnReset"`
	VerifyOnReset  bool `json:"verifyOnReset"`
	VerifyOnSignup bool `json:"verifyOnSignup"`
}

type Templates struct {
	ResetSubject  localized.Text `json:"resetSubject"`
	ResetBody     localized.Text `json:"resetBody"`
	VerifySubject localized.Text `json:"verifySubject"`
	VerifyBody    localized.Text `json:"verifyBody"`
}

type Settings struct {
	Methods         Methods        `json:"methods"`
	GoogleClients   []GoogleClient `json:"googleClients"`
	EmailCollision  string         `json:"emailCollision"`
	UnverifiedLogin bool           `json:"unverifiedLogin"`
	Codes           Codes          `json:"codes"`
	Templates       Templates      `json:"templates"`
}

func Defaults() Settings {
	return Settings{
		Methods:         Methods{Device: true, Custom: true, Email: true, Google: true, Apple: true, Facebook: true, Steam: true, GameCenter: true, Phone: true},
		GoogleClients:   []GoogleClient{},
		EmailCollision:  CollisionLinkVerified,
		UnverifiedLogin: true,
		Codes: Codes{ResetEnabled: true, VerifyEnabled: true, CodeLength: 6, TTLSeconds: 900, MaxAttempts: 5, ResendSeconds: 60,
			EmailHourly: 5, EmailDaily: 10, IPHourly: 30, LogoutOnReset: true, VerifyOnReset: true, VerifyOnSignup: true},
		Templates: DefaultTemplates(),
	}
}

func DefaultTemplates() Templates {
	return Templates{
		ResetSubject: localized.Text{"fa": "کد تغییر رمز {app}", "en": "Your {app} password reset code"},
		ResetBody: localized.Text{
			"fa": "سلام،\n\nکد تغییر رمز شما: {code}\nاین کد تا {minutes} دقیقه معتبر است.\n\nاگر شما درخواست نداده‌اید، این ایمیل را نادیده بگیرید. رمز شما عوض نمی‌شود.",
			"en": "Hello,\n\nYour password reset code is: {code}\nIt is valid for {minutes} minutes.\n\nIf you did not ask for this, ignore this email. Your password stays the same.",
		},
		VerifySubject: localized.Text{"fa": "کد تأیید ایمیل {app}", "en": "Confirm your email for {app}"},
		VerifyBody: localized.Text{
			"fa": "سلام،\n\nکد تأیید ایمیل شما: {code}\nاین کد تا {minutes} دقیقه معتبر است.",
			"en": "Hello,\n\nYour email confirmation code is: {code}\nIt is valid for {minutes} minutes.",
		},
	}
}

func NewStore() *settingsrow.Store[Settings] {
	return settingsrow.New(Table, Defaults)
}

func (s Settings) GoogleClientIDs() []string {
	out := make([]string, 0, len(s.GoogleClients))
	for _, c := range s.GoogleClients {
		if id := strings.TrimSpace(c.ClientID); id != "" {
			out = append(out, id)
		}
	}
	return out
}

func (s Settings) GoogleReady() bool {
	return s.Methods.Google && len(s.GoogleClientIDs()) > 0
}

func (s Settings) GoogleClientFor(platform string) string {
	for _, c := range s.GoogleClients {
		if c.Platform == platform && strings.TrimSpace(c.ClientID) != "" {
			return strings.TrimSpace(c.ClientID)
		}
	}
	return ""
}

func CustomMethod(customID string) string {
	if strings.HasPrefix(customID, PhoneKeyPrefix) {
		return MethodPhone
	}
	if strings.HasPrefix(customID, ShadKeyPrefix) {
		return MethodShad
	}
	return MethodCustom
}
