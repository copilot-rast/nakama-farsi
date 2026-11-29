package main

import (
	"context"
	"errors"
	"net/http"

	"github.com/heroiclabs/nakama/v3/internal/loginpolicy"
	"github.com/heroiclabs/nakama/v3/internal/mailer"
)

var loginRules = loginpolicy.NewStore()

type mailSender struct{ s *service }

func (s *service) mailSender() mailer.Sender { return mailSender{s: s} }

func (m mailSender) Mode(ctx context.Context) (string, error) {
	p, err := m.s.defaultProvider(ctx, m.s.db, "email")
	if err != nil {
		var app *appError
		if errors.As(err, &app) {
			return mailer.ModeNone, nil
		}
		return mailer.ModeNone, err
	}
	if p.Sandbox {
		return mailer.ModeSandbox, nil
	}
	return mailer.ModeLive, nil
}

func (m mailSender) Send(ctx context.Context, msg mailer.Message) error {
	p, err := m.s.defaultProvider(ctx, m.s.db, "email")
	if err != nil {
		return err
	}
	if p.Sandbox {
		m.s.logger.Info("Publication email sandbox to %s: %s", maskAddress(msg.To), msg.Subject)
		return nil
	}
	reply, err := m.s.deliver(ctx, p, outMessage{To: msg.To, Subject: msg.Subject, Text: msg.Text, HTML: msg.HTML, Lang: msg.Lang, IdempotencyKey: msg.IdempotencyKey})
	if err != nil {
		return err
	}
	m.s.logger.Info("Publication email sent via %s to %s: %s", p.Kind, maskAddress(msg.To), truncate(reply, 200))
	return nil
}

func (s *service) phoneLoginAllowed(ctx context.Context) error {
	st, err := loginRules.Load(ctx, s.db)
	if err != nil {
		return err
	}
	if !st.Methods.Phone {
		return fail(http.StatusForbidden, "LOGIN_METHOD_DISABLED", "", "phone login is turned off")
	}
	return nil
}
