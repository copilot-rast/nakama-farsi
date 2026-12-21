package main

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/phoneotp"
	"github.com/heroiclabs/nakama/v3/internal/restrict"
)

func (s *service) phoneOTPProvider() *phoneotp.Provider {
	return &phoneotp.Provider{
		Normalize: func(ctx context.Context, phone, country string) (string, error) {
			out, err := s.otpPhone(ctx, phone, country)
			return out, otpHookError(err)
		},
		Request: func(ctx context.Context, r phoneotp.Request) (phoneotp.Sent, error) {
			payload, _ := json.Marshal(map[string]string{"phone": r.Phone, "country": r.Country, "lang": r.Lang})
			out, err := s.rpcOTPRequest(ctx, r.UserID, string(payload))
			if err != nil {
				return phoneotp.Sent{}, otpHookError(err)
			}
			m, _ := out.(map[string]any)
			sent := phoneotp.Sent{}
			sent.RequestID, _ = m["requestId"].(string)
			sent.Phone, _ = m["phone"].(string)
			sent.ExpiresIn, _ = m["expiresIn"].(int)
			sent.ResendAfter, _ = m["resendAfter"].(int)
			sent.CodeLength, _ = m["codeLength"].(int)
			sent.Sandbox, _ = m["sandbox"].(bool)
			return sent, nil
		},
		Verify: func(ctx context.Context, v phoneotp.Verify) (phoneotp.Login, error) {
			payload, _ := json.Marshal(map[string]any{"phone": v.Phone, "country": v.Country, "code": v.Code, "link": v.Link})
			out, err := s.rpcOTPVerify(ctx, v.UserID, string(payload))
			if err != nil {
				return phoneotp.Login{}, otpHookError(err)
			}
			m, _ := out.(map[string]any)
			l := phoneotp.Login{}
			l.Token, _ = m["token"].(string)
			l.ExpiresAt, _ = m["expiresAt"].(int64)
			l.LoginKey, _ = m["loginKey"].(string)
			l.UserID, _ = m["userId"].(string)
			l.Username, _ = m["username"].(string)
			l.Phone, _ = m["phone"].(string)
			l.Created, _ = m["created"].(bool)
			l.Linked, _ = m["linked"].(bool)
			return l, nil
		},
	}
}

func otpHookError(err error) error {
	if err == nil {
		return nil
	}
	if app, ok := asApp(err); ok {
		return &phoneotp.Error{Code: app.Code, Status: app.Status, RetryAfter: app.RetryAfter, Meta: app.Meta}
	}
	var rt *runtime.Error
	if errors.As(err, &rt) {
		var n restrict.Notice
		if json.Unmarshal([]byte(rt.Message), &n) == nil && n.Code != "" {
			return &phoneotp.Error{Code: n.Code, Status: http.StatusForbidden, Meta: map[string]any{"until": n.Until, "reason": n.Reason}}
		}
	}
	return err
}
