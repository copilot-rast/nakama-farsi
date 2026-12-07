package sessionuser

import (
	"context"
	"testing"
)

func TestPolicyDefaultsOn(t *testing.T) {
	SetPolicy(nil)
	if !Enabled(context.Background()) {
		t.Fatal("no policy means on")
	}
	SetPolicy(func(context.Context) bool { return false })
	defer SetPolicy(nil)
	if Enabled(context.Background()) {
		t.Fatal("policy off")
	}
	if Missing(context.Background(), nil, "x") {
		t.Fatal("no database never reports a missing user")
	}
}
