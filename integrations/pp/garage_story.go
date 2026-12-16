package main

import (
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeChapter    = "Chapters.ChapterCard"
	typeLevel      = "Levels.LevelCard"
	typeMission    = "Missions.MissionCard"
	typeMissionCar = "Missions.MissionVehicleSettingsCard"
)

var storyFamily = garageFamily{Key: "story", Short: "LevelCard", Label: txt("داستان", "Story"),
	Types: []string{typeChapter, typeLevel, typeMission, typeMissionCar, typeMissionHeli}}

var chapterTypes = []string{"Main", "FreeRide", "License"}
var resultRoutes = []string{"Base", "Race", "Stealth", "Quest"}
var missionModes = []string{"Target", "Capture", "Pursuit", "Escort"}
var targetOrders = []string{"Order", "Random"}

func sceneRef(name, fa, en, sec string) gField {
	return fld(name, "struct", fa, en, fsec(sec), funity("SceneIdReference"), ffields(fld("id", "string", "شناسه در صحنه", "Scene id")))
}

func chapterCardType() gType {
	return gType{Type: typeChapter, Short: "ChapterCard", Label: txt("کارت فصل", "Chapter card"), IDField: "id",
		Sections: []gSection{{"identity", txt("شناسه و نام", "Identity")}, {"order", txt("ترتیب و باز شدن", "Order and unlock")}, {"levels", txt("مرحله‌ها", "Levels")}, {"progress", txt("جایزهٔ پیشرفت", "Progress rewards")}},
		Fields: []gField{
			fld("id", "string", "شناسه", "Id", fsec("identity"), freq()),
			fld("displayName", "string", "نام نمایشی", "Display name", fsec("identity")),
			fld("type", "enum", "نوع فصل", "Chapter type", fsec("identity"), fopts(chapterTypes...), funity("ChapterType"), fdef("Main")),
			fld("icon", "object", "آیکون", "Icon", fsec("identity"), funity("Sprite")),
			sceneRef("locator", "نشانگر در صحنه", "Scene locator", "identity"),
			fld("index", "int", "ترتیب", "Index", fsec("order"), fmin(0), fdef(0.0)),
			fld("levelNeeded", "int", "سطح لازم", "Level needed", fsec("order"), fmin(0), fdef(0.0)),
			fld("levels", "list", "مرحله‌ها", "Levels", fsec("levels"), funity("LevelCard[]"), fof(fld("", "ref", "مرحله", "Level", fref(typeLevel), funity("LevelCard")))),
			fld("chapterProgress", "list", "پله‌های پیشرفت", "Progress steps", fsec("progress"), funity("ChapterProgress[]"), fof(fld("", "struct", "پله", "Step", funity("ChapterProgress"), ffields(
				fld("stepId", "int", "شمارهٔ پله", "Step id", fmin(1), fdef(1.0)),
				fld("ProgressPercentage", "float", "درصد پیشرفت", "Progress percent", frange(0, 100), fdef(0.0)),
				fld("gem", "int", "جم", "Gems", fmin(0), fdef(0.0)),
			)))),
		}}
}

func levelCardType() gType {
	ratio := func(name, fa, en string, def float64) gField {
		return fld(name, "float", fa, en, frange(0, 1), fdef(def))
	}
	return gType{Type: typeLevel, Short: "LevelCard", Label: txt("کارت مرحله", "Level card"), IDField: "id",
		Sections: []gSection{{"identity", txt("شناسه و متن‌ها", "Identity and texts")}, {"missions", txt("مأموریت‌ها", "Missions")}, {"reward", txt("جایزه", "Reward")}, {"stars", txt("شرط ستاره‌ها", "Star rules")}, {"result", txt("صفحهٔ نتیجه", "Result screen")}},
		Fields: []gField{
			fld("id", "string", "شناسه", "Id", fsec("identity"), freq()),
			fld("displayName", "string", "نام نمایشی", "Display name", fsec("identity")),
			fld("description", "text", "توضیح", "Description", fsec("identity")),
			fld("missionBrief", "text", "خلاصهٔ مأموریت", "Mission brief", fsec("identity")),
			fld("message", "text", "پیام", "Message", fsec("identity")),
			fld("cinematic", "struct", "میان‌پرده", "Cinematic", fsec("identity"), funity("LevelCinematic"), ffields(
				fld(backingName("Intro"), "string", "شروع", "Intro"), fld(backingName("Outro"), "string", "پایان", "Outro"))),
			sceneRef("initialSpawnPoint", "نقطهٔ شروع", "Initial spawn point", "identity"),
			fld("missions", "list", "مأموریت‌ها", "Missions", fsec("missions"), funity("MissionCard[]"), fof(fld("", "ref", "مأموریت", "Mission", fref(typeMission), funity("MissionCard")))),
			fld("reward", "struct", "جایزه", "Reward", fsec("reward"), funity("LevelReward"), ffields(
				fld(backingName("Coin"), "int", "سکه", "Coin", fmin(0), fdef(0.0)),
				fld(backingName("Gem"), "int", "جم", "Gem", fmin(0), fdef(0.0)),
				fld(backingName("Xp"), "int", "تجربه", "XP", fmin(0), fdef(0.0)),
				ratio("oneStarReward", "سهم با یک ستاره", "Share with one star", 0.2),
				ratio("twoStarReward", "سهم با دو ستاره", "Share with two stars", 0.5),
				ratio("threeStarReward", "سهم با سه ستاره", "Share with three stars", 1),
			)),
			fld("missionResultCriteria", "struct", "شرط ستاره‌ها", "Star rules", fsec("stars"), funity("MissionResultCriteria"), ffields(
				ratio("threeStarTimeSaved", "زمان ماندهٔ سه ستاره", "Time left for three stars", 0.3),
				ratio("twoStarTimeSaved", "زمان ماندهٔ دو ستاره", "Time left for two stars", 0.1),
				ratio("threeStarHealth", "سلامت سه ستاره", "Health for three stars", 0.75),
				ratio("twoStarHealth", "سلامت دو ستاره", "Health for two stars", 0.5),
				fld("threeStarMaxTimesSeen", "int", "بیشترین بار دیده‌شدن برای سه ستاره", "Most times seen for three stars", fmin(0), fdef(0.0)),
				fld("twoStarMaxTimesSeen", "int", "بیشترین بار دیده‌شدن برای دو ستاره", "Most times seen for two stars", fmin(0), fdef(2.0)),
			)),
			fld("resultRoute", "enum", "نوع صفحهٔ نتیجه", "Result route", fsec("result"), fopts(resultRoutes...), funity("MissionResultRoute"), fdef("Base")),
			fld("showExperiencePanel", "bool", "نشان دادن تجربه", "Show the XP panel", fsec("result"), fdef(true)),
			fld("showRewardPanel", "bool", "نشان دادن جایزه", "Show the reward panel", fsec("result"), fdef(true)),
		}}
}

func missionCardType() gType {
	return gType{Type: typeMission, Short: "MissionCard", Label: txt("کارت مأموریت", "Mission card"),
		Sections: []gSection{{"links", txt("کارت‌های وصل", "Linked cards")}, {"story", txt("گفت‌وگو و میان‌پرده", "Dialogue and cutscenes")}},
		Fields: []gField{
			fld("MissionSettings", "ref", "تنظیم مأموریت", "Mission settings", fsec("links"), fref(typeMissionCar, typeMissionHeli), funity("MissionEntitySettingsCard")),
			fld("Traffic", "ref", "ترافیک", "Traffic", fsec("links"), fref(typeTraffic), funity("TrafficCard")),
			fld("weather", "ref", "آب‌وهوا", "Weather", fsec("links"), fref(typeWeather), funity("WeatherConfigCard")),
			fld("Dialogues", "list", "گفت‌وگوها", "Dialogues", fsec("story"), funity("MissionDialogueCard[]"), fof(fld("", "ref", "گفت‌وگو", "Dialogue", fref(typeDialogue), funity("MissionDialogueCard")))),
			fld("CutScenes", "list", "میان‌پرده‌ها", "Cutscenes", fsec("story"), funity("CutSceneCard[]"), fof(fld("", "ref", "میان‌پرده", "Cutscene", fref(typeCutscene), funity("CutSceneCard")))),
		}}
}

func missionBaseFields() []gField {
	sec := func(s string) fopt { return fsec(s) }
	return []gField{
		fld("Mode", "enum", "نوع مأموریت", "Mission mode", sec("main"), fopts(missionModes...), funity("MissionMode"), fdef("Target")),
		missionTargetsField(),
		fld("TargetOrderType", "enum", "ترتیب هدف‌ها", "Target order", sec("main"), fopts(targetOrders...), funity("TargetOrderType"), fdef("Random")),
		sceneRef("PlayerSpawnPointSceneRef", "نقطهٔ شروع بازیکن", "Player spawn point", "main"),
		fld("ShowArrowGuidance", "bool", "فلش راهنما", "Arrow guidance", sec("guide"), fdef(false)),
		fld("hideArrowWithin", "float", "پنهان شدن فلش در این فاصله (متر)", "Hide the arrow within (m)", sec("guide"), fmin(0), fdef(0.0)),
		fld("escapeAlarmSeconds", "float", "هشدار فرار (ثانیه)", "Escape alarm (s)", sec("guide"), fmin(0), fdef(10.0)),
		fld("timeoutWarningSeconds", "float", "هشدار پایان زمان (ثانیه)", "Timeout warning (s)", sec("guide"), fmin(0), fdef(10.0)),
		fld("timeoutNoticeSeconds", "float", "پیام پایان زمان (ثانیه)", "Timeout notice (s)", sec("guide"), fmin(0), fdef(1.25)),
	}
}

func missionCarSettingsType() gType {
	f := append(missionBaseFields(),
		fld("acceptedCars", "list", "ماشین‌های مجاز", "Accepted cars", fsec("cars"), funity("VehicleCard[]"), fof(fld("", "ref", "ماشین", "Car", fref(typeVehicleCard), funity("VehicleCard")))),
		fld("excludedCars", "list", "ماشین‌های ممنوع", "Excluded cars", fsec("cars"), funity("VehicleCard[]"), fof(fld("", "ref", "ماشین", "Car", fref(typeVehicleCard), funity("VehicleCard")))),
		fld(backingName("TargetSetting"), "struct", "هدف", "Target", fsec("mode-target"), funity("TargetSettings"), ffields(
			fld("timer", "float", "زمان (ثانیه)", "Timer (s)", fdef(180.0)), fld("reachRadius", "float", "شعاع رسیدن (متر)", "Reach radius (m)", fmin(0), fdef(8.0)))),
		fld(backingName("CaptureSetting"), "struct", "دستگیری", "Capture", fsec("mode-capture"), funity("CaptureSettings"), ffields(
			fld(backingName("OutOfAreaAlarm"), "bool", "هشدار خروج از محدوده", "Out of area alarm", fdef(true)), fld(backingName("Timer"), "float", "زمان (ثانیه)", "Timer (s)", fmin(0), fdef(60.0)))),
		fld(backingName("HiddenPursuitSetting"), "struct", "تعقیب پنهان", "Hidden pursuit", fsec("mode-pursuit"), funity("HiddenPursuitSettings"), ffields(
			fld(backingName("SeenDistance"), "float", "فاصلهٔ دیده‌شدن", "Seen distance", fmin(0), fdef(25.0)), fld(backingName("SeenTimer"), "float", "زمان دیده‌شدن", "Seen timer", fmin(0), fdef(3.0)),
			fld(backingName("EscapeDistance"), "float", "فاصلهٔ فرار", "Escape distance", fmin(0), fdef(120.0)), fld(backingName("EscapeTimer"), "float", "زمان فرار", "Escape timer", fmin(0), fdef(8.0)))),
		fld(backingName("EscortSetting"), "struct", "اسکورت", "Escort", fsec("mode-escort"), funity("EscortSettings"), ffields(
			fld(backingName("IntervalGenerationEnemy"), "float", "فاصلهٔ ساخت دشمن (ثانیه)", "Enemy spawn interval (s)", fmin(0), fdef(5.0)),
			fld(backingName("EnemyMaxActivated"), "int", "بیشترین دشمن فعال", "Most active enemies", fmin(0), fdef(4.0)),
			fld(backingName("Timer"), "float", "زمان (ثانیه، منفی یعنی بی‌پایان)", "Timer (s, negative means none)", fdef(-1.0)),
			fld(backingName("MaxDistanceFromPlayer"), "float", "بیشترین فاصله از بازیکن", "Max distance from player", fmin(0), fdef(0.0)))),
	)
	return gType{Type: typeMissionCar, Short: "MissionVehicleSettingsCard", Label: txt("تنظیم مأموریت ماشین", "Car mission settings"),
		Sections: []gSection{{"main", txt("نوع و شروع", "Mode and start")}, {"guide", txt("راهنما و هشدار", "Guidance and alarms")}, {"cars", txt("ماشین‌ها", "Cars")},
			{"mode-target", txt("رسیدن به هدف", "Reach the target")}, {"mode-capture", txt("دستگیری", "Capture")}, {"mode-pursuit", txt("تعقیب", "Pursuit")}, {"mode-escort", txt("اسکورت", "Escort")}},
		Fields: f}
}

func missionHeliSettingsType() gType {
	f := append(missionBaseFields(),
		fld("acceptedHelicopters", "list", "هلی‌کوپترهای مجاز", "Accepted helicopters", fsec("helis"), funity("HelicopterCard[]"), fof(fld("", "ref", "هلی‌کوپتر", "Helicopter", fref(typeHelicopter), funity("HelicopterCard")))),
		fld("excludedHelicopters", "list", "هلی‌کوپترهای ممنوع", "Excluded helicopters", fsec("helis"), funity("HelicopterCard[]"), fof(fld("", "ref", "هلی‌کوپتر", "Helicopter", fref(typeHelicopter), funity("HelicopterCard")))),
		fld("manualControl", "bool", "کنترل دستی", "Manual control", fsec("helis"), fdef(false)),
		sceneRef("flightPath", "مسیر پرواز", "Flight path", "helis"),
	)
	return gType{Type: typeMissionHeli, Short: "MissionHelicopterSettingsCard", Label: txt("تنظیم مأموریت هلی‌کوپتر", "Helicopter mission settings"),
		Sections: []gSection{{"main", txt("نوع و شروع", "Mode and start")}, {"guide", txt("راهنما و هشدار", "Guidance and alarms")}, {"helis", txt("هلی‌کوپترها", "Helicopters")}},
		Fields:   f}
}

func (x *gIndex) linkStory() {
	for _, lv := range x.byType[typeLevel] {
		x.addOwner(lv.AssetID, lv.AssetID)
		for _, mv := range listOf(lv.Data["missions"]) {
			if m := x.ref(mv); m != nil {
				x.addOwner(m.AssetID, lv.AssetID)
				if st := x.ref(m.Data["MissionSettings"]); st != nil {
					x.addOwner(st.AssetID, lv.AssetID)
				}
			}
		}
	}
	for _, m := range x.byType[typeMission] {
		x.addOwner(m.AssetID, m.AssetID)
		if st := x.ref(m.Data["MissionSettings"]); st != nil {
			x.addOwner(st.AssetID, m.AssetID)
		}
	}
	for _, c := range x.byType[typeChapter] {
		x.addOwner(c.AssetID, c.AssetID)
	}
}

type storyState struct {
	State     string `json:"state"`
	Pending   int    `json:"pending"`
	Conflicts int    `json:"conflicts"`
}

type storyItem struct {
	AssetID string   `json:"assetId"`
	ID      string   `json:"id"`
	Name    string   `json:"name"`
	File    string   `json:"file"`
	Folder  string   `json:"folder"`
	Kind    string   `json:"kind"`
	Parent  string   `json:"parent"`
	Order   int      `json:"order"`
	Links   []string `json:"links"`
	Extra   any      `json:"extra"`
	storyState
}

func (s *service) gStory(w http.ResponseWriter, r *http.Request) {
	idx, _, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	syncs, err := loadAllSync(r.Context(), s.db)
	if err != nil {
		s.fail(w, err)
		return
	}
	conflicts, err := loadConflicts(r.Context(), s.db, `status='open'`)
	if err != nil {
		s.fail(w, err)
		return
	}
	holds := holdMap(conflicts)
	confBy := map[string]int{}
	for _, c := range conflicts {
		confBy[c.AssetID]++
	}
	stateOf := func(ids ...string) storyState {
		st := storyState{}
		for _, a := range ids {
			e := idx.get(a)
			if e == nil {
				continue
			}
			st.Conflicts += confBy[a]
			sr := syncs[a]
			if sr == nil && strings.HasPrefix(e.UpdatedBy, "editor:") {
				continue
			}
			if len(pendingFields(e, sr, holds[a])) > 0 {
				st.Pending++
			}
		}
		switch {
		case st.Conflicts > 0:
			st.State = "conflict"
		case st.Pending > 0:
			st.State = "pending"
		default:
			st.State = "synced"
		}
		return st
	}
	refs := func(v any) []string {
		out := []string{}
		for _, x := range listOf(v) {
			if id := refID(x); id != "" {
				out = append(out, id)
			}
		}
		return out
	}
	levelChapter, levelOrder := map[string]string{}, map[string]int{}
	chapters := []storyItem{}
	for _, c := range idx.byType[typeChapter] {
		lv := refs(c.Data["levels"])
		for i, l := range lv {
			if _, ok := levelChapter[l]; !ok {
				levelChapter[l], levelOrder[l] = c.AssetID, i+1
			}
		}
		n, _ := numberOf(c.Data["index"])
		need, _ := numberOf(c.Data["levelNeeded"])
		chapters = append(chapters, storyItem{AssetID: c.AssetID, ID: strOf(c.Data["id"]), Name: strings.TrimSpace(strOf(c.Data["displayName"])), File: c.Name, Folder: c.Folder, Kind: "chapter", Order: int(n), Links: lv,
			Extra: map[string]any{"type": strOf(c.Data["type"]), "levelNeeded": need, "steps": len(listOf(c.Data["chapterProgress"]))}, storyState: stateOf(c.AssetID)})
	}
	sort.SliceStable(chapters, func(i, j int) bool {
		if chapters[i].Order != chapters[j].Order {
			return chapters[i].Order < chapters[j].Order
		}
		return chapters[i].File < chapters[j].File
	})
	missionLevel := map[string]string{}
	levels := []storyItem{}
	for _, l := range idx.byType[typeLevel] {
		ms := refs(l.Data["missions"])
		ids := []string{l.AssetID}
		for _, m := range ms {
			if _, ok := missionLevel[m]; !ok {
				missionLevel[m] = l.AssetID
			}
			ids = append(ids, m)
			if me := idx.get(m); me != nil {
				if st := refID(me.Data["MissionSettings"]); st != "" {
					ids = append(ids, st)
				}
			}
		}
		rw := mapOf(l.Data["reward"])
		coin, _ := numberOf(rw[backingName("Coin")])
		gem, _ := numberOf(rw[backingName("Gem")])
		xp, _ := numberOf(rw[backingName("Xp")])
		levels = append(levels, storyItem{AssetID: l.AssetID, ID: strOf(l.Data["id"]), Name: strings.TrimSpace(strOf(l.Data["displayName"])), File: l.Name, Folder: l.Folder, Kind: "level",
			Parent: levelChapter[l.AssetID], Order: levelOrder[l.AssetID], Links: ms,
			Extra: map[string]any{"coin": coin, "gem": gem, "xp": xp, "route": strOf(l.Data["resultRoute"])}, storyState: stateOf(ids...)})
	}
	chapterPos := map[string]int{}
	for i, c := range chapters {
		chapterPos[c.AssetID] = i + 1
	}
	sort.SliceStable(levels, func(i, j int) bool {
		a, b := chapterPos[levels[i].Parent], chapterPos[levels[j].Parent]
		if a == 0 {
			a = 1 << 20
		}
		if b == 0 {
			b = 1 << 20
		}
		if a != b {
			return a < b
		}
		if levels[i].Order != levels[j].Order {
			return levels[i].Order < levels[j].Order
		}
		return levels[i].File < levels[j].File
	})
	levelPos := map[string]int{}
	for i, l := range levels {
		levelPos[l.AssetID] = i + 1
	}
	missions := []storyItem{}
	for _, m := range idx.byType[typeMission] {
		st := idx.ref(m.Data["MissionSettings"])
		ids := []string{m.AssetID}
		extra := map[string]any{"dialogues": len(listOf(m.Data["Dialogues"])), "cutscenes": len(listOf(m.Data["CutScenes"])), "traffic": m.Data["Traffic"] != nil, "weather": m.Data["weather"] != nil, "mode": "", "kind": ""}
		if st != nil {
			ids = append(ids, st.AssetID)
			extra["mode"] = strOf(st.Data["Mode"])
			extra["settings"] = st.AssetID
			if st.Type == typeMissionHeli {
				extra["kind"] = "helicopter"
			} else {
				extra["kind"] = "car"
			}
		}
		missions = append(missions, storyItem{AssetID: m.AssetID, Name: firstNonEmpty(strings.TrimSpace(strOf(m.Data["MissionId"])), m.Name), File: m.Name, Folder: m.Folder, Kind: "mission", Parent: missionLevel[m.AssetID], Links: []string{}, Extra: extra, storyState: stateOf(ids...)})
	}
	sort.SliceStable(missions, func(i, j int) bool {
		a, b := levelPos[missions[i].Parent], levelPos[missions[j].Parent]
		if a == 0 {
			a = 1 << 20
		}
		if b == 0 {
			b = 1 << 20
		}
		if a != b {
			return a < b
		}
		return missions[i].File < missions[j].File
	})
	all := []string{}
	for _, t := range storyFamily.Types {
		for _, e := range idx.byType[t] {
			all = append(all, e.AssetID)
		}
	}
	total := stateOf(all...)
	stats := map[string]int{"chapters": len(chapters), "levels": len(levels), "missions": len(missions), "conflicts": total.Conflicts, "pending": total.Pending}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"chapters": chapters, "levels": levels, "missions": missions, "stats": stats, "routes": resultRoutes, "modes": missionModes, "chapterTypes": chapterTypes})
}

func (s *service) gStoryItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	if e == nil || (e.Type != typeChapter && e.Type != typeLevel && e.Type != typeMission) {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	related := []*gEntry{e}
	var settings *gEntry
	missions := []*gEntry{}
	levels := []*gEntry{}
	var parent *gEntry
	switch e.Type {
	case typeChapter:
		for _, v := range listOf(e.Data["levels"]) {
			if l := idx.ref(v); l != nil {
				levels = append(levels, l)
			}
		}
	case typeLevel:
		for _, v := range listOf(e.Data["missions"]) {
			if m := idx.ref(v); m != nil {
				missions = append(missions, m)
				related = append(related, m)
				if st := idx.ref(m.Data["MissionSettings"]); st != nil {
					related = append(related, st)
				}
			}
		}
		for _, c := range idx.byType[typeChapter] {
			for _, v := range listOf(c.Data["levels"]) {
				if refID(v) == e.AssetID && parent == nil {
					parent = c
				}
			}
		}
	case typeMission:
		settings = idx.ref(e.Data["MissionSettings"])
		if settings != nil {
			related = append(related, settings)
		}
		for _, l := range idx.byType[typeLevel] {
			for _, v := range listOf(l.Data["missions"]) {
				if refID(v) == e.AssetID && parent == nil {
					parent = l
				}
			}
		}
	}
	ids := []string{}
	for _, x := range related {
		ids = append(ids, x.AssetID)
	}
	syncs, err := loadSync(r.Context(), s.db, ids)
	if err != nil {
		s.fail(w, err)
		return
	}
	allConf, err := loadConflicts(r.Context(), s.db, `asset_id = ANY($1)`, ids)
	if err != nil {
		s.fail(w, err)
		return
	}
	view := func(x *gEntry) any {
		if x == nil {
			return nil
		}
		return s.viewOf(x, syncs[x.AssetID], allConf, cfg)
	}
	brief := func(list []*gEntry) []map[string]any {
		out := []map[string]any{}
		for _, x := range list {
			out = append(out, map[string]any{"assetId": x.AssetID, "id": strOf(x.Data["id"]), "name": strings.TrimSpace(strOf(x.Data["displayName"])), "file": x.Name, "type": x.Type})
		}
		return out
	}
	missionViews := []any{}
	missionSettings := map[string]any{}
	for _, m := range missions {
		missionViews = append(missionViews, view(m))
		if st := idx.ref(m.Data["MissionSettings"]); st != nil {
			missionSettings[m.AssetID] = view(st)
		}
	}
	shared := map[string]int{}
	for _, x := range related {
		shared[x.AssetID] = len(idx.carsOf[x.AssetID])
	}
	var par any
	if parent != nil {
		par = map[string]any{"assetId": parent.AssetID, "id": strOf(parent.Data["id"]), "name": strings.TrimSpace(strOf(parent.Data["displayName"])), "file": parent.Name, "type": parent.Type}
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": storyFamily.Key, "card": view(e), "settings": view(settings), "missions": missionViews, "missionSettings": missionSettings, "levels": brief(levels), "parent": par, "conflicts": allConf, "shared": shared})
}

func firstOf(vs ...string) string {
	for _, v := range vs {
		if strings.TrimSpace(v) != "" {
			return v
		}
	}
	return ""
}
