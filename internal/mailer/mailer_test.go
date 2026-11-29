package mailer

import (
	"context"
	"errors"
	"testing"
)

type fake struct{ sent []Message }

func (f *fake) Mode(context.Context) (string, error) { return ModeLive, nil }
func (f *fake) Send(_ context.Context, m Message) error {
	f.sent = append(f.sent, m)
	return nil
}

func TestSenderRegistry(t *testing.T) {
	SetSender(nil)
	ctx := context.Background()
	if m, err := Mode(ctx); err != nil || m != ModeNone {
		t.Fatalf("mode %q %v", m, err)
	}
	if err := Send(ctx, Message{}); !errors.Is(err, ErrUnavailable) {
		t.Fatalf("err %v", err)
	}
	f := &fake{}
	SetSender(f)
	defer SetSender(nil)
	if m, _ := Mode(ctx); m != ModeLive {
		t.Fatalf("mode %q", m)
	}
	if err := Send(ctx, Message{To: "a@b.c"}); err != nil || len(f.sent) != 1 {
		t.Fatalf("send %v %v", err, f.sent)
	}
}
