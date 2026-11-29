package mailer

import (
	"context"
	"errors"
	"sync"
)

const (
	ModeLive    = "live"
	ModeSandbox = "sandbox"
	ModeNone    = "none"
)

type Message struct {
	To             string
	Subject        string
	Text           string
	HTML           string
	Lang           string
	IdempotencyKey string
}

type Sender interface {
	Mode(ctx context.Context) (string, error)
	Send(ctx context.Context, m Message) error
}

var (
	ErrUnavailable = errors.New("email is not available: the publication plugin is not loaded")
	mu             sync.RWMutex
	sender         Sender
)

func SetSender(s Sender) {
	mu.Lock()
	defer mu.Unlock()
	sender = s
}

func current() Sender {
	mu.RLock()
	defer mu.RUnlock()
	return sender
}

func Mode(ctx context.Context) (string, error) {
	s := current()
	if s == nil {
		return ModeNone, nil
	}
	return s.Mode(ctx)
}

func Send(ctx context.Context, m Message) error {
	s := current()
	if s == nil {
		return ErrUnavailable
	}
	return s.Send(ctx, m)
}
