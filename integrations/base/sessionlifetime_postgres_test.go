package main

import (
	"net/http"
	"testing"

	"github.com/heroiclabs/nakama/v3/internal/sessionlife"
)

func TestSessionLifetimeSettings(t *testing.T) {
	h := newHarness(t)
	clean := func() {
		_, _ = h.s.db.Exec(`DELETE FROM base_session_lifetime`)
		sessionlife.Apply(sessionlife.Values{})
	}
	clean()
	t.Cleanup(clean)
	sessionlife.SetConfig(7200, 31536000)

	got := h.mustAPI(http.StatusOK, http.MethodGet, "/session-lifetime", nil)
	eff := got["effective"].(map[string]any)
	if eff["accessSec"].(float64) != 7200 || eff["refreshSec"].(float64) != 31536000 || eff["accessSource"] != "config" || eff["refreshSource"] != "config" {
		t.Fatalf("fresh install follows the server config, got %v", eff)
	}

	h.expectError(400, "ACCESS_OUT_OF_RANGE", http.MethodPut, "/session-lifetime", map[string]any{"accessSec": 59})
	h.expectError(400, "ACCESS_OUT_OF_RANGE", http.MethodPut, "/session-lifetime", map[string]any{"accessSec": 30*86400 + 1})
	h.expectError(400, "REFRESH_OUT_OF_RANGE", http.MethodPut, "/session-lifetime", map[string]any{"refreshSec": 3599})
	h.expectError(400, "REFRESH_OUT_OF_RANGE", http.MethodPut, "/session-lifetime", map[string]any{"refreshSec": 730*86400 + 1})
	h.expectError(400, "REFRESH_BELOW_ACCESS", http.MethodPut, "/session-lifetime", map[string]any{"accessSec": 86400, "refreshSec": 3600})
	h.expectError(400, "REFRESH_BELOW_ACCESS", http.MethodPut, "/session-lifetime", map[string]any{"refreshSec": 3600})
	if sessionlife.Current() != (sessionlife.Values{}) {
		t.Fatalf("rejected values must not apply, got %+v", sessionlife.Current())
	}

	saved := h.mustAPI(http.StatusOK, http.MethodPut, "/session-lifetime", map[string]any{"refreshSec": 90 * 86400})
	eff = saved["effective"].(map[string]any)
	if eff["refreshSec"].(float64) != 90*86400 || eff["refreshSource"] != "console" || eff["accessSec"].(float64) != 7200 || eff["accessSource"] != "config" {
		t.Fatalf("refresh from the console, access from config, got %v", eff)
	}
	if sessionlife.Refresh() != 90*86400 || sessionlife.Access() != 7200 {
		t.Fatalf("save applies at once without a restart, got %d %d", sessionlife.Access(), sessionlife.Refresh())
	}

	sessionlife.Apply(sessionlife.Values{})
	if err := sessionlife.Reload(h.ctx, h.s.db); err != nil {
		t.Fatal(err)
	}
	if sessionlife.Refresh() != 90*86400 {
		t.Fatalf("reload picks up the saved value like another node would, got %d", sessionlife.Refresh())
	}

	reset := h.mustAPI(http.StatusOK, http.MethodDelete, "/session-lifetime", nil)
	eff = reset["effective"].(map[string]any)
	if eff["refreshSec"].(float64) != 31536000 || eff["refreshSource"] != "config" || reset["updatedBy"] == nil {
		t.Fatalf("reset goes back to the server config, got %v", reset)
	}
	if sessionlife.Refresh() != 31536000 {
		t.Fatalf("reset applies at once, got %d", sessionlife.Refresh())
	}
}
