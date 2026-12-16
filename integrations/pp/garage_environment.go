package main

import (
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeWeather      = "Modules.GamePlay.Weather.Config.WeatherConfigCard"
	typeTraffic      = "Missions.TrafficCard"
	typeCutscene     = "Missions.CutSceneCard"
	typeLiveCut      = "Missions.CutSceneLiveConfig"
	typeWeatherTable = "Modules.GamePlay.Weather.Config.WeatherCard"
	typeWeatherFx    = "Modules.GamePlay.Weather.Config.WeatherEffectCard"
)

var environmentFamily = garageFamily{Key: "environment", Short: "WeatherConfigCard", Label: txt("محیط و میان‌پرده", "Environment and cutscenes"),
	Types: []string{typeWeather, typeTraffic, typeCutscene, typeLiveCut, typeWeatherTable, typeWeatherFx}}

var seasons = []string{"Spring", "Summer", "Autumn", "Winter"}
var seasonValues = []int64{0, 10, 20, 30}
var dayStates = []string{"Morning", "Noon", "Afternoon", "Night"}
var dayStateValues = []int64{0, 10, 20, 30}
var cutsceneTypes = []string{"Intro", "Win", "Fail", "Broken", "OutOfFuel", "Location", "UrgentService", "OutOfTime"}
var cutsceneFocus = []string{"Sequential", "Player", "Hostile", "Random"}

func colorField(name, fa, en string, opts ...fopt) gField {
	return fld(name, "color", fa, en, append([]fopt{funity("Color")}, opts...)...)
}

func weatherLookField(opts ...fopt) gField {
	f := fld("look", "struct", "نما", "Look", funity("WeatherLookData"), ffields(
		colorField("lightColor", "رنگ نور خورشید", "Sun colour"),
		fld("lightIntensity", "float", "شدت نور", "Light intensity", frange(0, 4), fdef(1.4)),
		fld("lightEulerAngles", "vector3", "زاویهٔ خورشید", "Sun angle"),
		colorField("ambientSkyColor", "رنگ آسمان", "Sky colour"),
		colorField("ambientGroundColor", "رنگ زمین", "Ground colour"),
		fld("cloudy", "bool", "ابری", "Cloudy", fdef(false)),
		fld("CarLight", "bool", "چراغ ماشین‌ها روشن", "Car lights on", fdef(false)),
		fld("shadowStrength", "float", "شدت سایه", "Shadow strength", frange(0, 1), fdef(0.9)),
		fld("lensFlareIntensity", "float", "درخشش لنز", "Lens flare", frange(0, 1), fdef(0.0)),
		colorField("fogColor", "رنگ مه", "Fog colour", fsec("fog")),
		fld("fogDepth", "vector2", "شروع و پایان مه (متر)", "Fog start and end (m)", fsec("fog")),
		fld("fogDisabled", "bool", "بدون مه", "No fog", fsec("fog"), fdef(false)),
	))
	for _, o := range opts {
		o(&f)
	}
	return f
}

func weatherEffectField(opts ...fopt) gField {
	f := fld("effect", "struct", "افکت", "Effect", funity("WeatherEffectPlaybackData"), ffields(
		fld("intensity", "float", "شدت", "Intensity", frange(0, 1), fdef(0.5)),
		fld("startDelay", "float", "مکث تا شروع (ثانیه)", "Start delay (s)", fmin(0), fdef(0.0)),
		fld("duration", "float", "مدت (ثانیه)", "Duration (s)", fmin(0), fdef(0.0), fhint("صفر یعنی تا پایان مأموریت", "0 means until the mission ends")),
		fld("loop", "bool", "تکرار", "Loop", fdef(true)),
		fld("lightingSupport", "bool", "رعد و برق", "Lightning", fdef(false)),
	))
	for _, o := range opts {
		o(&f)
	}
	return f
}

func weatherCardType() gType {
	return gType{Type: typeWeather, Short: "WeatherConfigCard", Label: txt("کارت آب‌وهوا", "Weather card"),
		Sections: []gSection{{"when", txt("فصل، ساعت و هوا", "Season, time and weather")}, {"sky", txt("نور و آسمان", "Light and sky")}, {"fog", txt("مه", "Fog")},
			{"effect", txt("افکت", "Effect")}, {"fade", txt("آمدن و رفتن", "Fade in and out")}},
		Fields: []gField{
			fld("season", "enum", "فصل", "Season", fsec("when"), fopts(seasons...), fvals(seasonValues...), funity("Season"), fdef("Summer")),
			fld("day", "enum", "وقت روز", "Time of day", fsec("when"), fopts(dayStates...), fvals(dayStateValues...), funity("DayState"), fdef("Morning")),
			fld("type", "enum", "هوا", "Weather", fsec("when"), fopts(weatherTypes...), fvals(weatherTypeValues...), funity("WeatherType"), fdef("Clear")),
			fld("overrideCustomWeather", "bool", "همین کارت آسمان است", "This card is the sky", fsec("when"), fdef(false),
				fhint("خاموش: نور و افکت از جدول آب‌وهوا خوانده می‌شود و مقدارهای پایین فقط وقتی به کار می‌روند که جدول خانهٔ این فصل و ساعت را نداشته باشد.", "Off: light and effect come from the weather table; the values below are used only when the table has no cell for this season and time.")),
			weatherLookField(fsec("sky")),
			weatherEffectField(fsec("effect")),
			fld("intro", "float", "زمان آمدن (ثانیه)", "Fade in (s)", fsec("fade"), fmin(0), fdef(40.0)),
			fld("effectFadingTime", "float", "زمان رفتن (ثانیه)", "Fade out (s)", fsec("fade"), fmin(0), fdef(30.0)),
		}}
}

func trafficCardType() gType {
	return gType{Type: typeTraffic, Short: "TrafficCard", Label: txt("کارت ترافیک", "Traffic card"),
		Sections: []gSection{{"traffic", txt("ترافیک", "Traffic")}},
		Fields: []gField{
			fld("density", "float", "شلوغی", "Density", fsec("traffic"), frange(0, 1), fdef(0.5), fhint("صفر یعنی خیابان خالی، یک یعنی بیشترین ماشین", "0 is an empty street, 1 the most cars")),
			fld("aggressiveness", "float", "تندی رانندگان", "Driver aggressiveness", fsec("traffic"), frange(0, 1), fdef(0.3)),
			fld("spawnPedestrians", "bool", "عابر پیاده", "Pedestrians", fsec("traffic"), fdef(true)),
		}}
}

func cutsceneCardType() gType {
	return gType{Type: typeCutscene, Short: "CutSceneCard", Label: txt("کارت میان‌پرده", "Cutscene card"),
		Sections: []gSection{{"play", txt("پخش", "Playback")}, {"trigger", txt("نقطهٔ شروع", "Trigger point")}, {"spawn", txt("جای میان‌پرده", "Where it plays")}, {"live", txt("صحنهٔ زنده", "Live scene")}},
		Fields: []gField{
			fld("cutSceneType", "enum", "نوع", "Type", fsec("play"), fopts(cutsceneTypes...), funity("CutSceneType"), fdef("Intro")),
			fld("delayStart", "float", "مکث تا شروع (ثانیه)", "Start delay (s)", fsec("play"), fmin(0), fdef(0.0)),
			fld("duration", "float", "مدت (ثانیه)", "Duration (s)", fsec("play"), fmin(0), fdef(2.0)),
			fld("skippable", "bool", "رد شدنی", "Skippable", fsec("play"), fdef(true)),
			fld("skipAfter", "float", "رد شدن بعد از (ثانیه)", "Skippable after (s)", fsec("play"), fmin(0), fdef(0.0)),
			fld("cameraIndex", "int", "شمارهٔ دوربین", "Camera index", fsec("play"), fdef(-1.0), fhint("منفی یک یعنی دوربین پیش‌فرض", "-1 is the default camera")),
			fld("destroyAtEnd", "bool", "پاک شدن در پایان", "Removed at the end", fsec("play"), fdef(true)),
			sceneRef("triggerLocation", "نقطهٔ شروع در صحنه", "Trigger point in the scene", "trigger"),
			fld("triggerDistance", "float", "فاصلهٔ شروع (متر)", "Trigger distance (m)", fsec("trigger"), fmin(0), fdef(15.0)),
			sceneRef("spawnPoint", "نقطهٔ پخش در صحنه", "Spawn point in the scene", "spawn"),
			fld("spawnAtPlayerPoint", "bool", "روی جای بازیکن", "At the player", fsec("spawn"), fdef(false)),
			fld("childPlayer", "bool", "بازیکن همراهش جابه‌جا شود", "Carries the player", fsec("spawn"), fdef(false)),
			fld("childEnemy", "bool", "دشمن همراهش جابه‌جا شود", "Carries the enemy", fsec("spawn"), fdef(false)),
			fld("childGroundBackup", "bool", "پشتیبان زمینی همراهش", "Carries ground backup", fsec("spawn"), fdef(false)),
			fld("childAirBackup", "bool", "پشتیبان هوایی همراهش", "Carries air backup", fsec("spawn"), fdef(false)),
			fld("liveConfig", "ref", "تنظیم صحنهٔ زنده", "Live scene config", fsec("live"), fref(typeLiveCut), funity("CutSceneLiveConfig"),
				fhint("اگر باشد، میان‌پرده روی بازی در حال اجرا پخش می‌شود و بازی نمی‌ایستد", "When set, the cutscene plays over the running scene instead of pausing it")),
		}}
}

func weatherTableType() gType {
	slot := fld("", "struct", "هوا", "Weather", funity("WeatherSlotData"), ffields(
		fld("type", "enum", "هوا", "Weather", fopts(weatherTypes...), fvals(weatherTypeValues...), funity("WeatherType"), fdef("Clear")),
		fld("weight", "float", "سهم", "Share", frange(0, 1), fdef(1.0)),
		fld("intro", "float", "زمان آمدن (ثانیه)", "Fade in (s)", fmin(0), fdef(5.0)),
		fld("effectFadingTime", "float", "زمان رفتن (ثانیه)", "Fade out (s)", fmin(0), fdef(5.0)),
		fld("duration", "float", "ماندن (ثانیه)", "Hold (s)", fmin(1), fdef(15.0)),
		weatherLookField(),
		fld("option", "struct", "افکت", "Effect", funity("WeatherOptionData"), ffields(weatherEffectField())),
	))
	cell := fld("", "struct", "خانه", "Cell", funity("WeatherDayData"), ffields(
		fld("season", "enum", "فصل", "Season", fopts(seasons...), fvals(seasonValues...), funity("Season"), fdef("Summer")),
		fld("day", "enum", "وقت روز", "Time of day", fopts(dayStates...), fvals(dayStateValues...), funity("DayState"), fdef("Morning")),
		fld("slots", "list", "هواها", "Weathers", fof(slot)),
	))
	return gType{Type: typeWeatherTable, Short: "WeatherCard", Label: txt("جدول آب‌وهوا", "Weather table"),
		Sections: []gSection{{"start", txt("شروع و گاراژ", "Start and garage")}, {"table", txt("جدول", "Table")}},
		Fields: []gField{
			fld("startingSeason", "enum", "فصل شروع", "Starting season", fsec("start"), fopts(seasons...), fvals(seasonValues...), funity("Season"), fdef("Summer")),
			fld("startingDayTime", "enum", "وقت شروع", "Starting time of day", fsec("start"), fopts(dayStates...), fvals(dayStateValues...), funity("DayState"), fdef("Morning")),
			fld("garageWeather", "ref", "آسمان گاراژ", "Garage sky", fsec("start"), fref(typeWeather), funity("WeatherConfigCard"), fhint("گاراژ همیشه همین آسمان را نشان می‌دهد", "The garage always shows this sky")),
			fld("weathers", "list", "خانه‌های جدول", "Table cells", fsec("table"), fof(cell)),
		}}
}

func weatherFxType() gType {
	row := fld("", "struct", "افکت", "Effect", funity("WeatherEffectData"), ffields(
		fld("type", "enum", "هوا", "Weather", fopts(weatherTypes...), fvals(weatherTypeValues...), funity("WeatherType"), fdef("Rain")),
		fld("prefab", "object", "پری‌فب", "Prefab", funity("GameObject")),
	))
	return gType{Type: typeWeatherFx, Short: "WeatherEffectCard", Label: txt("افکت‌های آب‌وهوا", "Weather effects"),
		Fields: []gField{fld("effectPrefabs", "list", "پری‌فب هر هوا", "Prefab per weather", fof(row))}}
}

var weatherHasEffect = map[string]bool{"Rain": true, "Snow": true, "Mist": true, "Cloudy": true, "Storm": true, "Dust": true}

func weatherTableProblems(e *gEntry, fx *gEntry) []map[string]any {
	out := []map[string]any{}
	seen := map[string]bool{}
	for _, c := range listOf(e.Data["weathers"]) {
		cm := mapOf(c)
		if cm == nil {
			continue
		}
		cell := strOf(cm["season"]) + "/" + strOf(cm["day"])
		if seen[cell] {
			out = append(out, map[string]any{"cell": cell, "code": "duplicate"})
		}
		seen[cell] = true
		total, usable := 0.0, false
		for _, sv := range listOf(cm["slots"]) {
			sm := mapOf(sv)
			w, _ := numberOf(sm["weight"])
			total += w
			if w > 0 {
				usable = true
			}
			fade, _ := numberOf(sm["effectFadingTime"])
			hold, _ := numberOf(sm["duration"])
			if fade > hold {
				out = append(out, map[string]any{"cell": cell, "code": "fade", "type": strOf(sm["type"])})
			}
		}
		if !usable {
			out = append(out, map[string]any{"cell": cell, "code": "empty"})
		} else if total < 0.99 || total > 1.01 {
			out = append(out, map[string]any{"cell": cell, "code": "weights", "total": total})
		}
	}
	if fx != nil {
		have := map[string]bool{}
		for _, r := range listOf(fx.Data["effectPrefabs"]) {
			rm := mapOf(r)
			if rm != nil && rm["prefab"] != nil {
				have[strOf(rm["type"])] = true
			}
		}
		for _, t := range weatherTypes {
			if weatherHasEffect[t] && !have[t] {
				out = append(out, map[string]any{"code": "prefab", "type": t})
			}
		}
	}
	return out
}

func liveCutType() gType {
	return gType{Type: typeLiveCut, Short: "CutSceneLiveConfig", Label: txt("تنظیم صحنهٔ زنده", "Live scene config"),
		Sections: []gSection{{"player", txt("بازیکن", "Player")}, {"camera", txt("دوربین", "Camera")}, {"impact", txt("برخورد", "Impact")}},
		Fields: []gField{
			fld("placePlayer", "bool", "بازیکن جابه‌جا شود", "Place the player", fsec("player"), fdef(false)),
			fld("playerHasControl", "bool", "بازیکن کنترل دارد", "Player keeps control", fsec("player"), fdef(false)),
			fld("playerSpeed", "float", "سرعت بازیکن", "Player speed", fsec("player"), fdef(-1.0), fhint("منفی یک یعنی همان سرعت فعلی", "-1 keeps the current speed")),
			fld("driftAngle", "float", "زاویهٔ دریفت", "Drift angle", fsec("player"), fdef(0.0)),
			fld("holdSeconds", "float", "نگه داشتن (ثانیه)", "Hold (s)", fsec("player"), fmin(0), fdef(0.0)),
			fld("shots", "list", "نماها", "Shots", fsec("camera"), funity("int[]"), fof(fld("", "int", "نما", "Shot"))),
			fld("shotSwitchSeconds", "vector2", "عوض شدن نما (ثانیه، کم تا زیاد)", "Shot switch (s, min to max)", fsec("camera")),
			fld("focus", "enum", "تمرکز دوربین", "Camera focus", fsec("camera"), fopts(cutsceneFocus...), funity("CutSceneFocus"), fdef("Player")),
			fld("followAction", "bool", "دنبال کردن اتفاق", "Follow the action", fsec("camera"), fdef(true)),
			fld("slowMotionSeconds", "float", "حرکت آهسته (ثانیه)", "Slow motion (s)", fsec("camera"), fdef(0.0)),
			fld("hostileImpulse", "bool", "ضربه به دشمن", "Push the hostile", fsec("impact"), fdef(false)),
			fld("impactMaxAge", "float", "عمر برخورد (ثانیه)", "Impact max age (s)", fsec("impact"), fmin(0), fdef(3.0)),
			fld("velocityScale", "float", "ضریب سرعت", "Velocity scale", fsec("impact"), fmin(0), fdef(1.0)),
			fld("pushSpeed", "float", "سرعت هل دادن", "Push speed", fsec("impact"), fmin(0), fdef(6.0)),
			fld("liftSpeed", "float", "سرعت بلند شدن", "Lift speed", fsec("impact"), fmin(0), fdef(4.0)),
			fld("rollSpeed", "float", "سرعت چرخش", "Roll speed", fsec("impact"), fmin(0), fdef(360.0)),
		}}
}

func (x *gIndex) linkEnvironment() {
	for _, t := range []string{typeWeather, typeTraffic, typeCutscene, typeWeatherTable, typeWeatherFx} {
		for _, e := range x.byType[t] {
			x.addOwner(e.AssetID, e.AssetID)
		}
	}
	for _, c := range x.byType[typeCutscene] {
		if l := x.ref(c.Data["liveConfig"]); l != nil {
			x.addOwner(l.AssetID, c.AssetID)
		}
	}
	for _, l := range x.byType[typeLiveCut] {
		if len(x.carsOf[l.AssetID]) == 0 {
			x.addOwner(l.AssetID, l.AssetID)
		}
	}
}

func envProblems(e *gEntry) []string {
	out := []string{}
	if e.Type == typeCutscene && strOf(e.Data["cutSceneType"]) == "Location" && sceneID(e.Data["triggerLocation"]) == "" {
		out = append(out, "trigger")
	}
	if e.Type == typeWeather {
		if d := mapOf(mapOf(e.Data["look"])["fogDepth"]); d != nil {
			a, _ := numberOf(d["x"])
			b, _ := numberOf(d["y"])
			if a > b {
				out = append(out, "fog")
			}
		}
	}
	return out
}

func firstOfType(idx *gIndex, t string) *gEntry {
	list := idx.byType[t]
	if len(list) == 0 {
		return nil
	}
	best := list[0]
	for _, e := range list[1:] {
		if strings.Contains(best.Folder, "/Resources") != strings.Contains(e.Folder, "/Resources") {
			if strings.Contains(e.Folder, "/Resources") {
				best = e
			}
			continue
		}
		if e.AssetID < best.AssetID {
			best = e
		}
	}
	return best
}

func tableLooks(idx *gIndex) map[string]map[string]any {
	out := map[string]map[string]any{}
	t := firstOfType(idx, typeWeatherTable)
	if t == nil {
		return out
	}
	for _, c := range listOf(t.Data["weathers"]) {
		cm := mapOf(c)
		for _, sv := range listOf(cm["slots"]) {
			sm := mapOf(sv)
			k := strOf(cm["season"]) + "/" + strOf(cm["day"]) + "/" + strOf(sm["type"])
			if _, ok := out[k]; !ok && mapOf(sm["look"]) != nil {
				out[k] = mapOf(sm["look"])
			}
		}
	}
	return out
}

func (s *service) gWeatherTable(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	t := firstOfType(idx, typeWeatherTable)
	fx := firstOfType(idx, typeWeatherFx)
	ids := []string{}
	for _, e := range []*gEntry{t, fx} {
		if e != nil {
			ids = append(ids, e.AssetID)
		}
	}
	syncs, err := loadSync(r.Context(), s.db, ids)
	if err != nil {
		s.fail(w, err)
		return
	}
	conf, err := loadConflicts(r.Context(), s.db, `asset_id = ANY($1)`, ids)
	if err != nil {
		s.fail(w, err)
		return
	}
	out := map[string]any{"family": environmentFamily.Key, "table": nil, "effects": nil, "problems": []map[string]any{}, "conflicts": conf}
	if t != nil {
		out["table"] = s.viewOf(t, syncs[t.AssetID], conf, cfg)
		out["problems"] = weatherTableProblems(t, fx)
	}
	if fx != nil {
		out["effects"] = s.viewOf(fx, syncs[fx.AssetID], conf, cfg)
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

func envUses(idx *gIndex) map[string][]dialogueUse {
	levelOf := map[string]*gEntry{}
	for _, l := range idx.byType[typeLevel] {
		for _, m := range listOf(l.Data["missions"]) {
			if e := idx.ref(m); e != nil {
				levelOf[e.AssetID] = l
			}
		}
	}
	out := map[string][]dialogueUse{}
	for _, m := range idx.byType[typeMission] {
		u := dialogueUse{AssetID: m.AssetID, Name: firstOf(strings.TrimSpace(strOf(m.Data["MissionId"])), m.Name)}
		if l := levelOf[m.AssetID]; l != nil {
			u.Level, u.LevelName = l.AssetID, firstOf(strings.TrimSpace(strOf(l.Data["displayName"])), strOf(l.Data["id"]))
		}
		refs := append([]any{m.Data["Traffic"], m.Data["weather"]}, listOf(m.Data["CutScenes"])...)
		seen := map[string]bool{}
		for _, v := range refs {
			if e := idx.ref(v); e != nil && !seen[e.AssetID] {
				seen[e.AssetID] = true
				out[e.AssetID] = append(out[e.AssetID], u)
			}
		}
	}
	return out
}

var envKinds = map[string]string{"weather": typeWeather, "traffic": typeTraffic, "cutscene": typeCutscene}

func envKindOf(t string) string {
	for k, v := range envKinds {
		if v == t {
			return k
		}
	}
	return ""
}

type envItem struct {
	AssetID  string         `json:"assetId"`
	Kind     string         `json:"kind"`
	Name     string         `json:"name"`
	Folder   string         `json:"folder"`
	Extra    map[string]any `json:"extra"`
	Uses     []dialogueUse  `json:"uses"`
	Problems []string       `json:"problems"`
	storyState
}

func (s *service) gEnvironment(w http.ResponseWriter, r *http.Request) {
	idx, _, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	stateOf, err := s.stateFn(r.Context(), idx)
	if err != nil {
		s.fail(w, err)
		return
	}
	uses := envUses(idx)
	looks := tableLooks(idx)
	garage := ""
	if t := firstOfType(idx, typeWeatherTable); t != nil {
		if g := idx.ref(t.Data["garageWeather"]); g != nil {
			garage = g.AssetID
		}
	}
	out := map[string]any{"table": firstOfType(idx, typeWeatherTable) != nil}
	stats := map[string]int{"weather": 0, "traffic": 0, "cutscene": 0, "unused": 0, "problems": 0, "pending": 0, "conflicts": 0}
	for kind, t := range envKinds {
		items := []envItem{}
		for _, e := range idx.byType[t] {
			ids := []string{e.AssetID}
			it := envItem{AssetID: e.AssetID, Kind: kind, Name: e.Name, Folder: e.Folder, Extra: map[string]any{}, Uses: uses[e.AssetID], Problems: envProblems(e)}
			if it.Uses == nil {
				it.Uses = []dialogueUse{}
			}
			switch kind {
			case "weather":
				look := mapOf(e.Data["look"])
				fromTable := false
				if e.Data["overrideCustomWeather"] != true {
					if tl := looks[strOf(e.Data["season"])+"/"+strOf(e.Data["day"])+"/"+strOf(e.Data["type"])]; tl != nil {
						look, fromTable = tl, true
					}
				}
				it.Extra = map[string]any{"season": strOf(e.Data["season"]), "day": strOf(e.Data["day"]), "type": strOf(e.Data["type"]), "own": e.Data["overrideCustomWeather"] == true, "fromTable": fromTable, "garage": e.AssetID == garage,
					"sky": look["ambientSkyColor"], "ground": look["ambientGroundColor"], "sun": look["lightColor"], "fog": look["fogColor"], "fogOff": look["fogDisabled"] == true}
			case "traffic":
				it.Extra = map[string]any{"density": e.Data["density"], "aggressiveness": e.Data["aggressiveness"], "pedestrians": e.Data["spawnPedestrians"] == true}
			case "cutscene":
				it.Extra = map[string]any{"type": strOf(e.Data["cutSceneType"]), "duration": e.Data["duration"], "skippable": e.Data["skippable"] == true, "live": ""}
				if l := idx.ref(e.Data["liveConfig"]); l != nil {
					it.Extra["live"] = l.AssetID
					ids = append(ids, l.AssetID)
				}
			}
			it.storyState = stateOf(ids)
			stats[kind]++
			if len(it.Uses) == 0 {
				stats["unused"]++
			}
			if len(it.Problems) > 0 {
				stats["problems"]++
			}
			stats["pending"] += it.Pending
			stats["conflicts"] += it.Conflicts
			items = append(items, it)
		}
		sort.SliceStable(items, func(i, j int) bool { return naturalLess(items[i].Name, items[j].Name) })
		out[kind] = items
	}
	out["stats"] = stats
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

func (s *service) gEnvironmentItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	if e == nil || envKindOf(e.Type) == "" {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	ids := []string{e.AssetID}
	live := idx.ref(e.Data["liveConfig"])
	if e.Type == typeCutscene && live != nil {
		ids = append(ids, live.AssetID)
	}
	syncs, err := loadSync(r.Context(), s.db, ids)
	if err != nil {
		s.fail(w, err)
		return
	}
	conf, err := loadConflicts(r.Context(), s.db, `asset_id = ANY($1)`, ids)
	if err != nil {
		s.fail(w, err)
		return
	}
	var lv any
	if e.Type == typeCutscene && live != nil {
		lv = s.viewOf(live, syncs[live.AssetID], conf, cfg)
	}
	uses := envUses(idx)[e.AssetID]
	if uses == nil {
		uses = []dialogueUse{}
	}
	var tl any
	if e.Type == typeWeather {
		if l := tableLooks(idx)[strOf(e.Data["season"])+"/"+strOf(e.Data["day"])+"/"+strOf(e.Data["type"])]; l != nil {
			tl = l
		}
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": environmentFamily.Key, "kind": envKindOf(e.Type), "card": s.viewOf(e, syncs[e.AssetID], conf, cfg), "live": lv,
		"uses": uses, "problems": envProblems(e), "conflicts": conf, "tableLook": tl})
}
