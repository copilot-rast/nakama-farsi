package main

import (
	"net/http"
	"reflect"
	"testing"
	"time"
)

func TestConsoleHomeClean(t *testing.T) {
	v, err := consoleHome{Cards: []string{"revenue", "online", "revenue"}}.clean()
	if err != nil || !reflect.DeepEqual(v.Cards, []string{"revenue", "online"}) || v.Server != "collapsed" {
		t.Fatalf("cards keep order without repeats and server defaults to collapsed, got %+v %v", v, err)
	}
	if _, err := (consoleHome{Cards: []string{"goroutines"}}).clean(); err == nil {
		t.Fatal("unknown card must be rejected")
	}
	if _, err := (consoleHome{Server: "gone"}).clean(); err == nil {
		t.Fatal("unknown server mode must be rejected")
	}
	if d := defaultConsoleHome(); !reflect.DeepEqual(d.Cards, homeCardKeys) || d.Server != "collapsed" {
		t.Fatalf("default shows every card with the server panel collapsed, got %+v", d)
	}
}

func TestHomeDaysUseConsoleZone(t *testing.T) {
	loc, err := time.LoadLocation("Asia/Tehran")
	if err != nil {
		t.Skip(err)
	}
	now := time.Date(2026, 12, 5, 21, 0, 0, 0, time.UTC)
	days, index, start := homeDays(now, loc)
	if len(days) != homeTrendDays || days[len(days)-1].Day != "2026-12-06" || index["2026-12-06"] != homeTrendDays-1 {
		t.Fatalf("21:00 UTC is already the next day in Tehran, got last=%s", days[len(days)-1].Day)
	}
	if want := time.Date(2026, 11, 23, 0, 0, 0, 0, loc); !start.Equal(want) {
		t.Fatalf("start = %v, want %v", start, want)
	}
}

func TestConsoleHomeRoundTrip(t *testing.T) {
	h := newHarness(t)
	if _, err := h.s.db.ExecContext(h.ctx, `DELETE FROM base_console_home`); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = h.s.db.Exec(`DELETE FROM base_console_home`)
		consoleHomeStore.Invalidate()
	})
	consoleHomeStore.Invalidate()
	today := func(out map[string]any) map[string]any {
		days, _ := out["days"].([]any)
		if len(days) != homeTrendDays {
			t.Fatalf("want %d days, got %v", homeTrendDays, out["days"])
		}
		return days[len(days)-1].(map[string]any)
	}
	before := today(h.mustAPI(http.StatusOK, http.MethodGet, "/console-home", nil))

	a, b := h.user("fa"), h.user("fa")
	for _, q := range []struct {
		user, action string
	}{{a, "device"}, {a, "device"}, {b, "phone"}, {b, "created_by_admin"}} {
		if _, err := h.s.db.ExecContext(h.ctx, `INSERT INTO base_activity (user_id, kind, action) VALUES ($1,'signin',$2)`, q.user, q.action); err != nil {
			t.Fatal(err)
		}
	}
	got := h.mustAPI(http.StatusOK, http.MethodGet, "/console-home", nil)
	after := today(got)
	if d := after["newPlayers"].(float64) - before["newPlayers"].(float64); d != 2 {
		t.Fatalf("two new players today, got %v", d)
	}
	if d := after["activePlayers"].(float64) - before["activePlayers"].(float64); d != 2 {
		t.Fatalf("two distinct players signed in today, got %v", d)
	}
	settings := got["settings"].(map[string]any)
	if settings["server"] != "collapsed" || len(settings["cards"].([]any)) != len(homeCardKeys) {
		t.Fatalf("fresh install shows defaults, got %v", settings)
	}

	got = h.mustAPI(http.StatusOK, http.MethodPut, "/console-home", map[string]any{"cards": []string{"online", "revenue"}, "server": "hidden", "updatedBy": "x"})
	settings = got["settings"].(map[string]any)
	if !reflect.DeepEqual(settings["cards"], []any{"online", "revenue"}) || settings["server"] != "hidden" {
		t.Fatalf("saved settings = %v", settings)
	}
	h.expectError(http.StatusBadRequest, "INVALID_CARD", http.MethodPut, "/console-home", map[string]any{"cards": []string{"parties"}})
	h.expectError(http.StatusBadRequest, "INVALID_SERVER_MODE", http.MethodPut, "/console-home", map[string]any{"server": "x"})
	h.expectError(http.StatusBadRequest, "INVALID_JSON", http.MethodPut, "/console-home", map[string]any{"cards": "online"})
}
