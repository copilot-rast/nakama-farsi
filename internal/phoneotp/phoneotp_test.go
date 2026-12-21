package phoneotp

import (
	"context"
	"errors"
	"testing"
)

func TestProviderRegistry(t *testing.T) {
	Set(nil)
	if Available() {
		t.Fatal("no provider yet")
	}
	if _, err := Send(context.Background(), Request{}); !errors.Is(err, ErrUnavailable) {
		t.Fatalf("err %v", err)
	}
	Set(&Provider{
		Normalize: func(_ context.Context, phone, _ string) (string, error) { return "+" + phone, nil },
		Request: func(_ context.Context, r Request) (Sent, error) {
			return Sent{}, &Error{Code: "OTP_TOO_SOON", Status: 429, RetryAfter: 30}
		},
		Verify: func(_ context.Context, v Verify) (Login, error) { return Login{UserID: v.UserID}, nil },
	})
	defer Set(nil)
	if p, _ := Normalize(context.Background(), "98", ""); p != "+98" {
		t.Fatal(p)
	}
	_, err := Send(context.Background(), Request{})
	e, ok := AsError(err)
	if !ok || e.Code != "OTP_TOO_SOON" || e.RetryAfter != 30 {
		t.Fatalf("%v", err)
	}
	if l, _ := Check(context.Background(), Verify{UserID: "u"}); l.UserID != "u" {
		t.Fatal("verify")
	}
}
