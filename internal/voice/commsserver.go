package voice

import (
	"context"
	"errors"
	"net/http"
	"net/url"
	"strings"
)

type CommsServer struct {
	c *comms
}

func NewCommsServer(cfg Config, client *http.Client) (*CommsServer, error) {
	base := strings.TrimRight(cfg.Get("url"), "/")
	key := cfg.Get("serverKey")
	if base == "" || key == "" {
		return nil, &ProviderError{Code: "VOICE_NOT_CONFIGURED"}
	}
	return &CommsServer{c: &comms{base: base, key: key, client: client}}, nil
}

func CommsStatus(err error) (int, string) {
	var ce *commsError
	if errors.As(err, &ce) {
		return ce.status, ce.code
	}
	return 0, ""
}

func (s *CommsServer) PutUser(ctx context.Context, id, name string) error {
	body := map[string]any{}
	if name != "" {
		body["display_name"] = name
	}
	return s.c.call(ctx, http.MethodPut, "/v1/server/users/"+url.PathEscape(id), body, nil)
}

func (s *CommsServer) PutSpace(ctx context.Context, space, name string) error {
	return s.c.call(ctx, http.MethodPut, "/v1/server/spaces/"+url.PathEscape(space), map[string]any{"name": name}, nil)
}

func (s *CommsServer) PutMember(ctx context.Context, space, user string) error {
	return s.c.call(ctx, http.MethodPut, "/v1/server/spaces/"+url.PathEscape(space)+"/members/"+url.PathEscape(user), map[string]any{"role": "member"}, nil)
}

func (s *CommsServer) RemoveMember(ctx context.Context, space, user string) error {
	err := s.c.call(ctx, http.MethodDelete, "/v1/server/spaces/"+url.PathEscape(space)+"/members/"+url.PathEscape(user), nil, nil)
	if status, _ := CommsStatus(err); status == http.StatusNotFound {
		return nil
	}
	return err
}

func (s *CommsServer) Direct(ctx context.Context, a, b string) (string, error) {
	var out struct {
		ID string `json:"id"`
	}
	if err := s.c.call(ctx, http.MethodPost, "/v1/server/conversations", map[string]any{"kind": "direct", "users": []string{a, b}}, &out); err != nil {
		return "", err
	}
	if out.ID == "" {
		return "", &ProviderError{Code: "VOICE_PROVIDER_ERROR", Detail: "conversation without id"}
	}
	return out.ID, nil
}

func (s *CommsServer) Mute(ctx context.Context, conversation, user string) error {
	return s.c.call(ctx, http.MethodPut, "/v1/server/conversations/"+url.PathEscape(conversation)+"/members/"+url.PathEscape(user)+"/mute", map[string]any{}, nil)
}

func (s *CommsServer) Unmute(ctx context.Context, conversation, user string) error {
	return s.c.call(ctx, http.MethodDelete, "/v1/server/conversations/"+url.PathEscape(conversation)+"/members/"+url.PathEscape(user)+"/mute", nil, nil)
}
