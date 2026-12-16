package main

import (
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeAICar        = "VehicleAI.VehicleConfig"
	typeAIRole       = "VehicleAI.Cards.VehicleAIConfig"
	typeAIDrive      = "AISettingsSO"
	typeFreeRide     = "FreeRide.FreeRideMissionConfig"
	typeFreeRideRepo = "FreeRide.FreeRideMissionRepository"
)

var aiFamily = garageFamily{Key: "ai", Short: "VehicleConfig", Label: txt("ماشین‌های هوش مصنوعی", "AI cars"),
	Types: []string{typeAICar, typeAIRole, typeAIDrive, typeFreeRide, typeFreeRideRepo}}

var aiRoles = []string{"Target", "Capture", "EscortEnemy", "EscortFriend", "Pursuit", "Backup", "Traffic"}
var aiStartModes = []string{"DriveImmediately", "WaitStopped", "CruiseUntilPlayer"}
var aiEndModes = []string{"FullStop", "SlowDownOnly", "KeepSpeedImpact"}
var aiDeathModes = []string{"None", "Disable", "Destroy"}
var aiShooting = []string{"Random", "Order"}
var missionTargetTypes = []string{"Transform", "Health", "Position", "VehicleConfig"}
var roadBits = []gBit{{"Main", 1}, {"Detour", 2}, {"OffRoad", 4}}
var worldTagBits = []gBit{{"Player", 1}, {"EnemyCapture", 2}, {"EnemyEscort", 4}, {"EnemyPursuit", 8}, {"Backup", 16}, {"Traffic", 32}, {"EscortFriend", 64}, {"Obstacle", 128},
	{"Road", 256}, {"Terrain", 512}, {"Non", 1024}, {"Bonus", 2048}}

func aiEnumName(v any, opts []string) string {
	if n, ok := numberOf(v); ok && n == float64(int(n)) && int(n) >= 0 && int(n) < len(opts) {
		if _, isStr := v.(string); !isStr {
			return opts[int(n)]
		}
	}
	return strOf(v)
}

func flagsField(name, fa, en, unity string, bits []gBit, opts ...fopt) gField {
	f := fld(name, "flags", fa, en, append([]fopt{funity(unity)}, opts...)...)
	f.Bits = bits
	return f
}

var unityLayers = []gBit{{"Default", 1}, {"TransparentFX", 2}, {"Ignore Raycast", 4}, {"Water", 16}, {"UI", 32}, {"Obstacle", 64}, {"Ground", 128}}

func layerMaskField(name, fa, en string, opts ...fopt) gField {
	f := fld(name, "layermask", fa, en, append([]fopt{funity("LayerMask")}, opts...)...)
	f.Bits = unityLayers
	return f
}

func missionTargetsField() gField {
	return fld("Targets", "list", "هدف‌ها", "Targets", fsec("main"), funity("List<MissionTarget>"), fof(fld("", "struct", "هدف", "Target", funity("MissionTarget"), ffields(
		fld(backingName("MissionType"), "enum", "نوع هدف", "Target type", fopts(missionTargetTypes...), funity("MissionTargetType"), fdef("Transform")),
		fld("SceneRef", "struct", "نقطه در صحنه", "Point in the scene", funity("SceneIdReference"), ffields(fld("id", "string", "شناسه در صحنه", "Scene id"))),
		fld(backingName("Position"), "vector3", "جای ثابت", "Fixed position"),
		fld(backingName("VehicleConfiguration"), "ref", "ماشین هوش مصنوعی", "AI car", fref(typeAICar), funity("VehicleConfig")),
	))))
}

func aiCarType() gType {
	ai := func(name, typ, fa, en string, opts ...fopt) gField { return fld(name, typ, fa, en, opts...) }
	return gType{Type: typeAICar, Short: "VehicleConfig", Label: txt("ماشین هوش مصنوعی", "AI car"),
		Sections: []gSection{{"links", txt("ماشین، نقش و رانندگی", "Car, role and driving")}, {"drive", txt("رانندگی", "Driving")}, {"body", txt("بدنه و آسیب", "Body and damage")},
			{"mission", txt("رفتار در مأموریت", "Mission behaviour")}, {"getaway", txt("فرار", "Getaway")}, {"show", txt("نمایش و افکت", "Display and effects")}},
		Fields: []gField{
			fld("vehicleSetting", "ref", "تنظیم ماشین", "Car settings", fsec("links"), fref(typeSettings), funity("VehicleSettings"), fhint("مدل و فیزیک ماشین از همین تنظیم خوانده می‌شود", "The car model and physics come from these settings")),
			fld("visualParts", "ref", "قطعه‌های ظاهری", "Visual parts", fsec("links"), fref(typeCollection), funity("AssetCollectionCard")),
			fld("vehicleAIConfig", "ref", "نقش", "Role", fsec("links"), fref(typeAIRole), funity("VehicleAIConfig")),
			fld("driveSettings", "ref", "تنظیم رانندگی", "Drive settings", fsec("links"), fref(typeAIDrive), funity("AISettingsSO"), fhint("خالی یعنی همان تنظیم پیش‌فرض بازی", "Empty keeps the game default")),
			fld("aiConfig", "struct", "رانندگی", "Driving", fsec("drive"), funity("AIConfig"), ffields(
				ai("speedMax", "float", "بیشترین سرعت (کیلومتر)", "Top speed (km/h)", fmin(0), fdef(180.0)),
				ai("acceleration", "float", "شتاب", "Acceleration", fmin(0), fdef(1.0)),
				ai("speedMultiplier", "float", "ضریب سرعت", "Speed multiplier", fmin(0), fdef(1.0)),
				ai("handling", "float", "فرمان‌پذیری", "Handling", frange(0, 1), fdef(1.0)),
				ai("overtake", "float", "سبقت", "Overtaking", frange(0, 1), fdef(0.5)),
				ai("wildness", "float", "بی‌پروایی", "Wildness", frange(0, 1), fdef(0.5)),
				ai("stuckEnterTimer", "float", "گیر افتادن بعد از (ثانیه)", "Stuck after (s)", fmin(0), fdef(3.0)),
				ai("findBarrierGaps", "bool", "پیدا کردن راه از کنار مانع", "Find gaps in barriers", fdef(true)),
				ai("checkNextNodeAvailable", "bool", "اول رسیدن به پیچ", "Reach the corner first", fdef(true)),
				ai("narrowStreetHandling", "bool", "رانندگی در کوچهٔ تنگ", "Narrow street handling", fdef(true)),
				ai("offroadPerformance", "float", "توان بیرون از جاده", "Off-road performance", frange(0.1, 1), fdef(0.85)),
				ai("escapeSpeedCurve", "curve", "سرعت فرار بر حسب فاصله", "Escape speed by distance"),
				ai("chaseSpeedCurve", "curve", "سرعت تعقیب بر حسب فاصله", "Chase speed by distance"),
				ai("bodyPower", "struct", "بدنه", "Body", funity("BodyPower"), ffields(
					ai("health", "float", "جان", "Health", fmin(0), fdef(100.0)),
					ai("powerAttackPercent", "float", "قدرت ضربه (درصد)", "Ram power (%)", frange(0, 100), fdef(100.0)),
					ai("selfDefensePercent", "float", "مقاومت در برخورد (درصد)", "Crash resistance (%)", frange(0, 100), fdef(0.0)),
					ai("antiBulletPercent", "float", "ضد گلوله (درصد)", "Bulletproof (%)", frange(0, 100), fdef(0.0)),
					ai("deathMode", "enum", "بعد از نابودی", "On death", fopts(aiDeathModes...), funity("DeathMode"), fdef("None")),
				)),
				ai("missionBehavior", "struct", "رفتار در مأموریت", "Mission behaviour", funity("AIMissionBehavior"), ffields(
					ai("startMode", "enum", "شروع", "Start", fopts(aiStartModes...), funity("AIStartMode"), fdef("DriveImmediately")),
					ai("cruiseSpeedKmh", "float", "سرعت گشت (کیلومتر)", "Cruise speed (km/h)", fmin(0), fdef(40.0)),
					ai("startTriggerDistance", "float", "شروع در این فاصله (متر)", "Start within (m)", fmin(0), fdef(0.0), fhint("صفر یعنی اولین بار که بازیکن را ببیند", "0 means the first time it sees the player")),
					ai("seenZone", "float", "دیدن بازیکن (متر)", "Sees the player within (m)", fmin(0), fdef(80.0)),
					ai("escapeZone", "float", "فرار موفق (متر)", "Escaped beyond (m)", fmin(0), fdef(300.0)),
					ai("seenNeedsLineOfSight", "bool", "دیدن فقط با دید مستقیم", "Needs line of sight", fdef(true)),
					ai("endBehavior", "enum", "در آخرین هدف", "At the last target", fopts(aiEndModes...), funity("AIEndBehavior"), fdef("FullStop")),
					ai("slowDownSpeedKmh", "float", "سرعت آهسته (کیلومتر)", "Slow-down speed (km/h)", fmin(0), fdef(20.0)),
				)),
				ai("getaway", "struct", "فرار", "Getaway", funity("AIGetaway"), ffields(
					ai("speedMultiplier", "float", "ضریب سرعت", "Speed multiplier", fmin(1), fdef(1.3)),
					ai("accelerationMultiplier", "float", "ضریب شتاب", "Acceleration multiplier", fmin(1), fdef(1.5)),
					ai("wildness", "float", "بی‌پروایی", "Wildness", frange(0, 1), fdef(1.0)),
					ai("overtake", "float", "سبقت", "Overtaking", frange(0, 1), fdef(1.0)),
					ai("handling", "float", "فرمان‌پذیری", "Handling", frange(0, 1), fdef(1.0)),
				)),
			)),
			fld("showGpsArrow", "bool", "فلش مسیریاب", "GPS arrow", fsec("show"), fdef(true)),
			fld("showHealthBar", "bool", "نوار جان", "Health bar", fsec("show"), fdef(true)),
			fld("locatorArrow", "bool", "فلش نشانگر", "Locator arrow", fsec("show"), fdef(true)),
			fld("mapIconPreset", "object", "نشان روی نقشه", "Map icon", fsec("show"), funity("MapItemIconPreset")),
			fld("damageVisual", "bool", "نمایش آسیب", "Damage visual", fsec("body"), fdef(false)),
			fld("cleanlinessVisual", "bool", "نمایش کثیفی", "Dirt visual", fsec("body"), fdef(false)),
			fld("spawnCleanlinessPercent", "float", "تمیزی اول کار (درصد)", "Cleanliness at spawn (%)", fsec("body"), frange(0, 100), fdef(100.0)),
			fld("partDetach", "bool", "جدا شدن قطعه", "Part detach", fsec("body"), fdef(false)),
			fld("killAllChildrenByDeath", "bool", "نابودی همراهان با این ماشین", "Followers die with it", fsec("body"), fdef(false)),
			fld("childrenDeathDependency", "bool", "وابستگی همراهان", "Followers depend on it", fsec("body"), fdef(false)),
			fld("tireEffect", "bool", "افکت لاستیک", "Tyre effect", fsec("show"), fdef(false)),
			fld("wheelSkid", "bool", "رد ترمز", "Skid marks", fsec("show"), fdef(false)),
			fld("collisionEffect", "bool", "افکت برخورد", "Collision effect", fsec("show"), fdef(false)),
			fld("scrapeEffect", "bool", "افکت ساییدگی", "Scrape effect", fsec("show"), fdef(false)),
			fld("damageEffect", "bool", "افکت آسیب", "Damage effect", fsec("show"), fdef(false)),
			fld("glowLights", "bool", "چراغ‌های روشن", "Glow lights", fsec("show"), fdef(false)),
			fld("headlight", "bool", "چراغ جلو", "Headlight", fsec("show"), fdef(false)),
			fld("recordPathHistory", "bool", "ثبت مسیر برای دنباله‌روها", "Record path for followers", fsec("mission"), fdef(true), fhint("برای ترافیک خاموش باشد", "Turn off for traffic")),
		}}
}

func aiRoleType() gType {
	return gType{Type: typeAIRole, Short: "VehicleAIConfig", Label: txt("نقش ماشین هوش مصنوعی", "AI car role"),
		Sections: []gSection{{"role", txt("نقش و جاده", "Role and roads")}, {"place", txt("جا و مسیر", "Place and path")}, {"flock", txt("گروه", "Group")}, {"crew", txt("سرنشین و سلاح", "Crew and gun")}},
		Fields: []gField{
			fld("type", "enum", "نقش", "Role", fsec("role"), fopts(aiRoles...), funity("VehicleAIType"), fdef("Target")),
			fld("autorizedRoads", "struct", "جاده‌های مجاز", "Allowed roads", fsec("role"), funity("AutorizedRoad"), ffields(
				fld("minRoadLines", "int", "کمترین تعداد خط", "Fewest lanes", fmin(0), fdef(0.0)),
				flagsField("types", "نوع جاده", "Road types", "RoadTypeMask", roadBits, fdef(-1.0)),
			)),
			sceneRef("enemySpawnPointSceneRef", "نقطهٔ شروع در صحنه", "Spawn point in the scene", "place"),
			fld("spawnPoint", "vector3", "جای ثابت شروع", "Fixed spawn position", fsec("place")),
			fld("pathFollow", "bool", "دنبال کردن مسیر", "Follows a path", fsec("place"), fdef(false)),
			sceneRef("pathModuleSceneRef", "مسیر در صحنه", "Path in the scene", "place"),
			fld("hasEndTarget", "bool", "مقصد دارد", "Has a destination", fsec("place"), fdef(false)),
			sceneRef("endTargetSceneRef", "مقصد در صحنه", "Destination in the scene", "place"),
			fld("endTarget", "vector3", "جای ثابت مقصد", "Fixed destination", fsec("place")),
			fld("parent", "struct", "دنبال ماشین دیگر", "Follows another car", fsec("flock"), funity("ParentLink"), ffields(
				fld("index", "int", "شمارهٔ ماشین جلویی", "Leader index", fdef(-1.0), fhint("منفی یک یعنی تنها", "-1 means on its own")),
				fld("offset", "vector3", "فاصله از جلویی", "Offset from the leader"),
			)),
			fld("ControlFlockPace", "bool", "سرعت گروه را تعیین می‌کند", "Sets the group pace", fsec("flock"), fdef(false)),
			fld("controlPace", "bool", "کنترل سرعت", "Controls its pace", fsec("flock"), fdef(false)),
			fld("characters", "list", "سرنشین‌ها", "Crew", fsec("crew"), funity("CharacterCard[]"), fof(fld("", "object", "سرنشین", "Crew member", funity("CharacterCard")))),
			fld("allowGun", "bool", "تیراندازی", "Shoots", fsec("crew"), fdef(false)),
			fld("characterShootingType", "enum", "ترتیب تیراندازی", "Shooting order", fsec("crew"), fopts(aiShooting...), funity("CharacterShootingType"), fdef("Order")),
			fld("gun", "ref", "سلاح", "Gun", fsec("crew"), fref(typeGunConfig), funity("GunConfig")),
			fld("shootingBehavior", "ref", "رفتار تیراندازی", "Shooting behaviour", fsec("crew"), fref(typeShootAI), funity("AIShootingBehaviour")),
		}}
}

func aiDriveType() gType {
	f := func(name, fa, en, sec string, def float64, opts ...fopt) gField {
		return fld(name, "float", fa, en, append([]fopt{fsec(sec), fdef(def)}, opts...)...)
	}
	c := func(name, fa, en, sec string) gField { return fld(name, "curve", fa, en, fsec(sec)) }
	b := func(name, fa, en, sec string) gField { return fld(name, "bool", fa, en, fsec(sec), fdef(false)) }
	return gType{Type: typeAIDrive, Short: "AISettingsSO", Label: txt("تنظیم رانندگی هوش مصنوعی", "AI drive settings"),
		Sections: []gSection{{"target", txt("رسیدن به نقطه", "Reaching a point")}, {"next", txt("نقطهٔ بعدی", "Next point")}, {"drive", txt("رانندگی و پیچ", "Driving and turns")},
			{"avoid", txt("دوری از مانع", "Obstacle avoidance")}, {"stuck", txt("گیر افتادن", "Getting stuck")}, {"special", txt("رفتار ویژه", "Special behaviour")}},
		Fields: []gField{
			f("meetPointRadius", "شعاع رسیدن (متر)", "Reach radius (m)", "target", 15, fmin(0)),
			f("scaleTargetPointRadiusBySpeed", "بزرگ شدن شعاع با سرعت", "Radius growth with speed", "target", 0.05, fmin(0)),
			f("meetPointRadiusMax", "بیشترین شعاع (متر)", "Largest radius (m)", "target", 20, fmin(0)),
			f("cornerGateAngle", "زاویهٔ پیچ (درجه)", "Corner gate angle (°)", "target", 35, fmin(0)),
			f("cornerGateMaxHold", "بیشترین مکث در پیچ (ثانیه)", "Longest corner hold (s)", "target", 3, fmin(0)),
			f("sharpTurnInDistance", "فاصلهٔ پیچ تند (متر)", "Sharp turn distance (m)", "target", 8, fmin(0)),
			f("nextTargetCheckRadius", "شعاع دیدن نقطهٔ بعد (متر)", "Next point radius (m)", "next", 30, fmin(0)),
			f("scaleNextTargetScaleBySpeed", "بزرگ شدن با سرعت", "Growth with speed", "next", 0.05, fmin(0)),
			f("nextTargetCheckRadiusMax", "بیشترین شعاع (متر)", "Largest radius (m)", "next", 50, fmin(0)),
			f("nextTargetAngleBrakeFactor", "ترمز بر حسب زاویه", "Brake by angle", "next", 0.02, fmin(0)),
			f("groundMaxSlopeAngle", "بیشترین شیب (درجه)", "Steepest slope (°)", "drive", 45, frange(0, 90)),
			f("maxSharpAngle", "بیشترین زاویهٔ تند (درجه)", "Sharpest angle (°)", "drive", 45, fmin(0)),
			f("idealSpeedKmhOnCurve", "سرعت مناسب در پیچ (کیلومتر)", "Ideal corner speed (km/h)", "drive", 180, fmin(0)),
			f("overspeedbrakingFactor", "ترمز سرعت اضافه", "Overspeed braking", "drive", 0.02, fmin(0)),
			c("currentAngleBrakeFactor", "ترمز بر حسب زاویه", "Brake by angle", "drive"),
			c("currentAngleSteerFactor", "فرمان بر حسب زاویه", "Steer by angle", "drive"),
			c("speedOverRayLength", "طول حسگر بر حسب سرعت", "Sensor length by speed", "avoid"),
			f("sideRayLengthFalloff", "کوتاه شدن حسگر کناری", "Side sensor falloff", "avoid", 0, frange(0, 0.9)),
			c("SteerOverDistance", "فرمان بر حسب فاصله", "Steer by distance", "avoid"),
			c("sensorSteerYawOverSpeed", "چرخش حسگر بر حسب سرعت", "Sensor yaw by speed", "avoid"),
			c("brakeOverDistance", "ترمز بر حسب فاصله", "Brake by distance", "avoid"),
			f("brakeSpeedDecreaseFactor", "کم شدن سرعت با ترمز", "Brake speed decrease", "avoid", 100, fmin(0)),
			f("steerSensitivity", "حساسیت فرمان", "Steer sensitivity", "avoid", 1, frange(0, 1)),
			f("obstaceBrakeAllowed", "ترمز برای مانع", "Obstacle braking", "avoid", 1, frange(0, 5)),
			flagsField("obstacleScanTagMask", "چه چیزهایی مانع‌اند", "What counts as an obstacle", "WorldTagMask", worldTagBits, fsec("avoid"), fdef(1279.0)),
			flagsField("groundScanTagMask", "چه چیزهایی زمین‌اند", "What counts as ground", "WorldTagMask", worldTagBits, fsec("avoid"), fdef(768.0)),
			f("stuckEnterTime", "گیر افتادن بعد از (ثانیه)", "Stuck after (s)", "stuck", 2, fmin(0)),
			f("behindTargetAngle", "هدف پشت سر از این زاویه", "Target behind beyond (°)", "stuck", 150, fmin(0)),
			f("behindReleaseAngle", "رها شدن از این زاویه", "Released below (°)", "stuck", 80, fmin(0)),
			f("noProgressEnterTime", "بی‌پیشرفت بعد از (ثانیه)", "No progress after (s)", "stuck", 5, fmin(0)),
			f("noProgressDistanceEpsilon", "کمترین پیشرفت (متر)", "Least progress (m)", "stuck", 2, fmin(0)),
			fld("stuckHistoryMaxDepth", "int", "بیشترین تلاش پشت سر هم", "Most retries in a row", fsec("stuck"), fmin(0), fdef(6.0)),
			f("stuckScanDistance", "فاصلهٔ جست‌وجو (متر)", "Scan distance (m)", "stuck", 6, fmin(0)),
			f("stuckTurnPreference", "ترجیح چرخش", "Turn preference", "stuck", 0.6, frange(0, 1)),
			f("stuckScanDistanceGrowthFactor", "بیشتر شدن فاصلهٔ جست‌وجو", "Scan distance growth", "stuck", 1, fmin(0)),
			f("stuckScanMaxAngle", "بیشترین زاویهٔ جست‌وجو", "Widest scan angle", "stuck", 140, fmin(0)),
			f("stuckScanAngleStep", "گام زاویه", "Angle step", "stuck", 10, fmin(0)),
			f("stuckCriticalReachRadius", "شعاع رسیدن در گیر افتادن", "Reach radius when stuck", "stuck", 1.2, fmin(0)),
			f("stuckCriticalBaseTime", "زمان پایه (ثانیه)", "Base time (s)", "stuck", 1, fmin(0)),
			f("stuckCriticalTimeGrowthPerDepthfactor", "بیشتر شدن زمان در هر تلاش", "Time growth per retry", "stuck", 0.7, fmin(0)),
			f("specialAiWildness", "بی‌پروایی", "Wildness", "special", 0.7, fmin(0)),
			f("specialAIOvertake", "سبقت", "Overtaking", "special", 0.85, fmin(0)),
			f("specialAIHandling", "فرمان‌پذیری", "Handling", "special", 0.5, fmin(0)),
			b("debugDraw", "نمایش خط‌های رانندگی", "Draw driving lines", "special"),
			b("debugAvoidance", "نمایش حسگرها", "Draw sensors", "special"),
			b("stuckDebug", "نمایش گیر افتادن", "Draw stuck recovery", "special"),
		}}
}

func freeRideType() gType {
	f := func(name, fa, en, sec string, def float64, min float64) gField {
		return fld(name, "float", fa, en, fsec(sec), fmin(min), fdef(def))
	}
	return gType{Type: typeFreeRide, Short: "FreeRideMissionConfig", Label: txt("تنظیم مأموریت آزاد", "Free ride settings"),
		Sections: []gSection{{"offer", txt("پیشنهاد مأموریت", "Mission offers")}, {"spawn", txt("جای دشمن", "Where the hostile appears")}, {"end", txt("پایان و پاک‌سازی", "End and clean-up")}},
		Fields: []gField{
			fld("hostileShare", "vector2", "سهم دشمن (کم تا زیاد)", "Hostile share (min to max)", fsec("offer")),
			f("secondsBeforeFirstOffer", "اولین پیشنهاد بعد از (ثانیه)", "First offer after (s)", "offer", 45, 0),
			f("secondsBetweenOffers", "فاصلهٔ پیشنهادها (ثانیه)", "Between offers (s)", "offer", 120, 0),
			f("secondsToDecide", "زمان تصمیم (ثانیه)", "Time to decide (s)", "offer", 20, 0),
			f("offerWithin", "پیشنهاد در این فاصله (متر)", "Offer within (m)", "offer", 70, 1),
			f("autoAcceptWithin", "پذیرش خودکار در این فاصله (متر)", "Auto-accept within (m)", "offer", 12, 0),
			f("secondsWorthOffering", "ارزش پیشنهاد (ثانیه)", "Worth offering for (s)", "offer", 120, 0),
			f("nearestSpawnDistance", "نزدیک‌ترین فاصله (متر)", "Nearest spawn (m)", "spawn", 150, 0),
			f("furthestSpawnDistance", "دورترین فاصله (متر)", "Furthest spawn (m)", "spawn", 400, 0),
			fld("spawnAttempts", "int", "تعداد تلاش", "Attempts", fsec("spawn"), fmin(1), fdef(12.0)),
			f("clearRadius", "شعاع خالی (متر)", "Clear radius (m)", "spawn", 7, 0),
			f("takeAwayBeyond", "پاک شدن دورتر از (متر)", "Removed beyond (m)", "end", 500, 0),
			f("endTargetWithin", "مقصد در این فاصله (متر)", "Destination within (m)", "end", 2500, 0),
			fld("logOffers", "bool", "ثبت پیشنهادها در لاگ", "Log offers", fsec("end"), fdef(false)),
		}}
}

func freeRideRepoType() gType {
	return gType{Type: typeFreeRideRepo, Short: "FreeRideMissionRepository", Label: txt("مرحله‌های مأموریت آزاد", "Free ride levels"),
		Sections: []gSection{{"levels", txt("مرحله‌ها", "Levels")}},
		Fields: []gField{
			fld("levels", "list", "مرحله‌هایی که پیشنهاد می‌شوند", "Levels offered", fsec("levels"), funity("LevelCard[]"), fof(fld("", "ref", "مرحله", "Level", fref(typeLevel), funity("LevelCard")))),
		}}
}

func (x *gIndex) linkAI() {
	for _, t := range []string{typeAICar, typeAIDrive, typeFreeRide, typeFreeRideRepo} {
		for _, e := range x.byType[t] {
			x.addOwner(e.AssetID, e.AssetID)
		}
	}
	used := map[string]bool{}
	for _, c := range x.byType[typeAICar] {
		if r := x.ref(c.Data["vehicleAIConfig"]); r != nil && r.Type == typeAIRole {
			x.addOwner(r.AssetID, c.AssetID)
			used[r.AssetID] = true
		}
	}
	for _, r := range x.byType[typeAIRole] {
		if !used[r.AssetID] {
			x.addOwner(r.AssetID, r.AssetID)
		}
	}
	for _, c := range x.byType[typeAICar] {
		st, cam := x.aiVehicle(c)
		if st != nil {
			x.addOwner(st.AssetID, c.AssetID)
		}
		if cam != nil {
			x.addOwner(cam.AssetID, c.AssetID)
		}
	}
}

func (x *gIndex) aiOwnedOnly(asset string) bool {
	for _, o := range x.carsOf[asset] {
		if e := x.get(o); e == nil || e.Type != typeAICar {
			return false
		}
	}
	return true
}

func (x *gIndex) aiHeld(asset string) bool {
	return len(x.carsOf[asset]) > 0 && x.aiOwnedOnly(asset)
}

func (x *gIndex) aiVehicle(c *gEntry) (*gEntry, *gEntry) {
	st := x.ref(c.Data["vehicleSetting"])
	if st == nil || st.Type != typeSettings || !x.aiOwnedOnly(st.AssetID) {
		return nil, nil
	}
	cam := x.ref(st.Data["cameraSettings"])
	if cam == nil || cam.Type != typeCamera || !x.aiOwnedOnly(cam.AssetID) {
		return st, nil
	}
	return st, cam
}

func aiProblems(idx *gIndex, e *gEntry) []string {
	out := []string{}
	num := func(m map[string]any, k string) float64 { n, _ := numberOf(m[k]); return n }
	switch e.Type {
	case typeAICar:
		if idx.ref(e.Data["vehicleAIConfig"]) == nil {
			out = append(out, "role")
		}
		if e.Data["vehicleSetting"] == nil {
			out = append(out, "model")
		}
		mb := mapOf(mapOf(e.Data["aiConfig"])["missionBehavior"])
		if mb != nil && num(mb, "escapeZone") < num(mb, "seenZone") {
			out = append(out, "zones")
		}
	case typeAIRole:
		if e.Data["pathFollow"] == true && sceneID(e.Data["pathModuleSceneRef"]) == "" {
			out = append(out, "path")
		}
		if e.Data["allowGun"] == true && e.Data["gun"] == nil {
			out = append(out, "gun")
		}
	case typeFreeRide:
		if num(e.Data, "nearestSpawnDistance") > num(e.Data, "furthestSpawnDistance") {
			out = append(out, "spawn")
		}
		if s := mapOf(e.Data["hostileShare"]); s != nil && num(s, "x") > num(s, "y") {
			out = append(out, "share")
		}
	}
	return out
}

func aiUses(idx *gIndex) map[string][]dialogueUse {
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
		st := idx.ref(m.Data["MissionSettings"])
		if st == nil {
			continue
		}
		u := dialogueUse{AssetID: m.AssetID, Name: firstOf(strings.TrimSpace(strOf(m.Data["MissionId"])), m.Name)}
		if l := levelOf[m.AssetID]; l != nil {
			u.Level, u.LevelName = l.AssetID, firstOf(strings.TrimSpace(strOf(l.Data["displayName"])), strOf(l.Data["id"]))
		}
		seen := map[string]bool{}
		for _, t := range listOf(st.Data["Targets"]) {
			if c := idx.ref(mapOf(t)[backingName("VehicleConfiguration")]); c != nil && !seen[c.AssetID] {
				seen[c.AssetID] = true
				out[c.AssetID] = append(out[c.AssetID], u)
			}
		}
	}
	return out
}

var aiKinds = map[string]string{"car": typeAICar, "role": typeAIRole, "drive": typeAIDrive}

func aiKindOf(t string) string {
	for k, v := range aiKinds {
		if v == t {
			return k
		}
	}
	if t == typeFreeRide || t == typeFreeRideRepo {
		return "freeride"
	}
	return ""
}

func aiGroupOf(folder string) string {
	p := strings.Split(strings.TrimRight(folder, "/"), "/")
	if len(p) > 0 && strings.Contains(folder, "Vehicle Config/") {
		return p[len(p)-1]
	}
	return ""
}

func (s *service) gAI(w http.ResponseWriter, r *http.Request) {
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
	uses := aiUses(idx)
	usedBy := map[string][]string{}
	for _, c := range idx.byType[typeAICar] {
		for _, k := range []string{"vehicleAIConfig", "driveSettings"} {
			if t := idx.ref(c.Data[k]); t != nil {
				usedBy[t.AssetID] = append(usedBy[t.AssetID], c.AssetID)
			}
		}
	}
	out := map[string]any{}
	stats := map[string]int{"car": 0, "role": 0, "drive": 0, "unused": 0, "problems": 0, "pending": 0, "conflicts": 0}
	for kind, t := range aiKinds {
		items := []envItem{}
		for _, e := range idx.byType[t] {
			ids := []string{e.AssetID}
			it := envItem{AssetID: e.AssetID, Kind: kind, Name: e.Name, Folder: e.Folder, Extra: map[string]any{}, Uses: uses[e.AssetID], Problems: aiProblems(idx, e)}
			if it.Uses == nil {
				it.Uses = []dialogueUse{}
			}
			switch kind {
			case "car":
				cfg := mapOf(e.Data["aiConfig"])
				mb := mapOf(cfg["missionBehavior"])
				role, model := "", ""
				if rl := idx.ref(e.Data["vehicleAIConfig"]); rl != nil {
					role = aiEnumName(rl.Data["type"], aiRoles)
					it.Extra["roleId"] = rl.AssetID
					ids = append(ids, rl.AssetID)
				}
				if st := idx.ref(e.Data["vehicleSetting"]); st != nil {
					model = st.Name
				} else if m := mapOf(e.Data["vehicleSetting"]); m != nil {
					model = strings.TrimSuffix(lastSeg(strOf(m["path"])), ".asset")
				}
				it.Extra["group"], it.Extra["role"], it.Extra["model"] = aiGroupOf(e.Folder), role, model
				it.Extra["speed"], it.Extra["health"], it.Extra["start"] = cfg["speedMax"], mapOf(cfg["bodyPower"])["health"], aiEnumName(mb["startMode"], aiStartModes)
				it.Extra["drive"] = ""
				if d := idx.ref(e.Data["driveSettings"]); d != nil {
					it.Extra["drive"] = d.Name
				}
			case "role":
				it.Extra = map[string]any{"type": aiEnumName(e.Data["type"], aiRoles), "spawn": sceneID(e.Data["enemySpawnPointSceneRef"]), "gun": e.Data["allowGun"] == true, "path": e.Data["pathFollow"] == true,
					"crew": len(listOf(e.Data["characters"])), "cars": len(usedBy[e.AssetID])}
			case "drive":
				it.Extra = map[string]any{"cars": len(usedBy[e.AssetID]), "reach": e.Data["meetPointRadius"], "corner": e.Data["idealSpeedKmhOnCurve"], "stuck": e.Data["stuckEnterTime"]}
			}
			it.storyState = stateOf(ids)
			stats[kind]++
			if kind == "car" && len(it.Uses) == 0 || kind != "car" && len(usedBy[e.AssetID]) == 0 {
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
	fr := map[string]any{"config": nil, "repo": nil}
	if c := firstOfType(idx, typeFreeRide); c != nil {
		st := stateOf([]string{c.AssetID})
		fr["config"] = map[string]any{"assetId": c.AssetID, "name": c.Name, "problems": aiProblems(idx, c), "state": st.State, "pending": st.Pending, "conflicts": st.Conflicts}
		stats["pending"] += st.Pending
		stats["conflicts"] += st.Conflicts
	}
	if c := firstOfType(idx, typeFreeRideRepo); c != nil {
		st := stateOf([]string{c.AssetID})
		fr["repo"] = map[string]any{"assetId": c.AssetID, "name": c.Name, "levels": len(listOf(c.Data["levels"])), "state": st.State, "pending": st.Pending, "conflicts": st.Conflicts}
		stats["pending"] += st.Pending
		stats["conflicts"] += st.Conflicts
	}
	out["freeride"] = fr
	out["stats"] = stats
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

func lastSeg(p string) string {
	if i := strings.LastIndex(p, "/"); i >= 0 {
		return p[i+1:]
	}
	return p
}

func (s *service) gAIItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	if e == nil || aiKindOf(e.Type) == "" || aiKindOf(e.Type) == "freeride" {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	ids := []string{e.AssetID}
	role := idx.ref(e.Data["vehicleAIConfig"])
	if e.Type != typeAICar || role == nil || role.Type != typeAIRole {
		role = nil
	} else {
		ids = append(ids, role.AssetID)
	}
	var vst, vcam *gEntry
	if e.Type == typeAICar {
		vst, vcam = idx.aiVehicle(e)
		for _, v := range []*gEntry{vst, vcam} {
			if v != nil {
				ids = append(ids, v.AssetID)
			}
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
	var rv, sv, cv any
	if role != nil {
		rv = s.viewOf(role, syncs[role.AssetID], conf, cfg)
	}
	if vst != nil {
		sv = s.viewOf(vst, syncs[vst.AssetID], conf, cfg)
	}
	if vcam != nil {
		cv = s.viewOf(vcam, syncs[vcam.AssetID], conf, cfg)
	}
	shared := map[string]int{}
	for _, v := range []*gEntry{vst, vcam} {
		if v != nil {
			shared[v.AssetID] = len(idx.carsOf[v.AssetID])
		}
	}
	uses := aiUses(idx)[e.AssetID]
	if uses == nil {
		uses = []dialogueUse{}
	}
	cars := []map[string]any{}
	if e.Type != typeAICar {
		k := "vehicleAIConfig"
		if e.Type == typeAIDrive {
			k = "driveSettings"
		}
		for _, c := range idx.byType[typeAICar] {
			if t := idx.ref(c.Data[k]); t != nil && t.AssetID == e.AssetID {
				cars = append(cars, map[string]any{"assetId": c.AssetID, "name": c.Name, "group": aiGroupOf(c.Folder)})
			}
		}
		sort.SliceStable(cars, func(i, j int) bool { return naturalLess(strOf(cars[i]["name"]), strOf(cars[j]["name"])) })
	}
	probs := aiProblems(idx, e)
	if role != nil {
		probs = append(probs, aiProblems(idx, role)...)
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": aiFamily.Key, "kind": aiKindOf(e.Type), "card": s.viewOf(e, syncs[e.AssetID], conf, cfg), "role": rv, "settings": sv, "camera": cv, "shared": shared,
		"uses": uses, "cars": cars, "problems": probs, "conflicts": conf})
}

func (s *service) gFreeRide(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	c, p := firstOfType(idx, typeFreeRide), firstOfType(idx, typeFreeRideRepo)
	ids := []string{}
	for _, e := range []*gEntry{c, p} {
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
	out := map[string]any{"family": aiFamily.Key, "config": nil, "repo": nil, "problems": []string{}, "conflicts": conf, "levels": []map[string]any{}}
	if c != nil {
		out["config"] = s.viewOf(c, syncs[c.AssetID], conf, cfg)
		out["problems"] = aiProblems(idx, c)
	}
	if p != nil {
		out["repo"] = s.viewOf(p, syncs[p.AssetID], conf, cfg)
		lv := []map[string]any{}
		for _, v := range listOf(p.Data["levels"]) {
			if l := idx.ref(v); l != nil {
				lv = append(lv, map[string]any{"assetId": l.AssetID, "name": l.Name, "title": firstOf(strings.TrimSpace(strOf(l.Data["displayName"])), strOf(l.Data["id"])), "missions": len(listOf(l.Data["missions"]))})
			}
		}
		out["levels"] = lv
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}
