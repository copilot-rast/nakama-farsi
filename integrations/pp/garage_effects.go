package main

import (
	"net/http"
	"sort"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeFxService   = "Modules.GamePlay.Effects.EffectConfig"
	typeFxAudio     = "Modules.GamePlay.Effects.EffectAudioConfig"
	typeScrapeFx    = "Modules.GamePlay.Actor.Vehicles.Car.Scripts.Modules.ScrapeEffect.ScrapeEffectConfigSO"
	typeCrashFx     = "Modules.GamePlay.Actor.Vehicles.Car.Scripts.Modules.CollisionEffect.CollisionEffectConfigSO"
	typeSmokeFx     = "Vehicles.Visual.VehicleDamageEffectConfigSO"
	typeMusic       = "GameMusicConfig"
	typeCrashDamage = "CollisionDamageConfig"
	typeStability   = "VehicleStabilityConfig"
)

var effectsFamily = garageFamily{Key: "effects", Short: "EffectConfig", Label: txt("افکت و صدا", "Effects and sound"),
	Types: []string{typeFxService, typeFxAudio, typeScrapeFx, typeCrashFx, typeSmokeFx, typeMusic, typeCrashDamage, typeStability}}

var worldTagTypes = []string{"Player", "EnemyCapture", "EnemyEscort", "EnemyPursuit", "Backup", "Traffic", "EscortFriend", "Obstacle", "Road", "Terrain", "Non", "Bonus"}

var fxKinds = []struct{ Kind, Group, Type string }{
	{"service", "fx", typeFxService}, {"scrape", "fx", typeScrapeFx}, {"crash", "fx", typeCrashFx}, {"smoke", "fx", typeSmokeFx},
	{"audio", "sound", typeFxAudio}, {"music", "sound", typeMusic},
	{"damage", "damage", typeCrashDamage}, {"stability", "damage", typeStability},
}

func fxKindOf(t string) (string, string) {
	for _, k := range fxKinds {
		if k.Type == t {
			return k.Kind, k.Group
		}
	}
	return "", ""
}

func fxServiceType() gType {
	return gType{Type: typeFxService, Short: "EffectConfig", Label: txt("افکت‌های ذره‌ای", "Particle effects"), Sections: []gSection{{"list", txt("افکت‌ها", "Effects")}},
		Fields: []gField{
			fld(backingName("Effects"), "list", "افکت‌ها", "Effects", fsec("list"), funity("EffectEntry[]"), fhint("برای هر نوع و شدت یک افکت؛ بازی از اولین ردیف جور استفاده می‌کند", "One effect per type and strength; the game uses the first matching row"),
				fof(fld("", "struct", "افکت", "Effect", funity("EffectEntry"), ffields(
					fld(backingName("Type"), "enum", "نوع", "Type", fopts(effectTypes...), funity("EffectType"), fdef("Hit")),
					fld(backingName("Intensity"), "enum", "شدت", "Strength", fopts(effectLevels...), funity("EffectIntensity"), fdef("Light")),
					fld(backingName("Prefab"), "object", "پریفب", "Prefab", funity("GameObject")),
					fld(backingName("PoolInitialSize"), "int", "تعداد آماده در شروع", "Pool start size", fmin(0), fdef(8.0)),
					fld(backingName("PoolMaxSize"), "int", "بیشترین تعداد", "Pool max size", fmin(1), fdef(24.0)),
				)))),
		}}
}

func fxAudioType() gType {
	return gType{Type: typeFxAudio, Short: "EffectAudioConfig", Label: txt("صدای افکت", "Effect sound"),
		Sections: []gSection{{"clips", txt("صداها", "Clips")}, {"range", txt("بلندی، فاصله و زیر و بمی", "Volume, distance and pitch")}},
		Fields: []gField{
			fld(backingName("Clips"), "list", "صداها", "Clips", fsec("clips"), funity("AudioClip[]"), fhint("هر بار یکی تصادفی پخش می‌شود", "One plays at random each time"), fof(fld("", "object", "صدا", "Clip", funity("AudioClip")))),
			fld(backingName("Mixer"), "object", "میکسر", "Mixer group", fsec("clips"), funity("AudioMixerGroup")),
			fld(backingName("Volume"), "float", "بلندی", "Volume", fsec("range"), frange(0, 1), fdef(1.0)),
			fld(backingName("PitchMin"), "float", "کمترین زیر و بمی", "Pitch min", fsec("range"), fmin(0), fdef(1.0)),
			fld(backingName("PitchMax"), "float", "بیشترین زیر و بمی", "Pitch max", fsec("range"), fmin(0), fdef(1.0)),
			fld(backingName("MinDistance"), "float", "فاصلهٔ صدای کامل", "Full volume distance", fsec("range"), fmin(0), fdef(5.0)),
			fld(backingName("MaxDistance"), "float", "دورترین فاصلهٔ شنیدن", "Max hearing distance", fsec("range"), fmin(0), fdef(50.0)),
		}}
}

func scrapeFxType() gType {
	return gType{Type: typeScrapeFx, Short: "ScrapeEffectConfigSO", Label: txt("جرقهٔ سایش", "Scrape sparks"), Sections: []gSection{{"main", txt("جرقه", "Sparks")}},
		Fields: []gField{
			fld("scrapeEnabled", "bool", "روشن", "On", fsec("main"), fdef(true), fhint("خاموش یعنی ماشین هیچ پردازش سایشی ندارد", "Off skips all scrape work for the car")),
			fld("scrapePrefab", "object", "افکت جرقه", "Spark effect", fsec("main"), funity("ParticleSystem")),
			fld("minSparkSpeed", "float", "کمترین سرعت سُر خوردن (متر بر ثانیه)", "Min slide speed (m/s)", fsec("main"), fmin(0), fdef(5.0), fhint("کمتر یعنی جرقهٔ بیشتر", "Lower shows sparks more often")),
			fld("maxDirectHitSpeed", "float", "بیشترین سرعت برخورد مستقیم (متر بر ثانیه)", "Max head-on speed (m/s)", fsec("main"), fmin(0), fdef(3.0), fhint("برخورد مستقیم‌تر از این، انفجار تصادف نشان می‌دهد", "Harder head-on hits show a crash burst instead")),
			fld("contactTimeout", "float", "ماندن پس از آخرین تماس (ثانیه)", "Stays after the last contact (s)", fsec("main"), fmin(0.02), fdef(0.15)),
		}}
}

func crashFxType() gType {
	return gType{Type: typeCrashFx, Short: "CollisionEffectConfigSO", Label: txt("افکت تصادف", "Crash effect"), Sections: []gSection{{"main", txt("تصادف", "Crash")}},
		Fields: []gField{
			fld("collisionEffectEnabled", "bool", "روشن", "On", fsec("main"), fdef(true)),
			fld("crashCooldown", "float", "فاصلهٔ دو افکت روی یک ماشین (ثانیه)", "Gap between two bursts on a car (s)", fsec("main"), fmin(0), fdef(0.5)),
			fld("scrapeConfig", "ref", "تنظیم جرقهٔ سایش", "Scrape sparks", fsec("main"), fref(typeScrapeFx), funity("ScrapeEffectConfigSO"), fhint("برای جدا کردن سایش از تصادف", "Tells a grind from a crash")),
			fld("newCrashDelay", "float", "مکث تا تصادف بعدی بین دو ماشین (ثانیه)", "Delay before a new crash between two cars (s)", fsec("main"), fmin(0), fdef(0.2)),
		}}
}

func smokeFxType() gType {
	return gType{Type: typeSmokeFx, Short: "VehicleDamageEffectConfigSO", Label: txt("دود و آتش آسیب", "Damage smoke and fire"),
		Sections: []gSection{{"prefabs", txt("افکت‌ها", "Effects")}, {"steps", txt("پله‌های آسیب", "Damage steps")}},
		Fields: []gField{
			fld("smokePrefab", "object", "دود", "Smoke", fsec("prefabs"), funity("ParticleSystem")),
			fld("firePrefab", "object", "آتش", "Fire", fsec("prefabs"), funity("ParticleSystem")),
			fld("maxPoints", "int", "بیشترین نقطهٔ دود", "Max spawn points", fsec("prefabs"), fdef(4.0), fhint("صفر یا کمتر یعنی همهٔ نقطه‌های بدنه", "0 or less uses every point")),
			fld("steps", "list", "پله‌ها", "Steps", fsec("steps"), funity("DamageEffectStep[]"), fhint("هر پله وقتی جان ماشین به این درصد یا کمتر برسد اجرا می‌شود", "A step applies at or below its health percent"),
				fof(fld("", "struct", "پله", "Step", funity("DamageEffectStep"), ffields(
					fld("healthPercent", "float", "درصد جان", "Health %", frange(0, 100), fdef(50.0)),
					fld("smokeRate", "float", "شدت دود", "Smoke rate", fmin(0), fdef(0.0)),
					fld("fireRate", "float", "شدت آتش", "Fire rate", fmin(0), fdef(0.0)),
				)))),
		}}
}

func musicType() gType {
	clips := func(name, fa, en string) gField {
		return fld(name, "list", fa, en, fsec("clips"), funity("AudioClip[]"), fof(fld("", "object", "آهنگ", "Track", funity("AudioClip"))))
	}
	return gType{Type: typeMusic, Short: "GameMusicConfig", Label: txt("موسیقی بازی", "Game music"),
		Sections: []gSection{{"clips", txt("آهنگ‌ها", "Tracks")}, {"volume", txt("بلندی", "Volume")}, {"fade", txt("جابه‌جایی", "Transitions")}},
		Fields: []gField{
			clips("freeRideMusic", "گشت آزاد", "Free ride"),
			clips("missionMusic", "مأموریت", "Mission"),
			clips("instituteMusic", "آموزشگاه", "Institute"),
			clips("quizMusic", "آزمون", "Quiz"),
			fld("gameplayVolume", "float", "بلندی بازی", "Gameplay volume", fsec("volume"), frange(0, 1), fdef(0.4)),
			fld("instituteVolume", "float", "بلندی آموزشگاه", "Institute volume", fsec("volume"), frange(0, 1), fdef(0.28)),
			fld("quizVolume", "float", "بلندی آزمون", "Quiz volume", fsec("volume"), frange(0, 1), fdef(0.2)),
			fld("transitionDuration", "float", "زمان جابه‌جایی آهنگ (ثانیه)", "Track change time (s)", fsec("fade"), fmin(0), fdef(1.2)),
			fld("videoFadeDuration", "float", "محو شدن هنگام ویدیو (ثانیه)", "Fade for video (s)", fsec("fade"), fmin(0), fdef(0.7)),
		}}
}

func crashDamageType() gType {
	return gType{Type: typeCrashDamage, Short: "CollisionDamageConfig", Label: txt("آسیب تصادف", "Crash damage"),
		Sections: []gSection{{"impulse", txt("شدت برخورد", "Impact")}, {"dir", txt("جهت برخورد", "Impact direction")}, {"factors", txt("ضریب آسیب", "Damage factors")}},
		Fields: []gField{
			fld("minCollisionImpulse", "float", "کمترین سرعت برای آسیب (متر بر ثانیه)", "Min speed that hurts (m/s)", fsec("impulse"), fmin(0), fdef(3.0)),
			fld("maxCollisionImpulse", "float", "سرعت بیشترین آسیب (متر بر ثانیه)", "Speed for full damage (m/s)", fsec("impulse"), fmin(0), fdef(35.0)),
			fld("CrashCooldown", "float", "فاصلهٔ دو آسیب (ثانیه)", "Gap between two hits (s)", fsec("impulse"), fmin(0), fdef(0.5)),
			fld("headOnMultiplier", "float", "ضریب شاخ‌به‌شاخ", "Head-on multiplier", fsec("dir"), fmin(1), fdef(1.8)),
			fld("verticalContactAngle", "float", "زاویهٔ برخورد عمودی (درجه)", "Vertical contact angle (°)", fsec("dir"), frange(0, 90), fdef(35.0), fhint("برخوردهای نزدیک به بالا یا پایین، مثل فرود ماشین", "Contacts near straight up or down, like a landing")),
			fld("verticalMinImpulse", "float", "کمترین سرعت آسیب در برخورد عمودی", "Min speed for a vertical hit", fsec("dir"), fmin(0), fdef(12.0)),
			fld("damageFactors", "list", "ضریب هر نوع ضربه‌زننده", "Factor per attacker", fsec("factors"), funity("TagDamageFactor[]"), fhint("نوعی که در این فهرست نیست ضریب پیش‌فرض را می‌گیرد", "A type not listed uses the default factor"),
				fof(fld("", "struct", "ضریب", "Factor", funity("TagDamageFactor"), ffields(
					fld("tag", "enum", "ضربه‌زننده", "Attacker", fopts(worldTagTypes...), funity("WorldTagType"), fdef("Player")),
					fld("damageFactor", "float", "ضریب", "Factor", fmin(0), fdef(5.0)),
				)))),
			fld("defaultDamageFactor", "float", "ضریب پیش‌فرض", "Default factor", fsec("factors"), fmin(0), fdef(2.0)),
			fld("globalDamageMultiplier", "float", "ضریب کل آسیب", "Global damage multiplier", fsec("factors"), fmin(0), fdef(1.0)),
		}}
}

func stabilityType() gType {
	return gType{Type: typeStability, Short: "VehicleStabilityConfig", Label: txt("پایداری ماشین در تصادف", "Crash stability"),
		Sections: []gSection{{"main", txt("پایدارکننده", "Stabilizer")}, {"offset", txt("جابه‌جایی مرکز جرم (متر)", "Centre of mass shift (m)")}, {"time", txt("زمان‌بندی", "Timing")},
			{"pitch", txt("میرایی چرخش", "Spin damping")}, {"upright", txt("صاف کردن ماشین", "Keep upright")}},
		Fields: []gField{
			fld("crashStabilizerDefault", "bool", "پیش‌فرض روشن برای بازیکن", "On by default for players", fsec("main"), fdef(true)),
			fld("playerCarOnly", "bool", "فقط ماشین بازیکن", "Player car only", fsec("main"), fdef(false)),
			fld("crashImpactSpeed", "float", "سرعت تصادف (متر بر ثانیه)", "Crash speed (m/s)", fsec("main"), fmin(0), fdef(5.0)),
			fld("crashFullEffectSpeed", "float", "سرعت اثر کامل (متر بر ثانیه)", "Full effect speed (m/s)", fsec("main"), fmin(0), fdef(20.0)),
			fld("crashOffsetForward", "float", "به جلو", "Forward", fsec("offset"), fmin(0), fdef(1.5)),
			fld("crashOffsetBackward", "float", "به عقب", "Backward", fsec("offset"), fmin(0), fdef(1.5)),
			fld("crashOffsetLeft", "float", "به چپ", "Left", fsec("offset"), fmin(0), fdef(0.8)),
			fld("crashOffsetRight", "float", "به راست", "Right", fsec("offset"), fmin(0), fdef(0.8)),
			fld("crashOffsetDown", "float", "به پایین", "Down", fsec("offset"), fmin(0), fdef(0.8)),
			fld("crashHoldTime", "float", "نگه داشتن (ثانیه)", "Hold (s)", fsec("time"), fmin(0), fdef(0.5)),
			fld("crashBlendInTime", "float", "شروع نرم (ثانیه)", "Blend in (s)", fsec("time"), fmin(0), fdef(0.0)),
			fld("crashBlendOutTime", "float", "پایان نرم (ثانیه)", "Blend out (s)", fsec("time"), fmin(0), fdef(0.1)),
			fld("dampPitchOnCrash", "bool", "کم کردن چرخش جلو و عقب", "Damp pitch", fsec("pitch"), fdef(true)),
			fld("crashPitchDamping", "float", "شدت کم کردن چرخش جلو و عقب", "Pitch damping", fsec("pitch"), frange(0, 1), fdef(1.0)),
			fld("dampRollOnCrash", "bool", "کم کردن چرخش پهلو", "Damp roll", fsec("pitch"), fdef(false)),
			fld("keepUpright", "bool", "صاف کردن ماشین کج", "Keep upright", fsec("upright"), fdef(true)),
			fld("uprightStartAngle", "float", "زاویهٔ شروع (درجه)", "Start angle (°)", fsec("upright"), frange(0, 90), fdef(25.0)),
			fld("uprightFullAngle", "float", "زاویهٔ اثر کامل (درجه)", "Full angle (°)", fsec("upright"), frange(0, 180), fdef(70.0)),
			fld("uprightRollDamping", "float", "میرایی چرخش پهلو", "Roll damping", fsec("upright"), frange(0, 1), fdef(0.5)),
			fld("uprightRecoverRate", "float", "سرعت برگشت", "Recover rate", fsec("upright"), fmin(0), fdef(8.0)),
			fld("logCrashEvents", "bool", "گزارش برخوردها در لاگ", "Log crash events", fsec("upright"), fdef(false)),
		}}
}

func (x *gIndex) linkEffects() {
	for _, t := range effectsFamily.Types {
		for _, e := range x.byType[t] {
			x.addOwner(e.AssetID, e.AssetID)
		}
	}
}

func fxNum(m map[string]any, k string) (float64, bool) { return numberOf(m[k]) }

func fxProblems(idx *gIndex, e *gEntry) []string {
	p := []string{}
	d := e.Data
	switch e.Type {
	case typeFxService:
		seen := map[string]bool{}
		for _, v := range listOf(d[backingName("Effects")]) {
			m := mapOf(v)
			key := aiEnumName(m[backingName("Type")], effectTypes) + "/" + aiEnumName(m[backingName("Intensity")], effectLevels)
			if seen[key] {
				p = append(p, "duplicate")
				break
			}
			seen[key] = true
		}
		for _, v := range listOf(d[backingName("Effects")]) {
			m := mapOf(v)
			a, ok1 := fxNum(m, backingName("PoolInitialSize"))
			b, ok2 := fxNum(m, backingName("PoolMaxSize"))
			if ok1 && ok2 && a > b {
				p = append(p, "pool")
				break
			}
		}
	case typeFxAudio:
		if len(listOf(d[backingName("Clips")])) == 0 {
			p = append(p, "clips")
		}
		a, ok1 := fxNum(d, backingName("PitchMin"))
		b, ok2 := fxNum(d, backingName("PitchMax"))
		if ok1 && ok2 && a > b {
			p = append(p, "pitch")
		}
	case typeCrashFx:
		if idx.ref(d["scrapeConfig"]) == nil {
			p = append(p, "scrape")
		}
	case typeSmokeFx:
		last := 101.0
		for _, v := range listOf(d["steps"]) {
			n, _ := numberOf(mapOf(v)["healthPercent"])
			if n >= last {
				p = append(p, "steps")
				break
			}
			last = n
		}
	case typeMusic:
		for _, k := range []string{"freeRideMusic", "missionMusic"} {
			if len(listOf(d[k])) == 0 {
				p = append(p, "music")
				break
			}
		}
	case typeCrashDamage:
		a, ok1 := fxNum(d, "minCollisionImpulse")
		b, ok2 := fxNum(d, "maxCollisionImpulse")
		if ok1 && ok2 && a >= b {
			p = append(p, "impulse")
		}
	case typeStability:
		a, ok1 := fxNum(d, "uprightStartAngle")
		b, ok2 := fxNum(d, "uprightFullAngle")
		if ok1 && ok2 && a > b {
			p = append(p, "upright")
		}
	}
	return p
}

func fxExtra(e *gEntry) map[string]any {
	d := e.Data
	switch e.Type {
	case typeFxService:
		return map[string]any{"count": len(listOf(d[backingName("Effects")]))}
	case typeFxAudio:
		return map[string]any{"count": len(listOf(d[backingName("Clips")])), "volume": d[backingName("Volume")]}
	case typeSmokeFx:
		return map[string]any{"count": len(listOf(d["steps"]))}
	case typeMusic:
		n := 0
		for _, k := range []string{"freeRideMusic", "missionMusic", "instituteMusic", "quizMusic"} {
			n += len(listOf(d[k]))
		}
		return map[string]any{"count": n, "volume": d["gameplayVolume"]}
	case typeCrashDamage:
		return map[string]any{"count": len(listOf(d["damageFactors"])), "multiplier": d["globalDamageMultiplier"]}
	case typeScrapeFx:
		return map[string]any{"on": d["scrapeEnabled"]}
	case typeCrashFx:
		return map[string]any{"on": d["collisionEffectEnabled"]}
	case typeStability:
		return map[string]any{"on": d["keepUpright"]}
	}
	return map[string]any{}
}

func (s *service) gEffects(w http.ResponseWriter, r *http.Request) {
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
	stats := map[string]int{"fx": 0, "sound": 0, "damage": 0, "problems": 0, "pending": 0, "conflicts": 0}
	out := map[string]any{}
	groups := map[string][]envItem{"fx": {}, "sound": {}, "damage": {}}
	for _, k := range fxKinds {
		list := append([]*gEntry{}, idx.byType[k.Type]...)
		sort.SliceStable(list, func(i, j int) bool { return naturalLess(list[i].Name, list[j].Name) })
		for _, e := range list {
			it := envItem{AssetID: e.AssetID, Kind: k.Kind, Name: e.Name, Folder: e.Folder, Extra: fxExtra(e), Uses: []dialogueUse{}, Problems: fxProblems(idx, e)}
			it.storyState = stateOf([]string{e.AssetID})
			stats[k.Group]++
			if len(it.Problems) > 0 {
				stats["problems"]++
			}
			stats["pending"] += it.Pending
			stats["conflicts"] += it.Conflicts
			groups[k.Group] = append(groups[k.Group], it)
		}
	}
	for g, l := range groups {
		out[g] = l
	}
	out["stats"] = stats
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

func (s *service) gEffectItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	kind, group := "", ""
	if e != nil {
		kind, group = fxKindOf(e.Type)
	}
	if kind == "" {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	ids := []string{e.AssetID}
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
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": effectsFamily.Key, "kind": kind, "group": group, "card": s.viewOf(e, syncs[e.AssetID], conf, cfg),
		"extra": fxExtra(e), "problems": fxProblems(idx, e), "conflicts": conf})
}
