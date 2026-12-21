package phoneotp

import (
	"context"
	"errors"
	"sync"
)

type Request struct {
	UserID  string
	Phone   string
	Country string
	Lang    string
}

type Sent struct {
	RequestID   string
	Phone       string
	ExpiresIn   int
	ResendAfter int
	CodeLength  int
	Sandbox     bool
}

type Verify struct {
	UserID  string
	Phone   string
	Country string
	Code    string
	Link    bool
}

type Login struct {
	Token     string
	ExpiresAt int64
	LoginKey  string
	UserID    string
	Username  string
	Phone     string
	Created   bool
	Linked    bool
}

type Error struct {
	Code       string
	Status     int
	RetryAfter int
	Meta       map[string]any
}

func (e *Error) Error() string { return e.Code }

func AsError(err error) (*Error, bool) {
	var e *Error
	if errors.As(err, &e) {
		return e, true
	}
	return nil, false
}

type Provider struct {
	Normalize func(ctx context.Context, phone, country string) (string, error)
	Request   func(ctx context.Context, r Request) (Sent, error)
	Verify    func(ctx context.Context, v Verify) (Login, error)
}

var (
	ErrUnavailable = errors.New("phone login is not available: the publication plugin is not loaded")
	mu             sync.RWMutex
	current        *Provider
)

func Set(p *Provider) {
	mu.Lock()
	defer mu.Unlock()
	current = p
}

func get() (*Provider, error) {
	mu.RLock()
	defer mu.RUnlock()
	if current == nil {
		return nil, ErrUnavailable
	}
	return current, nil
}

func Available() bool {
	_, err := get()
	return err == nil
}

func Normalize(ctx context.Context, phone, country string) (string, error) {
	p, err := get()
	if err != nil {
		return "", err
	}
	return p.Normalize(ctx, phone, country)
}

func Send(ctx context.Context, r Request) (Sent, error) {
	p, err := get()
	if err != nil {
		return Sent{}, err
	}
	return p.Request(ctx, r)
}

func Check(ctx context.Context, v Verify) (Login, error) {
	p, err := get()
	if err != nil {
		return Login{}, err
	}
	return p.Verify(ctx, v)
}
