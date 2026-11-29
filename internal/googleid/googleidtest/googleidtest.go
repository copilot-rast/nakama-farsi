package googleidtest

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/json"
	"encoding/pem"
	"math/big"
	"net/http"
	"net/http/httptest"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type Issuer struct {
	Key    *rsa.PrivateKey
	Server *httptest.Server
}

func Start() (*Issuer, error) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		return nil, err
	}
	tmpl := &x509.Certificate{
		SerialNumber: big.NewInt(time.Now().UnixNano()),
		Subject:      pkix.Name{CommonName: "fake-google"},
		NotBefore:    time.Now().Add(-time.Hour),
		NotAfter:     time.Now().Add(48 * time.Hour),
	}
	der, err := x509.CreateCertificate(rand.Reader, tmpl, tmpl, &key.PublicKey, key)
	if err != nil {
		return nil, err
	}
	certs, _ := json.Marshal(map[string]string{"k1": string(pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der}))})
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write(certs)
	}))
	return &Issuer{Key: key, Server: srv}, nil
}

func (i *Issuer) URL() string { return i.Server.URL }

func (i *Issuer) Close() { i.Server.Close() }

type Token struct {
	Sub           string
	Aud           string
	Azp           string
	Iss           string
	Email         string
	EmailVerified bool
	Name          string
	TTL           time.Duration
}

func (i *Issuer) Sign(t Token) string {
	return Sign(i.Key, t)
}

func Sign(key *rsa.PrivateKey, t Token) string {
	if t.Iss == "" {
		t.Iss = "https://accounts.google.com"
	}
	if t.TTL == 0 {
		t.TTL = time.Hour
	}
	now := time.Now()
	claims := jwt.MapClaims{"iss": t.Iss, "sub": t.Sub, "aud": t.Aud, "iat": now.Unix(), "exp": now.Add(t.TTL).Unix()}
	if t.Azp != "" {
		claims["azp"] = t.Azp
	}
	if t.Email != "" {
		claims["email"] = t.Email
		claims["email_verified"] = t.EmailVerified
	}
	if t.Name != "" {
		claims["name"] = t.Name
	}
	s, _ := jwt.NewWithClaims(jwt.SigningMethodRS256, claims).SignedString(key)
	return s
}
