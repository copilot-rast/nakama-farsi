package googleid

import (
	"context"
	"crypto/rsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

const (
	DefaultCertsURL = "https://www.googleapis.com/oauth2/v1/certs"
	CertsURLEnv     = "NAKAMA_GOOGLE_CERTS_URL"
)

var (
	ErrInvalid     = errors.New("google id token invalid")
	ErrAudience    = errors.New("google id token audience not allowed")
	ErrUnavailable = errors.New("google certificates unavailable")
)

type Claims struct {
	Sub           string
	Aud           string
	Azp           string
	Iss           string
	Email         string
	EmailVerified bool
	Name          string
	Expires       time.Time
}

func LooksLikeJWT(token string) bool {
	return strings.Count(token, ".") == 2
}

func CertsURL() string {
	return resolveCertsURL(os.Getenv(CertsURLEnv))
}

func resolveCertsURL(raw string) string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return DefaultCertsURL
	}
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") {
		return DefaultCertsURL
	}
	host := u.Hostname()
	if host == "localhost" {
		return raw
	}
	if ip := net.ParseIP(host); ip != nil && ip.IsLoopback() {
		return raw
	}
	return DefaultCertsURL
}

type Verifier struct {
	URL    string
	Client *http.Client
	Now    func() time.Time

	mu        sync.Mutex
	keys      []*rsa.PublicKey
	refreshAt time.Time
}

func NewVerifier() *Verifier {
	return &Verifier{URL: CertsURL(), Client: &http.Client{Timeout: 5 * time.Second}, Now: time.Now}
}

func (v *Verifier) now() time.Time {
	if v.Now != nil {
		return v.Now()
	}
	return time.Now()
}

func (v *Verifier) certs(ctx context.Context) ([]*rsa.PublicKey, error) {
	v.mu.Lock()
	defer v.mu.Unlock()
	if len(v.keys) > 0 && v.now().Before(v.refreshAt) {
		return v.keys, nil
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, v.URL, nil)
	if err != nil {
		return nil, ErrUnavailable
	}
	client := v.Client
	if client == nil {
		client = &http.Client{Timeout: 5 * time.Second}
	}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("%w: status %d", ErrUnavailable, resp.StatusCode)
	}
	raw, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	var certs map[string]string
	if err := json.Unmarshal(raw, &certs); err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	now := v.now()
	keys := make([]*rsa.PublicKey, 0, len(certs))
	var refresh time.Time
	for _, data := range certs {
		block, _ := pem.Decode([]byte(data))
		if block == nil {
			continue
		}
		cert, err := x509.ParseCertificate(block.Bytes)
		if err != nil || cert.NotBefore.After(now) || cert.NotAfter.Before(now) {
			continue
		}
		pub, ok := cert.PublicKey.(*rsa.PublicKey)
		if !ok {
			continue
		}
		keys = append(keys, pub)
		if at := cert.NotAfter.Add(-time.Hour); refresh.IsZero() || at.Before(refresh) {
			refresh = at
		}
	}
	if len(keys) == 0 {
		return nil, fmt.Errorf("%w: no valid certificate", ErrUnavailable)
	}
	if max := now.Add(6 * time.Hour); refresh.After(max) || refresh.Before(now) {
		refresh = max
	}
	v.keys, v.refreshAt = keys, refresh
	return keys, nil
}

func (v *Verifier) Verify(ctx context.Context, token string, allowed []string) (Claims, error) {
	keys, err := v.certs(ctx)
	if err != nil {
		return Claims{}, err
	}
	var parsed *jwt.Token
	for _, key := range keys {
		k := key
		parsed, err = jwt.Parse(token, func(*jwt.Token) (any, error) { return k, nil },
			jwt.WithExpirationRequired(), jwt.WithValidMethods([]string{"RS256"}), jwt.WithTimeFunc(v.now))
		if err == nil {
			break
		}
	}
	if err != nil || parsed == nil {
		return Claims{}, ErrInvalid
	}
	claims, ok := parsed.Claims.(jwt.MapClaims)
	if !ok {
		return Claims{}, ErrInvalid
	}
	out, err := readClaims(claims)
	if err != nil {
		return Claims{}, err
	}
	if !Allowed(out, allowed) {
		return out, ErrAudience
	}
	return out, nil
}

func readClaims(m jwt.MapClaims) (Claims, error) {
	var c Claims
	str := func(name string) (string, bool) {
		v, found := m[name]
		if !found {
			return "", true
		}
		s, ok := v.(string)
		return s, ok
	}
	var ok bool
	if c.Iss, ok = str("iss"); !ok || (c.Iss != "accounts.google.com" && c.Iss != "https://accounts.google.com") {
		return c, ErrInvalid
	}
	if c.Sub, ok = str("sub"); !ok || c.Sub == "" {
		return c, ErrInvalid
	}
	if c.Aud, ok = str("aud"); !ok || c.Aud == "" {
		return c, ErrInvalid
	}
	if c.Azp, ok = str("azp"); !ok {
		return c, ErrInvalid
	}
	c.Email, _ = str("email")
	c.Email = strings.ToLower(strings.TrimSpace(c.Email))
	c.Name, _ = str("name")
	switch ev := m["email_verified"].(type) {
	case bool:
		c.EmailVerified = ev
	case string:
		c.EmailVerified = strings.EqualFold(ev, "true")
	}
	if exp, err := m.GetExpirationTime(); err == nil && exp != nil {
		c.Expires = exp.Time
	}
	return c, nil
}

func Allowed(c Claims, allowed []string) bool {
	for _, id := range allowed {
		id = strings.TrimSpace(id)
		if id == "" {
			continue
		}
		if id == c.Aud || (c.Azp != "" && id == c.Azp) {
			return true
		}
	}
	return false
}
