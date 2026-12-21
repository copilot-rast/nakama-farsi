package main

import (
	"net/http"

	"github.com/heroiclabs/nakama/v3/internal/sessionlife"
)

func (s *service) sessionLifetimeGet(w http.ResponseWriter, r *http.Request) {
	v, meta, err := sessionlife.Read(r.Context(), s.db)
	if err != nil {
		s.writeError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"settings":  v,
		"effective": sessionlife.Resolve(v),
		"config":    map[string]int64{"accessSec": sessionlife.ConfigAccess(), "refreshSec": sessionlife.ConfigRefresh()},
		"limits": map[string]int64{
			"accessMin": sessionlife.AccessMin, "accessMax": sessionlife.AccessMax,
			"refreshMin": sessionlife.RefreshMin, "refreshMax": sessionlife.RefreshMax,
		},
		"updatedBy": meta.UpdatedBy,
		"updatedAt": meta.UpdatedAt,
	})
}

func (s *service) sessionLifetimePut(w http.ResponseWriter, r *http.Request) {
	var in sessionlife.Values
	if err := readBody(r, &in); err != nil {
		s.writeError(w, err)
		return
	}
	if p := sessionlife.Validate(in); p != nil {
		s.writeError(w, badRequest(p.Code, p.Field, "session lifetime out of range"))
		return
	}
	if err := sessionlife.Save(r.Context(), s.db, in, consoleUser(r)); err != nil {
		s.writeError(w, err)
		return
	}
	s.sessionLifetimeGet(w, r)
}

func (s *service) sessionLifetimeReset(w http.ResponseWriter, r *http.Request) {
	if err := sessionlife.Save(r.Context(), s.db, sessionlife.Values{}, consoleUser(r)); err != nil {
		s.writeError(w, err)
		return
	}
	s.sessionLifetimeGet(w, r)
}
