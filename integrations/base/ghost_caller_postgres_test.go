package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"sort"
	"testing"

	"github.com/gofrs/uuid/v5"
	"github.com/heroiclabs/nakama-common/runtime"
	"google.golang.org/grpc/codes"
)

func ghostRPCCode(s *service, fn clientRPC, userID, payload string) (code int, msg string) {
	defer func() {
		if r := recover(); r != nil {
			code, msg = -1, fmt.Sprint(r)
		}
	}()
	ctx := context.WithValue(context.Background(), runtime.RUNTIME_CTX_USER_ID, userID)
	_, err := s.rpc(fn)(ctx, nil, nil, nil, payload)
	if err == nil {
		return 0, ""
	}
	var re *runtime.Error
	if errors.As(err, &re) {
		return re.Code, re.Message
	}
	return -2, err.Error()
}

func TestGhostCallerIsUnauthenticated(t *testing.T) {
	h := newHarness(t)
	ghost := uuid.Must(uuid.NewV4()).String()
	known := h.user("fa")
	for _, err := range []error{sql.ErrNoRows, errors.New("account not found"), errors.New("user not found")} {
		fn := func(context.Context, string, string) (any, error) { return nil, err }
		if code, _ := ghostRPCCode(h.s, fn, ghost, "{}"); code != int(codes.Unauthenticated) {
			t.Fatalf("%v for a missing caller: code %d, want 16", err, code)
		}
		if code, _ := ghostRPCCode(h.s, fn, known, "{}"); code != int(codes.Internal) {
			t.Fatalf("%v for a real caller: code %d, want 13", err, code)
		}
	}
	names := []string{}
	rpcs := h.rpcs
	for name := range rpcs {
		names = append(names, name)
	}
	sort.Strings(names)
	refused := 0
	for _, name := range names {
		code, msg := ghostRPCCode(h.s, rpcs[name], ghost, "{}")
		if code == int(codes.Internal) || code == -2 {
			t.Errorf("%s: missing caller got %d %s", name, code, msg)
		}
		if code == int(codes.Unauthenticated) {
			refused++
		}
	}
	t.Logf("%d of %d rpcs answered a missing caller with 16", refused, len(names))
}
