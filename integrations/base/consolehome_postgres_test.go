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

func TestPlayersOverview(t *testing.T) {
	h := newHarness(t)
	day := func(out map[string]any, back int) map[string]any {
		days, _ := out["days"].([]any)
		if len(days) != playersOverviewDays {
			t.Fatalf("want %d days, got %d", playersOverviewDays, len(days))
		}
		return days[len(days)-1-back].(map[string]any)
	}
	num := func(m map[string]any, k string) float64 { return m[k].(float64) }
	before := h.mustAPI(http.StatusOK, http.MethodGet, "/players-overview", nil)
	bt := before["totals"].(map[string]any)

	a, b, c := h.user("fa"), h.user("fa"), h.user("en")
	for _, q := range []struct {
		user, action, platform, country string
	}{{a, "device", "android", "IR"}, {a, "device", "android", "IR"}, {b, "phone", "ios", "DE"}, {c, "created_by_admin", "", ""}} {
		if _, err := h.s.db.ExecContext(h.ctx, `INSERT INTO base_activity (user_id, kind, action, platform, country) VALUES ($1,'signin',$2,$3,$4)`, q.user, q.action, q.platform, q.country); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := h.s.db.ExecContext(h.ctx, `INSERT INTO base_restriction (id, user_id, kind, status, starts_at, ends_at) VALUES (gen_random_uuid(), $1, 'suspend', 'active', now(), now() + interval '1 day'), (gen_random_uuid(), $2, 'mute', 'active', now(), now() + interval '1 day'), (gen_random_uuid(), $2, 'mute', 'expired', now() - interval '2 days', now() - interval '1 day')`, a, b); err != nil {
		t.Fatal(err)
	}
	got := h.mustAPI(http.StatusOK, http.MethodGet, "/players-overview", nil)
	gt := got["totals"].(map[string]any)
	if d := num(gt, "players") - num(bt, "players"); d != 3 {
		t.Fatalf("three players were added, got %v", d)
	}
	if d := num(day(got, 0), "newPlayers") - num(day(before, 0), "newPlayers"); d != 3 {
		t.Fatalf("three new players today, got %v", d)
	}
	if d := num(gt, "activeToday") - num(bt, "activeToday"); d != 2 {
		t.Fatalf("two distinct players signed in today; an admin-made account is not a sign-in, got %v", d)
	}
	if num(gt, "active7") < 2 || num(gt, "active30") < num(gt, "active7") {
		t.Fatalf("wider windows hold at least as many players: %v", gt)
	}
	if d := num(gt, "suspended") - num(bt, "suspended"); d != 1 {
		t.Fatalf("one active suspension, got %v", d)
	}
	if d := num(gt, "muted") - num(bt, "muted"); d != 1 {
		t.Fatalf("one active mute; an expired one does not count, got %v", d)
	}
	share := func(list string, key string) float64 {
		for _, x := range got[list].([]any) {
			m := x.(map[string]any)
			if m["key"] == key {
				return num(m, "players")
			}
		}
		return 0
	}
	if share("platforms", "android") < 1 || share("platforms", "ios") < 1 || share("countries", "IR") < 1 {
		t.Fatalf("platform and country shares count distinct players: %v %v", got["platforms"], got["countries"])
	}
	recent := got["recent"].([]any)
	if len(recent) == 0 || len(recent) > 6 {
		t.Fatalf("recent shows up to six players, got %d", len(recent))
	}
}
