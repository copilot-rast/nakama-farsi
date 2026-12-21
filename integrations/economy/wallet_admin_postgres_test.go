package main

import (
	"net/http"
	"testing"
)

func TestWalletChangeDelta(t *testing.T) {
	for _, c := range []struct {
		in      walletChange
		current int64
		want    int64
		bad     string
	}{
		{walletChange{Currency: "coin", Mode: "add", Amount: 5}, 10, 5, ""},
		{walletChange{Currency: "coin", Mode: "sub", Amount: 4}, 10, -4, ""},
		{walletChange{Currency: "coin", Mode: "set", Amount: 3}, 10, -7, ""},
		{walletChange{Currency: "coin", Mode: "sub", Amount: 11}, 10, 0, "WALLET_NEGATIVE"},
		{walletChange{Currency: "coin", Mode: "add", Amount: -1}, 10, 0, "INVALID_AMOUNT"},
		{walletChange{Currency: "", Mode: "add", Amount: 1}, 10, 0, "INVALID_CURRENCY"},
		{walletChange{Currency: "coin", Mode: "double", Amount: 1}, 10, 0, "INVALID_MODE"},
	} {
		d, err := c.in.delta(c.current)
		if c.bad != "" {
			if e, ok := err.(*appError); !ok || e.Code != c.bad {
				t.Fatalf("%+v: want %s, got %v", c.in, c.bad, err)
			}
			continue
		}
		if err != nil || d != c.want {
			t.Fatalf("%+v: delta %d %v, want %d", c.in, d, err, c.want)
		}
	}
}

func TestConsoleWalletChangeWritesLedger(t *testing.T) {
	h := newHarness(t)
	h.mustAPI(201, http.MethodPost, "/currencies", map[string]any{"key": "coin", "name": map[string]string{"fa": "سکه", "en": "Coin"}, "type": "soft"})
	user := h.user()
	h.mustAPI(200, http.MethodPost, "/users/"+user+"/wallet", map[string]any{"currency": "coin", "mode": "add", "amount": 25, "note": "جبران خطا"})
	out := h.mustAPI(200, http.MethodPost, "/users/"+user+"/wallet", map[string]any{"currency": "coin", "mode": "set", "amount": 10})
	if w := h.wallet(user); w["coin"] != 10 {
		t.Fatalf("balance after add 25 then set 10: %v %v", w, out)
	}
	if n := h.count(`SELECT count(*) FROM wallet_ledger WHERE user_id=$1 AND metadata->>'reason'='admin'`, user); n != 2 {
		t.Fatalf("each admin change writes one ledger row, got %d", n)
	}
	if n := h.count(`SELECT count(*) FROM wallet_ledger WHERE user_id=$1 AND metadata->>'note'='جبران خطا'`, user); n != 1 {
		t.Fatalf("the note is kept on the ledger row, got %d", n)
	}
	if c, res := h.api(http.MethodPost, "/users/"+user+"/wallet", map[string]any{"currency": "coin", "mode": "sub", "amount": 11}); c != 400 || res["error"] != "WALLET_NEGATIVE" {
		t.Fatalf("taking more than the balance is refused: %d %v", c, res)
	}
	if c, res := h.api(http.MethodPost, "/users/"+user+"/wallet", map[string]any{"currency": "no_such_coin", "mode": "add", "amount": 1}); c != 400 || res["error"] != "INVALID_CURRENCY" {
		t.Fatalf("an unknown currency is refused: %d %v", c, res)
	}
}
