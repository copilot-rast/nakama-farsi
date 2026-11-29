package server

import (
	"context"
	"database/sql"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama/v3/internal/googleid"
	"github.com/heroiclabs/nakama/v3/internal/googleid/googleidtest"
	"github.com/heroiclabs/nakama/v3/social"
	"go.uber.org/zap"
)

func TestCoreGoogleSameEmailMakesSecondAccount(t *testing.T) {
	if !strings.Contains(os.Getenv("TEST_DB_URL"), "_disposable") {
		t.Skip("TEST_DB_URL must point at a *_disposable database")
	}
	iss, err := googleidtest.Start()
	if err != nil {
		t.Fatal(err)
	}
	defer iss.Close()
	t.Setenv(googleid.CertsURLEnv, iss.URL())
	db := NewDB(t)
	defer db.Close()
	ctx := context.Background()
	logger := zap.NewNop()
	tag := strings.ReplaceAll(uuid.Must(uuid.NewV4()).String()[:12], "-", "")
	email := "core" + tag + "@gmail.com"

	first, _, created, err := AuthenticateEmail(ctx, logger, db, email, "secret123", "ce"+tag, true)
	if err != nil || !created {
		t.Fatalf("email sign up: %v %v", created, err)
	}
	client := social.NewClient(logger, 5*time.Second, nil)
	token := iss.Sign(googleidtest.Token{Sub: "core-" + tag, Aud: "any-app.apps.googleusercontent.com", Email: email, EmailVerified: true})
	second, _, created, err := AuthenticateGoogle(ctx, logger, db, client, token, "cg"+tag, true, true)
	if err != nil {
		t.Fatalf("core google: %v", err)
	}
	var secondEmail sql.NullString
	if err := db.QueryRow(`SELECT email FROM users WHERE id=$1`, second).Scan(&secondEmail); err != nil {
		t.Fatal(err)
	}
	t.Logf("core today: email account %s, Google account %s, created=%v, Google account email=%q", first, second, created, secondEmail.String)
	if !created || second == first || secondEmail.String != "" {
		t.Fatalf("core behaviour changed: created=%v same=%v email=%q", created, second == first, secondEmail.String)
	}
	_, _ = db.Exec(`DELETE FROM users WHERE id IN ($1, $2)`, first, second)
}
