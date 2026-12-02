package main

import (
	"context"
	"net/http"
	"sort"
	"strings"
	"testing"
	"time"

	"github.com/heroiclabs/nakama/v3/internal/configtransfer"
)

func (h *harness) group(body map[string]any) string {
	h.t.Helper()
	base := map[string]any{"name": map[string]string{"fa": "گروه " + body["key"].(string), "en": body["key"].(string)}, "isActive": true}
	for k, v := range body {
		base[k] = v
	}
	return h.mustAPI(201, http.MethodPost, "/task-groups", base)["id"].(string)
}

func (h *harness) groupViews(user string) map[string]map[string]any {
	h.t.Helper()
	out := map[string]map[string]any{}
	for _, g := range h.mustRPC(user, "economy_tasks_list", map[string]any{"lang": "en"})["groups"].([]any) {
		gv := g.(map[string]any)
		out[gv["key"].(string)] = gv
	}
	return out
}

func handedKeys(gv map[string]any) []string {
	out := []string{}
	for _, raw := range gv["tasks"].([]any) {
		out = append(out, raw.(map[string]any)["key"].(string))
	}
	sort.Strings(out)
	return out
}

func taskIn(gv map[string]any, list, key string) map[string]any {
	for _, raw := range gv[list].([]any) {
		if it := raw.(map[string]any); it["key"] == key {
			return it
		}
	}
	return nil
}

func (h *harness) setCalendar(cal string) {
	h.t.Helper()
	cur := h.mustAPI(200, http.MethodGet, "/event-settings", nil)
	cur["monthCalendar"] = cal
	h.mustAPI(200, http.MethodPut, "/event-settings", cur)
}

func TestTaskMonthlyRepeatAndCalendar(t *testing.T) {
	h := newTaskHarness(t)
	defer h.s.db.ExecContext(h.ctx, `UPDATE economy_event_settings SET month_calendar='gregorian'`)
	round := h.eventType("round_finished", false, nil)
	prize := h.coinPrize("coins_10", 10, true)
	h.setCalendar("gregorian")
	cur := h.mustAPI(200, http.MethodGet, "/event-settings", nil)
	if cur["monthCalendar"] != "gregorian" {
		t.Fatalf("default calendar = %v", cur["monthCalendar"])
	}
	cur["monthCalendar"] = "hijri"
	if c, out := h.api(http.MethodPut, "/event-settings", cur); c != 400 || out["error"] != "INVALID_CALENDAR" {
		t.Fatalf("bad calendar = %d %v", c, out)
	}
	h.task(map[string]any{"key": "monthly2", "eventTypeId": round, "target": 2, "repeat": "monthly", "maxCompletions": 3, "prizeId": prize, "grantMode": "auto"})
	user := h.user()
	h.at(time.Date(2026, 11, 30, 10, 0, 0, 0, time.UTC))
	h.adminEvent(user, "round_finished", 1)
	v := h.tasks(user)["monthly2"]
	if v["scope"] != "m2026-11-01" || v["value"].(float64) != 1 || v["periodEndsAt"] != "2026-11-30T20:30:00Z" {
		t.Fatalf("November in Tehran: %v", v)
	}
	h.at(time.Date(2026, 11, 30, 21, 0, 0, 0, time.UTC))
	h.adminEvent(user, "round_finished", 1)
	v = h.tasks(user)["monthly2"]
	if v["scope"] != "m2026-12-01" || v["value"].(float64) != 1 || v["state"] != "active" {
		t.Fatalf("21:00 UTC on 30 Nov is already 1 Dec in Tehran, a new month: %v", v)
	}
	h.adminEvent(user, "round_finished", 1)
	if v = h.tasks(user)["monthly2"]; v["state"] != "claimed" || h.wallet(user)["coin"] != 10 {
		t.Fatalf("two rounds in December pay: %v %v", v, h.wallet(user))
	}
	h.setCalendar("jalali")
	h.at(time.Date(2026, 12, 2, 10, 0, 0, 0, time.UTC))
	v = h.tasks(user)["monthly2"]
	if v["scope"] != "m2026-11-22" || v["periodEndsAt"] != "2026-12-21T20:30:00Z" {
		t.Fatalf("Jalali month Azar 1405 runs 22 Nov to 21 Dec: %v", v)
	}
	if v["state"] != "active" || v["value"].(float64) != 0 {
		t.Fatalf("a new calendar month starts a new scope: %v", v)
	}
	if c, out := h.api(http.MethodPost, "/tasks", map[string]any{"key": "bad", "name": map[string]string{"fa": "x"}, "eventTypeId": round, "target": 1, "repeat": "yearly"}); c != 400 || out["error"] != "INVALID_REPEAT" {
		t.Fatalf("yearly = %d %v", c, out)
	}
	list := h.mustAPI(200, http.MethodGet, "/tasks?repeat=monthly", nil)
	if list["total"].(float64) != 1 {
		t.Fatalf("repeat filter = %v", list)
	}
}

func TestTaskPeriodGroupValidation(t *testing.T) {
	h := newTaskHarness(t)
	round := h.eventType("round_finished", false, nil)
	day := h.group(map[string]any{"key": "daily", "activeCount": 2, "handout": "period", "handoutPeriod": "day"})
	got := h.mustAPI(200, http.MethodGet, "/task-groups/"+day, nil)
	if got["handout"] != "period" || got["handoutPeriod"] != "day" || got["periodUnclaimed"] != "keep" {
		t.Fatalf("period group defaults: %v", got)
	}
	if c, out := h.api(http.MethodPost, "/task-groups", map[string]any{"key": "bad", "name": map[string]string{"fa": "x"}, "handout": "period", "handoutPeriod": "year"}); c != 400 || out["error"] != "INVALID_HANDOUT_PERIOD" {
		t.Fatalf("bad period = %d %v", c, out)
	}
	if c, out := h.api(http.MethodPost, "/task-groups", map[string]any{"key": "bad", "name": map[string]string{"fa": "x"}, "handout": "period", "periodUnclaimed": "later"}); c != 400 || out["error"] != "INVALID_PERIOD_UNCLAIMED" {
		t.Fatalf("bad unclaimed = %d %v", c, out)
	}
	if c, out := h.api(http.MethodPost, "/tasks", map[string]any{"key": "w", "name": map[string]string{"fa": "x"}, "eventTypeId": round, "target": 1, "repeat": "weekly", "groupId": day}); c != 400 || out["error"] != "GROUP_TASK_PERIOD" {
		t.Fatalf("weekly task in a daily group = %d %v", c, out)
	}
	daily := h.task(map[string]any{"key": "d", "eventTypeId": round, "target": 1, "repeat": "daily", "groupId": day})
	h.task(map[string]any{"key": "o", "eventTypeId": round, "target": 1, "groupId": day})
	week := h.mustAPI(200, http.MethodGet, "/task-groups/"+day, nil)
	week["handoutPeriod"] = "week"
	delete(week, "taskIds")
	if c, out := h.api(http.MethodPut, "/task-groups/"+day, week); c != 400 || out["error"] != "GROUP_TASK_PERIOD" {
		t.Fatalf("switching the group to weeks while a member repeats daily = %d %v", c, out)
	}
	auto := h.group(map[string]any{"key": "auto"})
	if c, out := h.api(http.MethodPut, "/task-groups/"+auto, map[string]any{"key": "auto", "name": map[string]string{"fa": "x"}, "taskIds": []string{daily}}); c != 400 || out["error"] != "GROUP_TASK_REPEAT" {
		t.Fatalf("a daily task in a round-based group = %d %v", c, out)
	}
	list := h.mustAPI(200, http.MethodGet, "/task-groups?handoutPeriod=day", nil)
	if list["total"].(float64) != 1 {
		t.Fatalf("period filter = %v", list)
	}
}

func TestTaskPeriodHandoutRotation(t *testing.T) {
	h := newTaskHarness(t)
	defer h.s.db.ExecContext(h.ctx, `UPDATE economy_event_settings SET month_calendar='gregorian'`)
	h.setCalendar("gregorian")
	round := h.eventType("round_finished", false, nil)
	win := h.eventType("round_won", false, nil)
	prize := h.coinPrize("coins_10", 10, true)
	day := h.group(map[string]any{"key": "daily", "activeCount": 2, "handout": "period", "handoutPeriod": "day", "orderMode": "ordered"})
	for i, k := range []string{"d1", "d2", "d3", "d4", "d5"} {
		ev := round
		if i%2 == 1 {
			ev = win
		}
		h.task(map[string]any{"key": k, "eventTypeId": ev, "target": 2, "groupId": day, "prizeId": prize, "sort": i + 1})
	}
	weekG := h.group(map[string]any{"key": "weekly", "activeCount": 1, "handout": "period", "handoutPeriod": "week", "orderMode": "random", "periodUnclaimed": "drop"})
	for i, k := range []string{"w1", "w2", "w3", "w4"} {
		h.task(map[string]any{"key": k, "eventTypeId": round, "target": 1, "groupId": weekG, "prizeId": prize, "sort": i + 1})
	}
	monthG := h.group(map[string]any{"key": "monthly", "activeCount": 1, "handout": "period", "handoutPeriod": "month"})
	h.task(map[string]any{"key": "m1", "eventTypeId": round, "target": 3, "repeat": "monthly", "groupId": monthG, "prizeId": prize, "grantMode": "auto"})
	h.task(map[string]any{"key": "m2", "eventTypeId": round, "target": 3, "groupId": monthG, "prizeId": prize, "grantMode": "auto", "sort": 9})

	user := h.user()
	h.at(time.Date(2026, 11, 26, 8, 0, 0, 0, time.UTC))
	h.adminEvent(user, "round_finished", 1)
	g := h.groupViews(user)
	if keys := handedKeys(g["daily"]); strings.Join(keys, ",") != "d1,d2" {
		t.Fatalf("an event before the first list still hands the day's missions, in order: %v", keys)
	}
	d1 := taskIn(g["daily"], "tasks", "d1")
	if d1["value"].(float64) != 1 || d1["scope"] != "d2026-11-26" || d1["expiresAt"] != "2026-11-26T20:30:00Z" {
		t.Fatalf("the first event already counts for the handed mission: %v", d1)
	}
	if g["daily"]["period"] != "day" || g["daily"]["periodEndsAt"] != "2026-11-26T20:30:00Z" || g["daily"]["periodStartsAt"] != "2026-11-25T20:30:00Z" || g["daily"]["canRequest"] != false {
		t.Fatalf("day group shows its period: %v", g["daily"])
	}
	if g["monthly"]["periodEndsAt"] != "2026-11-30T20:30:00Z" || len(g["monthly"]["tasks"].([]any)) != 1 {
		t.Fatalf("month group: %v", g["monthly"])
	}
	weekPick := handedKeys(g["weekly"])
	if len(weekPick) != 1 || g["weekly"]["periodEndsAt"] != "2026-11-27T20:30:00Z" {
		t.Fatalf("week group hands one random mission until Saturday: %v %v", weekPick, g["weekly"]["periodEndsAt"])
	}
	if again := handedKeys(h.groupViews(user)["weekly"]); strings.Join(again, ",") != strings.Join(weekPick, ",") {
		t.Fatalf("the pick does not change inside the period: %v vs %v", again, weekPick)
	}
	if code := h.rpcCode(user, "economy_task_group_next", map[string]any{"key": "daily"}); code != "HANDOUT_AUTOMATIC" {
		t.Fatalf("period groups refuse next = %s", code)
	}
	h.adminEvent(user, "round_finished", 1)
	g = h.groupViews(user)
	if d1 = taskIn(g["daily"], "tasks", "d1"); d1["state"] != "completed" || d1["claimable"] != true || g["daily"]["done"].(float64) != 0 {
		t.Fatalf("d1 is done and waits for its claim: %v", d1)
	}
	if w := taskIn(g["weekly"], "tasks", weekPick[0]); w["state"] != "completed" {
		t.Fatalf("the weekly pick finished on a round: %v", w)
	}
	h.adminEvent(user, "round_won", 1)

	h.at(time.Date(2026, 11, 27, 8, 0, 0, 0, time.UTC))
	g = h.groupViews(user)
	if keys := handedKeys(g["daily"]); strings.Join(keys, ",") != "d3,d4" {
		t.Fatalf("the next day rotates to the next two missions: %v", keys)
	}
	if g["daily"]["cycle"].(float64) != 2 {
		t.Fatalf("cycle counts handed periods: %v", g["daily"]["cycle"])
	}
	late := taskIn(g["daily"], "unclaimed", "d1")
	if late == nil || late["late"] != true || late["claimable"] != true || late["scope"] != "d2026-11-26" {
		t.Fatalf("yesterday's finished mission stays claimable (keep): %v", g["daily"]["unclaimed"])
	}
	if taskIn(g["daily"], "unclaimed", "d2") != nil {
		t.Fatalf("an unfinished mission of yesterday expired: %v", g["daily"]["unclaimed"])
	}
	before := h.wallet(user)["coin"]
	res := h.mustRPC(user, "economy_task_claim", map[string]any{"claimId": late["claimId"]})
	if res["claimId"] != late["claimId"] || h.wallet(user)["coin"] != before+10 {
		t.Fatalf("late claim pays: %v %v", res, h.wallet(user))
	}
	if len(h.groupViews(user)["daily"]["unclaimed"].([]any)) != 0 {
		t.Fatal("a claimed late mission leaves the list")
	}
	weekOld := h.groupViews(user)["weekly"]
	if handedKeys(weekOld)[0] != weekPick[0] {
		t.Fatalf("Friday is the same week: %v", handedKeys(weekOld))
	}

	h.at(time.Date(2026, 11, 28, 8, 0, 0, 0, time.UTC))
	g = h.groupViews(user)
	if len(g["weekly"]["unclaimed"].([]any)) != 0 {
		t.Fatalf("drop: last week's unclaimed mission is not listed: %v", g["weekly"]["unclaimed"])
	}
	if code := h.rpcCode(user, "economy_task_claim", map[string]any{"key": weekPick[0]}); code != "TASK_EXPIRED" {
		t.Fatalf("drop: claiming last week's mission = %s", code)
	}
	if g["weekly"]["periodEndsAt"] != "2026-12-04T20:30:00Z" || len(g["weekly"]["tasks"].([]any)) != 1 {
		t.Fatalf("new week: %v", g["weekly"])
	}
	if keys := handedKeys(g["daily"]); strings.Join(keys, ",") != "d1,d5" {
		t.Fatalf("day three wraps around the pool: %v", keys)
	}

	h.adminEvent(user, "round_finished", 1)
	h.adminEvent(user, "round_finished", 1)
	h.at(time.Date(2026, 11, 30, 21, 0, 0, 0, time.UTC))
	coins := h.wallet(user)["coin"]
	h.adminEvent(user, "round_finished", 1)
	g = h.groupViews(user)
	m := g["monthly"]["tasks"].([]any)[0].(map[string]any)
	if m["scope"] != "m2026-12-01" || m["value"].(float64) != 1 || g["monthly"]["cycle"].(float64) != 2 {
		t.Fatalf("1 December starts a new month pick: %v cycle %v", m, g["monthly"]["cycle"])
	}
	if h.wallet(user)["coin"] < coins {
		t.Fatal("wallet went down")
	}

	other := h.user()
	h.at(time.Date(2026, 11, 26, 8, 0, 0, 0, time.UTC))
	seen := map[string]bool{}
	for d := 0; d < 6; d++ {
		h.at(time.Date(2026, 11, 28+7*d, 8, 0, 0, 0, time.UTC))
		seen[handedKeys(h.groupViews(other)["weekly"])[0]] = true
	}
	if len(seen) < 2 {
		t.Fatalf("random weekly picks change between weeks: %v", seen)
	}
}

func TestStreakDayEvent(t *testing.T) {
	h := newTaskHarness(t)
	login := h.typeIDByKey("login")
	streakDay := h.eventType("streak_day", false, nil)
	dl := h.mustAPI(201, http.MethodPost, "/streaks", map[string]any{"key": "daily_login", "name": map[string]string{"fa": "ورود روزانه"}, "eventTypeId": login, "isActive": true})
	quiet := h.mustAPI(201, http.MethodPost, "/streaks", map[string]any{"key": "quiet", "name": map[string]string{"fa": "بی‌صدا"}, "eventTypeId": login, "isActive": true, "emitEvent": false})
	if quiet["emitEvent"] != false {
		t.Fatalf("emitEvent off is kept: %v", quiet)
	}
	if dl["emitEvent"] != true {
		t.Fatalf("emitEvent defaults to on: %v", dl)
	}
	prize := h.coinPrize("coins_10", 10, true)
	h.task(map[string]any{"key": "streak3", "eventTypeId": streakDay, "metric": "high_value", "target": 3, "prizeId": prize, "grantMode": "auto"})
	h.task(map[string]any{"key": "checkin2", "eventTypeId": streakDay, "target": 2, "repeat": "weekly"})
	user := h.user()
	for i := 0; i < 3; i++ {
		h.at(time.Date(2026, 11, 22+i, 8, 0, 0, 0, time.UTC))
		h.adminEvent(user, "login", 1)
		h.adminEvent(user, "login", 1)
	}
	if n := h.count(`SELECT count(*) FROM economy_player_event e JOIN economy_event_type t ON t.id=e.type_id WHERE t.key='streak_day' AND e.user_id=$1`, user); n != 3 {
		t.Fatalf("one streak_day per advanced day from the streak that sends it = %d", n)
	}
	if n := h.count(`SELECT count(*) FROM economy_player_event e JOIN economy_event_type t ON t.id=e.type_id WHERE t.key='streak_day' AND e.user_id=$1 AND e.value=3 AND e.metadata->>'streak'='daily_login'`, user); n != 1 {
		t.Fatalf("value is the streak length and metadata names the streak = %d", n)
	}
	v := h.tasks(user)
	if v["streak3"]["state"] != "claimed" || h.wallet(user)["coin"] != 10 {
		t.Fatalf("reach a 3 day streak: %v %v", v["streak3"], h.wallet(user))
	}
	if v["checkin2"]["state"] != "claimed" {
		t.Fatalf("check in twice this week: %v", v["checkin2"])
	}
	out := h.mustAPI(200, http.MethodPost, "/users/"+user+"/events", map[string]any{"key": "streak_day", "value": 9})
	if out["key"] != "streak_day" {
		t.Fatalf("streak_day recorded by hand: %v", out)
	}
	if n := h.count(`SELECT count(*) FROM economy_player_event e JOIN economy_event_type t ON t.id=e.type_id WHERE t.key='streak_day' AND e.user_id=$1`, user); n != 4 {
		t.Fatalf("a streak on streak_day would not loop; count = %d", n)
	}
}

func TestTaskPeriodConfigTransfer(t *testing.T) {
	h := newTaskHarness(t)
	defer h.s.db.ExecContext(h.ctx, `UPDATE economy_event_settings SET month_calendar='gregorian'`)
	ctRegister(t, h.s)
	h.setCalendar("jalali")
	round := h.eventType("round_finished", false, nil)
	g := h.group(map[string]any{"key": "ct_period", "activeCount": 3, "handout": "period", "handoutPeriod": "week", "periodUnclaimed": "drop"})
	h.task(map[string]any{"key": "ct_monthly", "eventTypeId": round, "target": 1, "repeat": "monthly"})
	h.task(map[string]any{"key": "ct_member", "eventTypeId": round, "target": 1, "repeat": "weekly", "groupId": g})
	f, _ := ctExportJSON(t, h.s.db, "test")
	row := ctRow(f, "tasks", "economy_task_group", "ct_period")
	if row == nil || row.Values["handout"] != "period" || row.Values["handout_period"] != "week" || row.Values["period_unclaimed"] != "drop" {
		t.Fatalf("group row carries the period fields: %v", row)
	}
	if row := ctRow(f, "tasks", "economy_task", "ct_monthly"); row == nil || row.Values["repeat"] != "monthly" {
		t.Fatalf("monthly task row: %v", row)
	}
	if row := ctRow(f, "event_types", "economy_event_settings", "1"); row == nil || row.Values["month_calendar"] != "jalali" {
		t.Fatalf("event settings carry the month calendar: %v", row)
	}
	res, err := configtransfer.Apply(context.Background(), h.s.db, f, configtransfer.Options{Areas: []string{"tasks", "event_types"}, By: "test"})
	if err != nil {
		t.Fatal(err)
	}
	checked := 0
	for _, a := range res.Areas {
		for _, r := range a.Rows {
			if !a.Selected {
				continue
			}
			checked++
			if r.Status != configtransfer.StatusSame {
				t.Fatalf("re-applying the same export changes nothing: %+v", r)
			}
		}
	}
	if checked < 5 {
		t.Fatalf("checked %d rows", checked)
	}
}
