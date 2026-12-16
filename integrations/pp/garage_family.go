package main

import (
	"context"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
)

type famSub struct {
	Kind  string
	Type  string
	Field string
}

type garageFamily struct {
	Key       string
	Card      string
	SetType   string
	IDField   string
	EnName    string
	FaName    string
	Settings  string
	Service   string
	Active    string
	Bought    string
	Slots     string
	Hidden    string
	Model     string
	NameField string
	Category  string
	Folder    string
	Subs      []famSub
	Types     []string
	Label     itemkinds.Text
	Short     string
	Coin      string
	Gem       string
	Level     string
}

var carFamily = garageFamily{Key: "car", Card: typeVehicleCard, SetType: typeSettings, IDField: "Id", EnName: "EnglishName", FaName: "Persianname", Settings: "vehicleSettings", Service: "serviceCard",
	Active: "activeItems", Bought: "boughtItems", Slots: "categoryUpgradeCustomizeItems", Hidden: "isHidden", Model: backingName("EcsVehiclePrefab"), NameField: backingName("CarName"),
	Category: "Vehicle", Folder: "Vehicle_", Short: "VehicleCard",
	Subs:  []famSub{{"performance", typePerformance, backingName("PerformanceConfig")}, {"consumption", typeConsumption, backingName("ConsumptionConfig")}, {"detach", typeDetach, backingName("PartDetachConfig")}, {"camera", typeCamera, "cameraSettings"}},
	Types: []string{typeVehicleCard, typeSettings, typePerformance, typeConsumption, typeService, typeDetach, typeCamera}, Label: txt("ماشین", "Car")}

var helicopterFamily = garageFamily{Key: "helicopter", Card: typeHelicopter, SetType: typeHeliSet, IDField: "id", EnName: "englishName", FaName: "persianName", Settings: "settings",
	Active: "activeItems", Bought: "boughtItems", Slots: "categoryUpgradeCustomizeItems", Model: "visualPrefab", NameField: "helicopterName",
	Category: "Helicopter", Folder: "Helicopter_", Short: "HelicopterCard",
	Subs:  []famSub{{"performance", typeHeliPerf, "performance"}, {"camera", typeCamera, "cameraSettings"}},
	Types: []string{typeHelicopter, typeHeliSet, typeHeliPerf}, Label: txt("هلی‌کوپتر", "Helicopter")}

var weaponFamily = garageFamily{Key: "weapon", Card: typeGunCard, SetType: typeGunConfig, IDField: "id", EnName: "englishName", FaName: "persianName", Settings: "config",
	Model: backingName("Visual"), NameField: backingName("GunNameEn"), Category: "Weapon", Folder: "Gun_", Short: "GunCard",
	Coin: "priceCoin", Gem: "unlockGemPrice", Level: "requiredLevel",
	Subs:  []famSub{{"visual", typeGunVisual, backingName("Visual")}, {"audio", typeGunAudio, backingName("Audio")}},
	Types: []string{typeGunCard, typeGunConfig, typeGunVisual, typeGunAudio, typeShootAI, typeShootAuto, typeShootManual, typeAimAI, typeAimAuto, typeAimManual}, Label: txt("سلاح", "Weapon")}

var garageFamilies = []*garageFamily{&carFamily, &helicopterFamily, &weaponFamily, &storyFamily, &poiFamily, &dialogueFamily, &environmentFamily, &aiFamily, &effectsFamily, &uiFamily, &coreFamily}

func (f *garageFamily) coinField() string  { return firstNonEmpty(f.Coin, "coin") }
func (f *garageFamily) gemField() string   { return firstNonEmpty(f.Gem, "unlockGem") }
func (f *garageFamily) levelField() string { return firstNonEmpty(f.Level, "unlockLevel") }
func (f *garageFamily) hasParts() bool     { return f.Slots != "" }

func familyOfType(t string) *garageFamily {
	for _, f := range garageFamilies {
		for _, x := range f.Types {
			if x == t {
				return f
			}
		}
	}
	return nil
}

func familyOfCard(t string) *garageFamily {
	for _, f := range garageFamilies {
		if f.Card == t {
			return f
		}
	}
	return nil
}

func familyByKey(k string) *garageFamily {
	if k == "" || k == "car" {
		return &carFamily
	}
	for _, f := range garageFamilies {
		if f.Key == k {
			return f
		}
	}
	return nil
}

func isVehicleCard(t string) bool { return familyOfCard(t) != nil }

func isSettingsType(t string) bool {
	for _, f := range garageFamilies {
		if f.SetType == t {
			return true
		}
	}
	return false
}

func (f *garageFamily) idOf(e *gEntry) string {
	if e == nil {
		return ""
	}
	return strOf(e.Data[f.IDField])
}

func (x *gIndex) cardsOf(f *garageFamily) []*gEntry { return x.byType[f.Card] }

func (x *gIndex) famOf(owner string) *garageFamily {
	if e := x.get(owner); e != nil {
		if f := familyOfCard(e.Type); f != nil {
			return f
		}
		if f := familyOfType(e.Type); f != nil && f.Card == "" {
			return f
		}
	}
	return nil
}

func (x *gIndex) inFamily(asset string, f *garageFamily) bool {
	if x.aiHeld(asset) {
		return f == &aiFamily
	}
	for _, o := range x.carsOf[asset] {
		if fo := x.famOf(o); fo == f {
			return true
		}
	}
	if e := x.get(asset); e != nil && familyOfType(e.Type) == f {
		return true
	}
	return false
}

func helicopterCardType() gType {
	return gType{Type: typeHelicopter, Short: "HelicopterCard", Label: txt("کارت هلی‌کوپتر", "Helicopter card"), IDField: "id",
		Sections: []gSection{{"identity", txt("شناسه و نام", "Identity")}, {"sale", txt("فروش و باز شدن", "Sale and unlock")}, {"links", txt("کارت‌های وصل", "Linked cards")}},
		Fields: []gField{
			fld("id", "string", "شناسه", "Id", fsec("identity"), freq(), fhint("فقط هنگام ساخت عوض می‌شود", "Set only when the helicopter is made")),
			fld("englishName", "string", "نام انگلیسی", "English name", fsec("identity")),
			fld("persianName", "string", "نام فارسی", "Persian name", fsec("identity")),
			fld("coin", "int", "قیمت (سکه)", "Price (coin)", fsec("sale"), fdef(0.0)),
			fld("unlockGem", "int", "جم برای باز کردن زودتر", "Gems to unlock early", fsec("sale"), fdef(0.0), fhint("صفر یعنی باز کردن رایگان", "0 means the unlock is free")),
			fld("unlockLevel", "int", "سطح باز شدن", "Unlock level", fsec("sale"), fmin(1), fdef(1.0), fhint("سطح بازیکن برای خرید بدون باز کردن با جم", "Player level to buy it without a gem unlock")),
			fld("description", "text", "توضیح", "Description", fsec("identity")),
			fld("logo", "object", "لوگو", "Logo", fsec("identity"), funity("Sprite")),
			fld("settings", "ref", "تنظیم هلی‌کوپتر", "Helicopter settings", fsec("links"), fref(typeHeliSet), funity("HelicopterSettings")),
			fld("activeItems", "ref", "قطعه‌های نصب‌شده", "Fitted parts", fsec("links"), fref(typeCollection), funity("AssetCollectionCard"), fhint("مجموعهٔ خود این هلی‌کوپتر؛ با کارت دیگری مشترک نمی‌شود", "This helicopter's own collection, never shared")),
			fld("boughtItems", "ref", "قطعه‌های خریده‌شده", "Bought parts", fsec("links"), fref(typeCollection), funity("AssetCollectionCard")),
			fld("categoryUpgradeCustomizeItems", "list", "اسلات‌ها", "Slots", fsec("links"), funity("AssetCollectionCard[]"), fof(fld("", "ref", "اسلات", "Slot", fref(typeCollection), funity("AssetCollectionCard")))),
		}}
}

func cameraType() gType {
	prof := func(name, fa, en, sec string) gField {
		return fld(name, "struct", fa, en, fsec(sec), funity("VehicleCameraProfile"), ffields(cameraProfileFields()...))
	}
	return gType{Type: typeCamera, Short: "VehicleCameraSettings", Label: txt("تنظیم دوربین", "Camera settings"),
		Sections: []gSection{{"follow", txt("دوربین دنبال‌کننده", "Follow camera")}, {"tps", txt("دوربین سوم‌شخص", "Third person camera")}, {"fps", txt("دوربین اول‌شخص", "First person camera")},
			{"landing", txt("دنده‌عقب، فرود و برخورد", "Reverse, landing and collision")}},
		Fields: []gField{
			prof("follow", "دوربین دنبال‌کننده", "Follow camera", "follow"),
			prof("tps", "دوربین سوم‌شخص", "Third person camera", "tps"),
			prof("fps", "دوربین اول‌شخص", "First person camera", "fps"),
			fld("reverseSpeedRatio", "float", "سرعت دوربین در دنده‌عقب", "Reverse speed ratio", fsec("landing"), frange(0, 1), fdef(0.7)),
			fld("landingMinSpeed", "float", "کمترین سرعت فرود", "Landing min speed", fsec("landing"), fmin(0), fdef(2.0)),
			fld("landingMaxSpeed", "float", "بیشترین سرعت فرود", "Landing max speed", fsec("landing"), fmin(0), fdef(12.0)),
			fld("landingMaxIntensity", "float", "بیشترین لرزش فرود", "Landing max shake", fsec("landing"), fmin(0), fdef(0.35)),
			fld("landingShakeSeconds", "float", "مدت لرزش فرود (ثانیه)", "Landing shake (s)", fsec("landing"), fmin(0), fdef(0.25)),
			fld("collisionShakeSeconds", "float", "مدت لرزش برخورد (ثانیه)", "Collision shake (s)", fsec("landing"), fmin(0), fdef(0.25)),
		}}
}

func cameraProfileFields() []gField {
	return []gField{
		fld("bindingMode", "int", "حالت اتصال", "Binding mode", frange(0, 5), fdef(1.0)),
		fld("rotationDamping", "vector3", "میرایی چرخش", "Rotation damping"),
		fld("positionDamping", "vector3", "میرایی جابه‌جایی", "Position damping"),
		fld("followOffset", "vector3", "فاصلهٔ دوربین", "Follow offset"),
		fld("lookOffset", "vector3", "فاصلهٔ نقطهٔ نگاه", "Look offset"),
		fld("lookDamping", "vector2", "میرایی نگاه", "Look damping"),
		fld("rotateWithFollowTargetDamping", "float", "میرایی چرخش با هدف", "Rotate with target damping", fmin(0), fdef(1.0)),
		fld("driftRotationAngle", "float", "زاویهٔ چرخش در دریفت", "Drift rotation angle", fmin(0), fdef(0.0)),
		fld("driftLerpStrength", "float", "جابه‌جایی در دریفت", "Drift movement", fmin(0), fdef(2.0)),
		fld("maxCollisionShakeIntensity", "float", "بیشینهٔ لرزش برخورد", "Max collision shake", fmin(0), fdef(0.0)),
		fld("handheldVibrationMultiplier", "float", "ضریب لرزش دستی", "Handheld vibration multiplier", fmin(0), fdef(1.0)),
	}
}

var camStates = []string{"None", "TPS", "FPS", "Follow", "Reverse", "DirectorAutomatic", "DirectorManual", "CutScene"}

func heliSettingsType() gType {
	obj := func(name, fa, en, unity, sec string) gField {
		return fld(name, "object", fa, en, fsec(sec), funity(unity))
	}
	return gType{Type: typeHeliSet, Short: "HelicopterSettings", Label: txt("تنظیم هلی‌کوپتر", "Helicopter settings"),
		Sections: []gSection{{"main", txt("نام و مدل", "Name and model")}, {"camera", txt("دوربین", "Camera")}, {"sound", txt("صدا", "Sound")}, {"guns", txt("سلاح", "Guns")}, {"links", txt("کارت‌های وصل", "Linked cards")}},
		Fields: []gField{
			fld("helicopterName", "string", "نام در صحنه", "Name in the scene", fsec("main"), fhint("خالی یعنی نام فایل", "Empty uses the asset name")),
			fld("performance", "ref", "عملکرد", "Performance", fsec("links"), fref(typeHeliPerf), funity("HelicopterPerformance")),
			obj("visualPrefab", "مدل (پریفب)", "Model (prefab)", "GameObject", "main"),
			obj("bodyMaterial", "متریال بدنه", "Body material", "Material", "main"),
			fld("gunMountName", "string", "نام جای سلاح در مدل", "Gun mount name", fsec("main"), fdef("Chopper_AS-350_Gun")),
			fld("cameraSettings", "ref", "تنظیم دوربین", "Camera settings", fsec("camera"), fref(typeCamera), funity("VehicleCameraSettings")),
			fld("startCamera", "enum", "دوربین شروع", "Start camera", fsec("camera"), fopts(camStates...), funity("UCamStates"), fdef("TPS")),
			fld("arrivalCamera", "struct", "دوربین رسیدن", "Arrival camera", fsec("camera"), funity("VehicleCameraProfile"), ffields(cameraProfileFields()...)),
			obj("mapIconPreset", "آیکون نقشه", "Map icon", "MapItemIconPreset", "main"),
			obj("rotorLoop", "صدای ملخ", "Rotor loop", "AudioClip", "sound"),
			fld("rotorVolume", "float", "بلندی صدای ملخ", "Rotor volume", fsec("sound"), frange(0, 1), fdef(1.0)),
			fld("climbPitch", "float", "زیر و بمی در بالاترین ارتفاع", "Pitch at the top altitude", fsec("sound"), fmin(0.1), fdef(1.3)),
			obj("playerGun", "سلاح بازیکن", "Player gun", "GunConfig", "guns"),
			obj("aiGun", "سلاح در نقش نیروی کمکی", "Gun as AI backup", "GunConfig", "guns"),
			obj("aiShootingBehaviour", "رفتار تیراندازی کمکی", "AI shooting behaviour", "ShootingBehaviourBase", "guns"),
		}}
}

func heliPerformanceType() gType {
	f := func(name, fa, en, sec string, opts ...fopt) gField {
		return fld(name, "float", fa, en, append([]fopt{fsec(sec)}, opts...)...)
	}
	return gType{Type: typeHeliPerf, Short: "HelicopterPerformance", Label: txt("عملکرد هلی‌کوپتر", "Helicopter performance"),
		Sections: []gSection{{"flight", txt("پرواز", "Flight")}, {"maneuver", txt("مانور", "Maneuver")}, {"altitude", txt("ارتفاع", "Altitude")}, {"ground", txt("زمین", "Ground")},
			{"chase", txt("تعقیب", "Chase")}, {"look", txt("نگاه به هدف", "Look at")}, {"arrival", txt("رسیدن", "Arrival")}, {"health", txt("سلامت و برخورد", "Health")},
			{"tilt", txt("کج شدن", "Tilt")}, {"hover", txt("درجا ماندن", "Hover")}},
		Fields: []gField{
			f("forwardSpeedKmh", "سرعت بیشینه رو به جلو (کیلومتر)", "Forward top speed (km/h)", "flight", fmin(0), fdef(120.0)),
			f("backwardSpeedKmh", "سرعت بیشینه رو به عقب (کیلومتر)", "Backward top speed (km/h)", "flight", fmin(0), fdef(40.0)),
			f("sideSpeedKmh", "سرعت بیشینه به پهلو (کیلومتر)", "Side top speed (km/h)", "flight", fmin(0), fdef(50.0)),
			f("acceleration", "شتاب", "Acceleration", "flight", fmin(0.01), fdef(10.0)),
			f("deceleration", "کم کردن سرعت", "Deceleration", "flight", fmin(0.01), fdef(8.0)),
			f("sideDeceleration", "کم کردن سرعت پهلو", "Side deceleration", "flight", fmin(0.01), fdef(5.0)),
			f("turnSpeed", "سرعت چرخش (درجه در ثانیه)", "Turn speed (deg/s)", "flight", fmin(1), fdef(90.0)),
			f("brakeDistance", "فاصلهٔ شروع ترمز", "Brake distance", "flight", fmin(0.01), fdef(40.0)),
			f("nodeReachRadius", "شعاع رسیدن به نقطهٔ مسیر", "Node reach radius", "flight", fmin(1), fdef(20.0)),
			f("maneuverScale", "ضریب مانور", "Maneuver scale", "maneuver", fmin(0.1), fdef(1.0)),
			f("autoMinAltitude", "کمترین ارتفاع (خودکار)", "Lowest altitude (auto)", "altitude", fmin(0), fdef(15.0)),
			f("autoMaxAltitude", "بیشترین ارتفاع (خودکار)", "Highest altitude (auto)", "altitude", fmin(0), fdef(40.0)),
			f("manualMinAltitude", "کمترین ارتفاع (دستی)", "Lowest altitude (manual)", "altitude", fmin(0), fdef(15.0)),
			f("manualMaxAltitude", "بیشترین ارتفاع (دستی)", "Highest altitude (manual)", "altitude", fmin(0), fdef(40.0)),
			f("climbSpeed", "سرعت بالا رفتن", "Climb speed", "altitude", fmin(0), fdef(4.0)),
			f("descendSpeed", "سرعت پایین آمدن", "Descend speed", "altitude", fmin(0), fdef(8.0)),
			f("landingHeight", "فاصله از زمین هنگام نشستن", "Landing height", "altitude", fmin(0), fdef(0.5)),
			f("groundCheckInterval", "فاصلهٔ بررسی زمین (ثانیه)", "Ground check interval (s)", "ground", fmin(0.01), fdef(0.1)),
			f("followRange", "فاصلهٔ شروع دنبال کردن", "Follow range", "chase", fmin(1), fdef(70.0)),
			f("followDistance", "فاصله پشت ماشین", "Follow distance", "chase", fmin(0), fdef(25.0)),
			f("stoppedSpeedKmh", "سرعت ایستاده (کیلومتر)", "Stopped speed (km/h)", "chase", fmin(0), fdef(10.0)),
			f("pathRebuildDistance", "فاصلهٔ ساختن دوبارهٔ مسیر", "Path rebuild distance", "chase", fmin(1), fdef(30.0)),
			f("approachBraking", "سهم ترمز هنگام نزدیک شدن", "Approach braking", "chase", frange(0.1, 1), fdef(0.5)),
			f("lookAtSpeed", "سرعت نگاه به هدف", "Look at speed", "look", fmin(0.1), fdef(2.0)),
			f("maxLookPitch", "بیشترین زاویهٔ نگاه بالا و پایین", "Max look pitch", "look", frange(0, 60), fdef(20.0)),
			f("orbitRadius", "شعاع دور زدن", "Orbit radius", "arrival", fmin(1), fdef(25.0)),
			f("orbitSpeedKmh", "سرعت دور زدن (کیلومتر)", "Orbit speed (km/h)", "arrival", fmin(0), fdef(45.0)),
			f("maxHealth", "سلامت بیشینه", "Max health", "health", fmin(1), fdef(300.0)),
			f("bodyPowerPercent", "قدرت بدنه (درصد)", "Body power (%)", "health", frange(0, 100), fdef(0.0)),
			f("antiBulletPercent", "ضد گلوله (درصد)", "Anti bullet (%)", "health", frange(0, 100), fdef(0.0)),
			f("crashProbeDistance", "فاصلهٔ برخورد با ساختمان", "Crash probe distance", "health", fmin(0.5), fdef(6.0)),
			f("crashDamage", "آسیب برخورد", "Crash damage", "health", fmin(0), fdef(25.0)),
			f("crashCooldown", "فاصلهٔ بین دو آسیب (ثانیه)", "Crash cooldown (s)", "health", fmin(0.01), fdef(1.0)),
			f("crashSpeedKmh", "سرعت بعد از برخورد (کیلومتر)", "Speed after a crash (km/h)", "health", fmin(0), fdef(5.0)),
			f("severeImpactSpeed", "سرعت فرود سخت", "Hard landing speed", "health", fmin(0), fdef(7.0)),
			f("hardLandingDamage", "آسیب فرود سخت", "Hard landing damage", "health", fmin(0), fdef(50.0)),
			f("maxPitch", "بیشترین کج شدن جلو و عقب", "Max pitch", "tilt", fdef(12.0)),
			f("maxBank", "بیشترین کج شدن به پهلو", "Max bank", "tilt", fdef(25.0)),
			f("tiltSpeed", "سرعت کج شدن", "Tilt speed", "tilt", fmin(0), fdef(3.0)),
			f("hoverBobAmplitude", "بالا و پایین رفتن درجا", "Hover bob amplitude", "hover", fmin(0), fdef(0.5)),
			f("hoverBobPeriod", "زمان یک دور بالا و پایین (ثانیه)", "Hover bob period (s)", "hover", fmin(0.1), fdef(3.0)),
			f("hoverBobMaxSpeedKmh", "بیشترین سرعت با حرکت درجا (کیلومتر)", "Top speed while bobbing (km/h)", "hover", fmin(0), fdef(10.0)),
		}}
}

func (x *gIndex) familyKey(id, typ, folder string) string {
	if x.aiHeld(id) {
		return aiFamily.Key
	}
	if f := familyOfType(typ); f != nil {
		return f.Key
	}
	keys := map[string]bool{}
	for _, o := range x.carsOf[id] {
		if f := x.famOf(o); f != nil {
			keys[f.Key] = true
		}
	}
	if len(keys) == 1 {
		for k := range keys {
			return k
		}
	}
	if len(keys) > 1 {
		return ""
	}
	for _, f := range garageFamilies {
		if vehicleFolderOf(folder, f) != "" {
			return f.Key
		}
	}
	return ""
}

const typeMissionHeli = "Missions.MissionHelicopterSettingsCard"

func (s *service) heliMissions(ctx context.Context, card *gEntry) []map[string]any {
	out := []map[string]any{}
	rows, err := s.db.QueryContext(ctx, `SELECT asset_id, name, folder, data::text FROM assets_entry WHERE type=$1 ORDER BY name LIMIT 500`, typeMissionHeli)
	if err != nil {
		return out
	}
	defer rows.Close()
	hit := func(v any) bool {
		if refID(v) == card.AssetID {
			return true
		}
		if m := mapOf(v); m != nil && card.SourceGUID != "" {
			g, _, _ := strings.Cut(strOf(m["$object"]), ":")
			return g == card.SourceGUID
		}
		return false
	}
	for rows.Next() {
		var id, name, folder, raw string
		if err := rows.Scan(&id, &name, &folder, &raw); err != nil {
			return out
		}
		d, err := decodeDoc([]byte(raw))
		if err != nil {
			continue
		}
		role := ""
		accepted := listOf(d["acceptedHelicopters"])
		for _, v := range accepted {
			if hit(v) {
				role = "accepted"
			}
		}
		if role == "" && len(accepted) == 0 {
			role = "any"
		}
		for _, v := range listOf(d["excludedHelicopters"]) {
			if hit(v) {
				role = "excluded"
			}
		}
		if role == "" {
			continue
		}
		out = append(out, map[string]any{"assetId": id, "name": name, "folder": folder, "role": role, "manualControl": d["manualControl"] == true})
	}
	return out
}

var gunClasses = []string{"Handgun", "MachineGun", "HeavyMachineGun", "Shotgun"}

var gunStats = []struct {
	Key, Field, Fa, En string
}{
	{"power", "Power", "قدرت", "Power"},
	{"rate", "RateOfFire", "سرعت شلیک", "Rate of fire"},
	{"magazine", "MagazineCapacity", "گنجایش خشاب", "Magazine"},
	{"range", "EffectiveRange", "برد", "Range"},
	{"reload", "ReloadTime", "زمان پر کردن", "Reload time"},
}

func gunCardType() gType {
	return gType{Type: typeGunCard, Short: "GunCard", Label: txt("کارت سلاح", "Gun card"), IDField: "id",
		Sections: []gSection{{"identity", txt("شناسه و نام", "Identity")}, {"sale", txt("فروش و باز شدن", "Sale and unlock")}, {"links", txt("کارت‌های وصل", "Linked cards")}},
		Fields: []gField{
			fld("id", "string", "شناسه", "Id", fsec("identity"), freq(), fhint("فقط هنگام ساخت عوض می‌شود", "Set only when the weapon is made")),
			fld("englishName", "string", "نام انگلیسی", "English name", fsec("identity")),
			fld("persianName", "string", "نام فارسی", "Persian name", fsec("identity")),
			fld("description", "text", "توضیح", "Description", fsec("identity")),
			fld("logo", "object", "لوگو", "Logo", fsec("identity"), funity("Sprite")),
			fld("cover", "object", "کاور", "Cover", fsec("identity"), funity("Texture2D")),
			fld("priceCoin", "int", "قیمت (سکه)", "Price (coin)", fsec("sale"), fmin(0), fdef(0.0)),
			fld("unlockGemPrice", "int", "جم برای باز کردن زودتر", "Gems to unlock early", fsec("sale"), fmin(0), fdef(0.0), fhint("صفر یعنی باز کردن رایگان", "0 means the unlock is free")),
			fld("requiredLevel", "int", "سطح باز شدن", "Unlock level", fsec("sale"), fmin(1), fdef(1.0), fhint("سطح بازیکن برای خرید بدون باز کردن با جم", "Player level to buy it without a gem unlock")),
			fld("config", "ref", "تنظیم سلاح", "Gun config", fsec("links"), fref(typeGunConfig), funity("GunConfig")),
		}}
}

func gunLadderField(name, fa, en string) gField {
	return fld(backingName(name), "struct", fa, en, fsec("stats"), funity("GunUpgradeStat"), ffields(
		fld("values", "list", "مقدارهای قدیمی", "Legacy values", fhint("فقط وقتی پله‌ای نیست خوانده می‌شود", "Read only when there are no steps"), funity("float[]"), fof(fld("", "float", "مقدار", "Value", fmin(0)))),
		fld("steps", "list", "پله‌های ارتقا", "Upgrade steps", funity("GunUpgradeStep[]"), fof(fld("", "struct", "پله", "Step", funity("GunUpgradeStep"), ffields(
			fld("value", "float", "مقدار", "Value", fmin(0), fdef(0.0)),
			fld("coinPrice", "int", "قیمت (سکه)", "Price (coin)", fmin(0), fdef(0.0)),
		)))),
	))
}

func gunConfigType() gType {
	stats := []gField{}
	for _, s := range gunStats {
		stats = append(stats, gunLadderField(s.Field, s.Fa, s.En))
	}
	stats = append(stats, fld(backingName("ReloadMinFraction"), "float", "کمترین بخش خشاب برای پر کردن", "Reload min fraction", frange(0, 1), fdef(0.5)))
	return gType{Type: typeGunConfig, Short: "GunConfig", Label: txt("تنظیم سلاح", "Gun config"),
		Sections: []gSection{{"main", txt("نام و نوع", "Name and class")}, {"stats", txt("ویژگی‌ها و ارتقا", "Stats and upgrades")}, {"look", txt("ظاهر و صدا", "Look and sound")}},
		Fields: []gField{
			fld("gunClass", "enum", "نوع سلاح", "Gun class", fsec("main"), fopts(gunClasses...), funity("GunClass"), fdef("Handgun")),
			fld(backingName("GunNameEn"), "string", "نام انگلیسی در بازی", "English name in game", fsec("main")),
			fld(backingName("GunNameFa"), "string", "نام فارسی در بازی", "Persian name in game", fsec("main")),
			fld(backingName("Setting"), "struct", "ویژگی‌ها", "Settings", fsec("stats"), funity("GunSettingConfig"), ffields(stats...)),
			fld(backingName("Visual"), "ref", "ظاهر", "Look", fsec("look"), fref(typeGunVisual), funity("GunVisualConfig")),
			fld(backingName("Audio"), "ref", "صدا", "Sound", fsec("look"), fref(typeGunAudio), funity("GunAudioConfig")),
		}}
}

type gunStat struct {
	Base   float64 `json:"base"`
	Max    float64 `json:"max"`
	Levels int     `json:"levels"`
	Cost   int64   `json:"cost"`
}

type gunSummary struct {
	Class string             `json:"class"`
	Stats map[string]gunStat `json:"stats"`
	Cost  int64              `json:"cost"`
}

func gunLadder(v any) gunStat {
	m := mapOf(v)
	steps := listOf(m["steps"])
	out := gunStat{}
	if len(steps) == 0 {
		vals := listOf(m["values"])
		for i, x := range vals {
			n, _ := numberOf(x)
			if i == 0 {
				out.Base = n
			}
			out.Max = n
		}
		if len(vals) > 0 {
			out.Levels = len(vals) - 1
		}
		return out
	}
	for i, x := range steps {
		st := mapOf(x)
		n, _ := numberOf(st["value"])
		c, _ := numberOf(st["coinPrice"])
		if i == 0 {
			out.Base = n
		}
		out.Max = n
		out.Cost += int64(c)
	}
	out.Levels = len(steps) - 1
	return out
}

func gunSummaryOf(cfg map[string]any) *gunSummary {
	g := &gunSummary{Class: enumName(cfg["gunClass"], gunClasses), Stats: map[string]gunStat{}}
	set := mapOf(cfg[backingName("Setting")])
	for _, s := range gunStats {
		st := gunLadder(set[backingName(s.Field)])
		g.Stats[s.Key] = st
		g.Cost += st.Cost
	}
	return g
}
