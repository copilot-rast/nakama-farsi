package main

import (
	"net/http"
	"strings"
	"unicode/utf8"
)

type walletChange struct {
	Currency string `json:"currency"`
	Mode     string `json:"mode"`
	Amount   int64  `json:"amount"`
	Note     string `json:"note"`
}

func (c walletChange) delta(current int64) (int64, error) {
	if strings.TrimSpace(c.Currency) == "" {
		return 0, badRequest("INVALID_CURRENCY", "currency", "currency is required")
	}
	if c.Amount < 0 {
		return 0, badRequest("INVALID_AMOUNT", "amount", "amount must be zero or more")
	}
	if utf8.RuneCountInString(c.Note) > 500 {
		return 0, badRequest("INVALID_NOTE", "note", "note is too long")
	}
	var d int64
	switch c.Mode {
	case "add":
		d = c.Amount
	case "sub":
		d = -c.Amount
	case "set":
		d = c.Amount - current
	default:
		return 0, badRequest("INVALID_MODE", "mode", "mode must be add, sub or set")
	}
	if current+d < 0 {
		return 0, badRequest("WALLET_NEGATIVE", "amount", "the balance cannot go below zero")
	}
	return d, nil
}

func (s *service) consoleUserWalletChange(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID, err := s.consoleUser(r)
	if err != nil {
		s.writeError(w, err)
		return
	}
	var in walletChange
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	in.Currency = strings.TrimSpace(in.Currency)
	in.Note = strings.TrimSpace(in.Note)
	wallet, err := s.userWallet(ctx, userID)
	if err != nil {
		s.writeError(w, err)
		return
	}
	if _, held := wallet[in.Currency]; !held {
		var known bool
		if err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM economy_currency WHERE key=$1)`, in.Currency).Scan(&known); err != nil {
			s.writeError(w, err)
			return
		}
		if !known {
			s.writeError(w, badRequest("INVALID_CURRENCY", "currency", "unknown currency"))
			return
		}
	}
	d, err := in.delta(wallet[in.Currency])
	if err != nil {
		s.writeError(w, err)
		return
	}
	if d != 0 {
		meta := map[string]any{"module": "economy", "reason": "admin", "sourceType": "admin", "by": consoleName(r)}
		if in.Note != "" {
			meta["note"] = in.Note
		}
		if _, _, err := s.nk.WalletUpdate(ctx, userID, map[string]int64{in.Currency: d}, meta, true); err != nil {
			s.writeError(w, err)
			return
		}
	}
	after, err := s.userWallet(ctx, userID)
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"wallet": after, "delta": d})
}
