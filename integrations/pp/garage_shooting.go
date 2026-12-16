package main

import (
	"net/http"
	"sort"

	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeGunVisual   = "Modules.GamePlay.Shooting.Weapons.Configs.GunVisualConfig"
	typeGunAudio    = "Modules.GamePlay.Shooting.Weapons.Configs.GunAudioConfig"
	typeShootAI     = "Modules.GamePlay.Shooting.Behaviour.AIShootingBehaviour"
	typeShootAuto   = "Modules.GamePlay.Shooting.Behaviour.AutoShootingBehaviour"
	typeShootManual = "Modules.GamePlay.Shooting.Behaviour.ManualShootingBehaviour"
	typeAimAI       = "Modules.GamePlay.Shooting.Aiming.AiAim.AiAimConfig"
	typeAimAuto     = "Modules.GamePlay.Shooting.Aiming.AutoAim.AutoAimConfig"
	typeAimManual   = "Modules.GamePlay.Shooting.Aiming.ManualAim.ManualAimConfig"
)

var autoAimModes = []string{"HardLock", "SoftLock"}

var shootKinds = map[string]string{"ai": typeShootAI, "auto": typeShootAuto, "manual": typeShootManual}
var aimKinds = map[string]string{"ai": typeAimAI, "auto": typeAimAuto, "manual": typeAimManual}

func gunVisualType() gType {
	return gType{Type: typeGunVisual, Short: "GunVisualConfig", Label: txt("ظاهر سلاح", "Gun look"),
		Sections: []gSection{{"mesh", txt("مدل و نقطهٔ شلیک", "Model and muzzle")}, {"fx", txt("افکت‌ها", "Effects")}, {"cross", txt("نشانه", "Crosshair")}},
		Fields: []gField{
			fld(backingName("GunMeshPrefab"), "object", "مدل سلاح", "Gun model", fsec("mesh"), funity("GameObject")),
			fld(backingName("FirePointLocalPosition"), "vector3", "جای نقطهٔ شلیک", "Fire point position", fsec("mesh")),
			fld(backingName("MuzzleEffectLocalPosition"), "vector3", "جای افکت دهانه", "Muzzle effect position", fsec("mesh")),
			fld(backingName("MuzzleFlashEffect"), "object", "برق دهانه", "Muzzle flash", fsec("fx"), funity("GameObject")),
			fld(backingName("BulletTrailEffect"), "object", "رد گلوله", "Bullet trail", fsec("fx"), funity("GameObject")),
			fld(backingName("HitEffectTier"), "enum", "شدت افکت برخورد", "Hit effect strength", fsec("fx"), fopts(effectLevels...), funity("EffectIntensity"), fdef("Light")),
			fld(backingName("MissEffectTier"), "enum", "شدت افکت خطا", "Miss effect strength", fsec("fx"), fopts(effectLevels...), funity("EffectIntensity"), fdef("Light")),
			fld(backingName("CrossHairIcon"), "object", "شکل نشانه", "Crosshair icon", fsec("cross"), funity("Sprite")),
			colorField(backingName("CrossHairLockedColor"), "رنگ وقتی روی هدف قفل است", "Colour when locked on the target", fsec("cross")),
			colorField(backingName("CrossHairBlockedColor"), "رنگ وقتی چیزی جلوی شلیک است", "Colour when something blocks the shot", fsec("cross")),
			colorField(backingName("CrossHairIdleColor"), "رنگ در بقیهٔ حالت‌ها", "Colour otherwise", fsec("cross")),
		}}
}

func gunAudioType() gType {
	return gType{Type: typeGunAudio, Short: "GunAudioConfig", Label: txt("صدای سلاح", "Gun sound"),
		Sections: []gSection{{"shoot", txt("صدای شلیک", "Shot sound")}, {"range", txt("فاصله و زیر و بمی", "Distance and pitch")}},
		Fields: []gField{
			fld(backingName("ShootClips"), "list", "صداهای شلیک", "Shot clips", fsec("shoot"), funity("AudioClip[]"), fhint("هر شلیک یکی از این‌ها را تصادفی پخش می‌کند", "Each shot plays one of these at random"),
				fof(fld("", "object", "صدا", "Clip", funity("AudioClip")))),
			fld(backingName("ShootMixer"), "object", "میکسر", "Mixer group", fsec("shoot"), funity("AudioMixerGroup")),
			fld(backingName("ShootVolume"), "float", "بلندی", "Volume", fsec("shoot"), frange(0, 1), fdef(1.0)),
			fld(backingName("ShootPitchMin"), "float", "کمترین زیر و بمی", "Pitch min", fsec("range"), fmin(0), fdef(1.0)),
			fld(backingName("ShootPitchMax"), "float", "بیشترین زیر و بمی", "Pitch max", fsec("range"), fmin(0), fdef(1.0)),
			fld(backingName("ShootMinDistance"), "float", "فاصلهٔ صدای کامل", "Full volume distance", fsec("range"), fmin(0), fdef(5.0), fhint("تا این فاصله صدا کم نمی‌شود", "No fall-off up to this distance")),
			fld(backingName("ShootMaxDistance"), "float", "دورترین فاصلهٔ شنیدن", "Max hearing distance", fsec("range"), fmin(0), fdef(50.0)),
		}}
}

func minMaxField(name, fa, en, sec string, lo, hi float64, opts ...fopt) gField {
	return fld(backingName(name), "struct", fa, en, append([]fopt{fsec(sec), funity("MinMaxRange"), ffields(
		fld("Min", "float", fa+"، کمترین", en+", min", fmin(0), fdef(lo)),
		fld("Max", "float", fa+"، بیشترین", en+", max", fmin(0), fdef(hi)),
	)}, opts...)...)
}

func aimRefField(t string) gField {
	return fld(backingName("AimConfig"), "ref", "نشانه‌گیری", "Aiming", fsec("aim"), fref(t), funity("AimConfig"),
		fhint("روش نشانه‌گیری‌ای که این رفتار با آن شلیک می‌کند", "How this behaviour aims before it fires"))
}

func shootAIType() gType {
	return gType{Type: typeShootAI, Short: "AIShootingBehaviour", Label: txt("رفتار شلیک هوش مصنوعی", "AI shooting behaviour"),
		Sections: []gSection{{"aim", txt("نشانه‌گیری", "Aiming")}, {"rhythm", txt("ریتم شلیک (ثانیه)", "Firing rhythm (seconds)")}},
		Fields: []gField{
			aimRefField(typeAimAI),
			fld(backingName("Settings"), "struct", "تنظیم شلیک", "Firing settings", fsec("rhythm"), funity("AIShootingBehaviourConfig"), ffields(
				fld(backingName("MissAiming"), "float", "شانس شلیک‌نکردن", "Skip chance", frange(0, 1), fdef(0.4), fhint("احتمال پایهٔ این‌که فرصت شلیک از دست برود؛ هر تیری که شلیک شود دقیق است", "Base chance a shot is skipped; every shot that does fire is accurate")),
				minMaxField("DelayBeforeShoot", "مکث پیش از اولین رگبار", "Pause before the first burst", "rhythm", 1.5, 3),
				minMaxField("SeamlessShootingTime", "طول هر رگبار", "Burst length", "rhythm", 1.5, 3),
				minMaxField("DelayBetweenShoot", "مکث بین رگبارها", "Pause between bursts", "rhythm", 1, 3),
				minMaxField("DelayAfterFinalShoot", "مکث پیش از پر کردن خشاب", "Pause before reloading", "rhythm", 0.8, 2),
				fld(backingName("RangeExitGraceTime"), "float", "زمان ماندن در برد پیش از شلیک", "Time in range before firing", frange(0, 5), fdef(0.75)),
				fld(backingName("TargetVelocityBiasError"), "float", "خطای حرکت هدف", "Target motion error", frange(0, 1), fdef(1.0), fhint("وقتی هدف عمود بر تیرانداز می‌رود، این مقدار به شانس شلیک‌نکردن اضافه می‌شود", "Added to the skip chance when the target moves across the shooter")),
				fld(backingName("DistanceError"), "float", "خطای فاصله", "Distance error", frange(0, 1), fdef(0.3), fhint("در لبهٔ برد سلاح، این مقدار به شانس شلیک‌نکردن اضافه می‌شود", "Added to the skip chance at the edge of the gun's range")),
			)),
		}}
}

func shootPlayerType(t, short string, label itemkinds.Text, aim string) gType {
	return gType{Type: t, Short: short, Label: label, Sections: []gSection{{"aim", txt("نشانه‌گیری", "Aiming")}}, Fields: []gField{aimRefField(aim)}}
}

func aimBaseFields() []gField {
	return []gField{
		layerMaskField(backingName("HitMask"), "لایه‌هایی که تیر به آن‌ها می‌خورد", "Layers a shot can hit", fsec("target"), fhint("هدفی بیرون از این لایه‌ها نه قفل می‌شود نه آسیب می‌بیند", "A target outside these layers can't be locked or hurt")),
		fld(backingName("AutoTarget"), "bool", "هدف را خودش انتخاب کند", "Picks the target itself", fsec("target"), fdef(true)),
		fld(backingName("RepickInterval"), "float", "فاصلهٔ جست‌وجوی دوباره (ثانیه)", "Rescan interval (s)", fsec("target"), frange(0, 1), fdef(0.15)),
		fld(backingName("LineOfSight"), "bool", "فقط با دید مستقیم", "Needs a clear line of sight", fsec("target"), fdef(true)),
		flagsField(backingName("BlockerTagMask"), "چیزهایی که جلوی شلیک را می‌گیرند", "Things that block a shot", "WorldTagMask", worldTagBits, fsec("target"), fhint("اگر اولین چیزی که تیر می‌خورد یکی از این‌ها باشد نشانه قرمز می‌شود", "The crosshair turns red when the first hit is one of these")),
		fld(backingName("TargetOffset"), "vector3", "جابه‌جایی نقطهٔ هدف", "Target offset", fsec("target")),
		fld(backingName("TurnSpeed"), "float", "سرعت چرخش (درجه در ثانیه)", "Turn speed (°/s)", fsec("target"), frange(0, 720), fdef(45.0), fhint("صفر یعنی فوری", "0 snaps at once")),
		fld(backingName("HoldPosTime"), "float", "ماندن روی جای هدف ازدست‌رفته (ثانیه)", "Hold after losing the target (s)", fsec("target"), frange(0, 5), fdef(0.0)),
	}
}

func traverseField() gField {
	return fld(backingName("Traverse"), "struct", "محدودهٔ چرخش", "Turn limits", fsec("traverse"), funity("AimTraverseConfig"), ffields(
		fld(backingName("YawLimit"), "float", "چرخش به چپ و راست (درجه)", "Yaw limit (°)", frange(0, 180), fdef(180.0)),
		fld(backingName("MaxElevation"), "float", "بالا رفتن (درجه)", "Max elevation (°)", frange(0, 90), fdef(90.0)),
		fld(backingName("MaxDepression"), "float", "پایین آمدن (درجه)", "Max depression (°)", frange(0, 90), fdef(90.0)),
	))
}

var aimSections = []gSection{{"target", txt("هدف‌گیری", "Targeting")}, {"traverse", txt("محدودهٔ چرخش", "Turn limits")}, {"reticle", txt("نشانه روی صفحه", "On-screen reticle")}, {"lock", txt("قفل نرم", "Soft lock")}}

func aimAIType() gType {
	return gType{Type: typeAimAI, Short: "AiAimConfig", Label: txt("نشانه‌گیری هوش مصنوعی", "AI aiming"), Sections: aimSections[:1], Fields: aimBaseFields()}
}

func aimAutoType() gType {
	f := append(aimBaseFields(), traverseField(),
		fld(backingName("Mode"), "enum", "حالت", "Mode", fsec("reticle"), fopts(autoAimModes...), funity("AutoAimMode"), fdef("HardLock")),
		fld(backingName("ReticleSpeed"), "float", "سرعت نشانه", "Reticle speed", fsec("reticle"), frange(1, 2000), fdef(600.0)),
		fld(backingName("SmoothTime"), "float", "نرمی حرکت (ثانیه)", "Smoothing (s)", fsec("reticle"), frange(0, 2), fdef(0.0)),
		fld(backingName("SwayAmount"), "float", "تاب خوردن", "Sway amount", fsec("reticle"), frange(0, 100), fdef(4.0)),
		fld(backingName("SwaySpeed"), "float", "سرعت تاب", "Sway speed", fsec("reticle"), frange(0, 20), fdef(1.5)),
		fld(backingName("ShakeAmount"), "float", "لرزش", "Shake amount", fsec("reticle"), frange(0, 50), fdef(2.0)),
		fld(backingName("ShakeSpeed"), "float", "سرعت لرزش", "Shake speed", fsec("reticle"), frange(0, 50), fdef(9.0)),
		fld(backingName("LockOnTime"), "float", "زمان قفل شدن (ثانیه)", "Lock-on time (s)", fsec("lock"), frange(0, 3), fdef(0.6)),
		fld(backingName("GracePeriod"), "float", "مهلت پس از خروج (ثانیه)", "Grace period (s)", fsec("lock"), frange(0, 3), fdef(0.0)),
		fld(backingName("EngageAngle"), "float", "زاویهٔ درگیر شدن (درجه)", "Engage angle (°)", fsec("lock"), frange(0, 90), fdef(15.0)),
	)
	return gType{Type: typeAimAuto, Short: "AutoAimConfig", Label: txt("نشانه‌گیری خودکار بازیکن", "Player auto aiming"), Sections: aimSections, Fields: f}
}

func aimManualType() gType {
	f := append(aimBaseFields(), traverseField(),
		fld(backingName("StickSensitivity"), "float", "حساسیت دسته", "Stick sensitivity", fsec("reticle"), frange(0, 3000), fdef(1000.0)),
		fld(backingName("ScreenMargin"), "float", "فاصله از لبهٔ صفحه", "Screen margin", fsec("reticle"), frange(0, 400), fdef(40.0)),
		fld(backingName("RecenterSpeed"), "float", "سرعت برگشت به وسط", "Recenter speed", fsec("reticle"), frange(0, 30), fdef(10.0)),
		fld(backingName("SwayAmount"), "float", "تاب خوردن", "Sway amount", fsec("reticle"), frange(0, 100), fdef(4.0)),
		fld(backingName("SwaySpeed"), "float", "سرعت تاب", "Sway speed", fsec("reticle"), frange(0, 20), fdef(1.5)),
		fld(backingName("ShakeAmount"), "float", "لرزش", "Shake amount", fsec("reticle"), frange(0, 50), fdef(2.0)),
		fld(backingName("ShakeSpeed"), "float", "سرعت لرزش", "Shake speed", fsec("reticle"), frange(0, 50), fdef(9.0)),
		fld(backingName("CameraOffset"), "vector3", "جای دوربین", "Camera offset", fsec("reticle")),
	)
	return gType{Type: typeAimManual, Short: "ManualAimConfig", Label: txt("نشانه‌گیری دستی بازیکن", "Player manual aiming"), Sections: []gSection{aimSections[0], aimSections[1], aimSections[2]}, Fields: f}
}

func (x *gIndex) linkShooting() {
	for _, t := range []string{typeGunVisual, typeGunAudio, typeShootAI, typeShootAuto, typeShootManual, typeAimAI, typeAimAuto, typeAimManual} {
		for _, e := range x.byType[t] {
			if len(x.carsOf[e.AssetID]) == 0 {
				x.addOwner(e.AssetID, e.AssetID)
			}
		}
	}
}

func shootKindOf(t string) (string, string) {
	for k, v := range shootKinds {
		if v == t {
			return "behaviour", k
		}
	}
	for k, v := range aimKinds {
		if v == t {
			return "aim", k
		}
	}
	return "", ""
}

func shootUsers(idx *gIndex, e *gEntry) []map[string]any {
	out := []map[string]any{}
	add := func(o *gEntry, kind string) {
		out = append(out, map[string]any{"assetId": o.AssetID, "name": o.Name, "kind": kind})
	}
	switch e.Type {
	case typeShootAI:
		for _, r := range idx.byType[typeAIRole] {
			if t := idx.ref(r.Data["shootingBehavior"]); t != nil && t.AssetID == e.AssetID {
				add(r, "role")
			}
		}
	case typeAimAI, typeAimAuto, typeAimManual:
		for _, t := range []string{typeShootAI, typeShootAuto, typeShootManual} {
			for _, b := range idx.byType[t] {
				if a := idx.ref(b.Data[backingName("AimConfig")]); a != nil && a.AssetID == e.AssetID {
					add(b, "behaviour")
				}
			}
		}
	case typeGunVisual, typeGunAudio:
		k := backingName("Visual")
		if e.Type == typeGunAudio {
			k = backingName("Audio")
		}
		for _, g := range idx.byType[typeGunConfig] {
			if a := idx.ref(g.Data[k]); a != nil && a.AssetID == e.AssetID {
				add(g, "gun")
			}
		}
	}
	sort.SliceStable(out, func(i, j int) bool { return naturalLess(strOf(out[i]["name"]), strOf(out[j]["name"])) })
	return out
}

func shootProblems(idx *gIndex, e *gEntry) []string {
	p := []string{}
	if k, _ := shootKindOf(e.Type); k == "behaviour" && idx.ref(e.Data[backingName("AimConfig")]) == nil {
		p = append(p, "aim")
	}
	if e.Type == typeShootAI {
		set := mapOf(e.Data[backingName("Settings")])
		for _, n := range []string{"DelayBeforeShoot", "SeamlessShootingTime", "DelayBetweenShoot", "DelayAfterFinalShoot"} {
			m := mapOf(set[backingName(n)])
			lo, ok1 := numberOf(m["Min"])
			hi, ok2 := numberOf(m["Max"])
			if ok1 && ok2 && lo > hi {
				p = append(p, "range")
				break
			}
		}
	}
	return p
}

func (s *service) gShooting(w http.ResponseWriter, r *http.Request) {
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
	stats := map[string]int{"behaviour": 0, "aim": 0, "unused": 0, "problems": 0, "pending": 0, "conflicts": 0}
	out := map[string]any{}
	for _, group := range []string{"behaviour", "aim"} {
		kinds := shootKinds
		if group == "aim" {
			kinds = aimKinds
		}
		items := []envItem{}
		for _, kind := range []string{"ai", "auto", "manual"} {
			for _, e := range idx.byType[kinds[kind]] {
				users := shootUsers(idx, e)
				it := envItem{AssetID: e.AssetID, Kind: kind, Name: e.Name, Folder: e.Folder, Extra: map[string]any{"users": len(users)}, Uses: []dialogueUse{}, Problems: shootProblems(idx, e)}
				if a := idx.ref(e.Data[backingName("AimConfig")]); a != nil {
					it.Extra["aim"], it.Extra["aimId"] = a.Name, a.AssetID
				}
				if group == "aim" {
					it.Extra["turn"], it.Extra["auto"] = e.Data[backingName("TurnSpeed")], e.Data[backingName("AutoTarget")]
				}
				it.storyState = stateOf([]string{e.AssetID})
				stats[group]++
				if len(users) == 0 && !(group == "behaviour" && kind != "ai") {
					stats["unused"]++
				}
				if len(it.Problems) > 0 {
					stats["problems"]++
				}
				stats["pending"] += it.Pending
				stats["conflicts"] += it.Conflicts
				items = append(items, it)
			}
		}
		out[group] = items
	}
	out["stats"] = stats
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

func (s *service) gShootingItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	group, kind := "", ""
	if e != nil {
		group, kind = shootKindOf(e.Type)
	}
	if group == "" {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	ids := []string{e.AssetID}
	aim := idx.ref(e.Data[backingName("AimConfig")])
	if group != "behaviour" {
		aim = nil
	} else if aim != nil {
		ids = append(ids, aim.AssetID)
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
	var av any
	if aim != nil {
		av = s.viewOf(aim, syncs[aim.AssetID], conf, cfg)
	}
	probs := shootProblems(idx, e)
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": weaponFamily.Key, "group": group, "kind": kind, "card": s.viewOf(e, syncs[e.AssetID], conf, cfg), "aim": av,
		"users": shootUsers(idx, e), "problems": probs, "conflicts": conf})
}
