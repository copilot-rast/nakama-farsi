package googleid_test

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"errors"
	"testing"
	"time"

	"github.com/heroiclabs/nakama/v3/internal/googleid"
	"github.com/heroiclabs/nakama/v3/internal/googleid/googleidtest"
)

func TestCertsURLOnlyLoopback(t *testing.T) {
	for raw, want := range map[string]string{
		"":                                googleid.DefaultCertsURL,
		"http://127.0.0.1:9000/certs":     "http://127.0.0.1:9000/certs",
		"http://localhost:9000/certs":     "http://localhost:9000/certs",
		"http://[::1]:9000/certs":         "http://[::1]:9000/certs",
		"https://evil.example.com/certs":  googleid.DefaultCertsURL,
		"ftp://127.0.0.1/certs":           googleid.DefaultCertsURL,
		"http://10.0.0.5/certs":           googleid.DefaultCertsURL,
		"http://127.0.0.1.evil.com/certs": googleid.DefaultCertsURL,
	} {
		t.Setenv(googleid.CertsURLEnv, raw)
		if got := googleid.CertsURL(); got != want {
			t.Fatalf("%q -> %q, want %q", raw, got, want)
		}
	}
}

func TestVerify(t *testing.T) {
	iss, err := googleidtest.Start()
	if err != nil {
		t.Fatal(err)
	}
	defer iss.Close()
	v := &googleid.Verifier{URL: iss.URL()}
	ctx := context.Background()
	web := "web.apps.googleusercontent.com"
	android := "android.apps.googleusercontent.com"

	good := iss.Sign(googleidtest.Token{Sub: "s1", Aud: web, Email: "A@Gmail.com", EmailVerified: true, Name: "A"})
	c, err := v.Verify(ctx, good, []string{web})
	if err != nil || c.Sub != "s1" || c.Email != "a@gmail.com" || !c.EmailVerified || c.Name != "A" {
		t.Fatalf("good: %+v %v", c, err)
	}
	if _, err := v.Verify(ctx, good, []string{"other"}); !errors.Is(err, googleid.ErrAudience) {
		t.Fatalf("bad audience: %v", err)
	}
	if _, err := v.Verify(ctx, good, nil); !errors.Is(err, googleid.ErrAudience) {
		t.Fatalf("empty list: %v", err)
	}
	azp := iss.Sign(googleidtest.Token{Sub: "s2", Aud: web, Azp: android})
	if _, err := v.Verify(ctx, azp, []string{android}); err != nil {
		t.Fatalf("azp only: %v", err)
	}
	expired := iss.Sign(googleidtest.Token{Sub: "s3", Aud: web, TTL: -time.Minute})
	if _, err := v.Verify(ctx, expired, []string{web}); !errors.Is(err, googleid.ErrInvalid) {
		t.Fatalf("expired: %v", err)
	}
	badIss := iss.Sign(googleidtest.Token{Sub: "s4", Aud: web, Iss: "https://evil.example.com"})
	if _, err := v.Verify(ctx, badIss, []string{web}); !errors.Is(err, googleid.ErrInvalid) {
		t.Fatalf("issuer: %v", err)
	}
	other, _ := rsa.GenerateKey(rand.Reader, 2048)
	forged := googleidtest.Sign(other, googleidtest.Token{Sub: "s5", Aud: web})
	if _, err := v.Verify(ctx, forged, []string{web}); !errors.Is(err, googleid.ErrInvalid) {
		t.Fatalf("forged: %v", err)
	}
	unverified := iss.Sign(googleidtest.Token{Sub: "s6", Aud: web, Email: "b@gmail.com"})
	if c, err := v.Verify(ctx, unverified, []string{web}); err != nil || c.EmailVerified {
		t.Fatalf("unverified: %+v %v", c, err)
	}
	if _, err := v.Verify(ctx, "not-a-token", []string{web}); !errors.Is(err, googleid.ErrInvalid) {
		t.Fatalf("garbage: %v", err)
	}
	down := &googleid.Verifier{URL: "http://127.0.0.1:1/none"}
	if _, err := down.Verify(ctx, good, []string{web}); !errors.Is(err, googleid.ErrUnavailable) {
		t.Fatalf("down: %v", err)
	}
}
