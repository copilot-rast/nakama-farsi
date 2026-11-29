package main

import (
	"context"
	"testing"

	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"github.com/heroiclabs/nakama/v3/internal/mailer"
)

func TestPhoneSwitchAndMailSenderPostgres(t *testing.T) {
	h, _ := otpHarness(t)
	st := loginpolicy.Defaults()
	st.Methods.Phone = false
	if err := loginRules.Save(h.ctx, h.s.db, st, "test"); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = h.s.db.Exec(`DELETE FROM base_login_settings`)
		loginRules.Invalidate()
	})
	guest := h.user(nil, "", "fa")
	ctx := callerCtx(guest, "10.0.9.1")
	if _, err := h.s.rpcOTPRequest(ctx, guest, `{"phone":"09191110001"}`); appCode(err) != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("request with phone off = %v", err)
	}
	if _, err := h.s.rpcOTPVerify(ctx, guest, `{"phone":"09191110001","code":"12345"}`); appCode(err) != "LOGIN_METHOD_DISABLED" {
		t.Fatalf("verify with phone off = %v", err)
	}
	st.Methods.Phone = true
	if err := loginRules.Save(h.ctx, h.s.db, st, "test"); err != nil {
		t.Fatal(err)
	}
	if _, err := h.s.rpcOTPRequest(ctx, guest, `{"phone":"09191110001"}`); err != nil {
		t.Fatalf("request with phone on = %v", err)
	}
	if _, err := h.s.db.Exec(`DELETE FROM publication_provider WHERE channel='email'`); err != nil {
		t.Fatal(err)
	}
	if m, err := h.s.mailSender().Mode(context.Background()); err != nil || m != mailer.ModeNone {
		t.Fatalf("no email provider: %q %v", m, err)
	}
}
