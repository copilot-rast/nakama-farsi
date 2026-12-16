package main

import (
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeDatabase    = "GameData.GameDatabaseCard"
	typeStatDesign  = "GameData.StatisticsDesign"
	typeTesters     = "TesterDeviceConfig"
	typeStreaming   = "WorldStreaming.PointConfig"
	typeBackup      = "BackupConfig"
	typeFollow      = "FollowStateData"
	typeCutCatalog  = "GameFlow.GeneralCutSceneCatalog"
	typeGarageCard  = "GarageCard"
	typeShopBridge  = "GalleryShopBridgeConfig"
	typeGunGallery  = "GunGalleryConfig"
	typeQuizCatalog = "UI.InstituteQuiz.InstituteQuizCatalog"
)

var coreFamily = garageFamily{Key: "core", Short: "GameDatabaseCard", Label: txt("تنظیمات کلی بازی", "Game settings"),
	Types: []string{typeDatabase, typeStatDesign, typeTesters, typeStreaming, typeBackup, typeFollow, typeCutCatalog, typeGarageCard, typeShopBridge, typeGunGallery, typeQuizCatalog}}

var coreKinds = []struct{ Kind, Group, Type string }{
	{"database", "game", typeDatabase}, {"statistics", "game", typeStatDesign}, {"backup", "game", typeBackup}, {"streaming", "game", typeStreaming},
	{"follow", "game", typeFollow}, {"cutscenes", "game", typeCutCatalog}, {"testers", "game", typeTesters},
	{"garagecard", "garage", typeGarageCard}, {"shop", "garage", typeShopBridge}, {"guns", "garage", typeGunGallery},
	{"quiz", "institute", typeQuizCatalog},
}

var missionContentTypes = []string{"Link", "Text", "Slideshow", "Video"}
var instituteContentTypes = []string{"Image", "Video", "Sound", "Text", "Url", "File"}

func coreKindOf(t string) (string, string) {
	for _, k := range coreKinds {
		if k.Type == t {
			return k.Kind, k.Group
		}
	}
	return "", ""
}

func refList(name, fa, en, sec, unity, one, oneEn string, t string) gField {
	return fld(name, "list", fa, en, fsec(sec), funity(unity+"[]"), fof(fld("", "ref", one, oneEn, fref(t), funity(unity))))
}

func strList(name, fa, en, sec string, opts ...fopt) gField {
	return fld(name, "list", fa, en, append([]fopt{fsec(sec), funity("string[]"), fof(fld("", "string", "مقدار", "Value"))}, opts...)...)
}

func meters(name, fa, en, sec string, def float64) gField {
	return fld(name, "float", fa+" (متر)", en+" (m)", fsec(sec), fmin(0), fdef(def))
}

func msField(name, fa, en, sec string, min, def float64) gField {
	return fld(name, "int", fa+" (میلی‌ثانیه)", en+" (ms)", fsec(sec), fmin(min), fdef(def))
}

func databaseType() gType {
	return gType{Type: typeDatabase, Short: "GameDatabaseCard", Label: txt("پایگاه دادهٔ بازی", "Game database"),
		Sections: []gSection{{"start", txt("شروع بازیکن تازه", "New player")}, {"cars", txt("ماشین‌ها", "Cars")}, {"guns", txt("اسلحه‌ها", "Guns")}, {"heli", txt("هلیکوپترها", "Helicopters")},
			{"backup", txt("نیروی کمکی", "Backup")}, {"story", txt("فصل‌ها و سطح", "Chapters and levels")}, {"tech", txt("فنی", "Technical")}},
		Fields: []gField{
			fld("introCoin", "int", "سکهٔ شروع", "Starting coins", fsec("start"), fmin(0), fdef(0.0), fhint("فقط یک بار، در اولین اجرا", "Granted once, on the first launch")),
			fld("introGem", "int", "جم شروع", "Starting gems", fsec("start"), fmin(0), fdef(0.0), fhint("فقط یک بار، در اولین اجرا", "Granted once, on the first launch")),
			refList("vehicles", "ماشین‌های بازی", "Game cars", "cars", "VehicleCard", "ماشین", "Car", typeVehicleCard),
			fld("vehicleModulePrefab", "object", "پریفب ماشین", "Car module prefab", fsec("cars"), funity("Car")),
			refList("guns", "اسلحه‌های بازی", "Game guns", "guns", "GunCard", "اسلحه", "Gun", typeGunCard),
			refList("helicopters", "هلیکوپترهای بازی", "Game helicopters", "heli", "HelicopterCard", "هلیکوپتر", "Helicopter", typeHelicopter),
			fld("starterHelicopter", "ref", "هلیکوپتر شروع", "Starter helicopter", fsec("heli"), fref(typeHelicopter), funity("HelicopterCard"), fhint("خالی یعنی اولین هلیکوپتر فهرست", "Empty uses the first helicopter")),
			fld("helicopterModulePrefab", "object", "پریفب هلیکوپتر", "Helicopter module prefab", fsec("heli"), funity("Helicopter")),
			fld("backupCars", "list", "ماشین‌های کمکی", "Backup cars", fsec("backup"), funity("BackupCarEntry[]"), fof(fld("", "struct", "ماشین کمکی", "Backup car", funity("BackupCarEntry"), ffields(
				fld("id", "string", "شناسه", "Id", fhint("کوتاه و ثابت؛ مأموریت‌ها با این نام صدا می‌زنند", "Short and stable; missions call it by this")),
				fld("car", "ref", "ماشین", "Car", fref(typeAICar), funity("VehicleConfig")),
				fld("label", "string", "نام در انتخاب", "Name in the picker", fhint("خالی یعنی همان شناسه", "Empty uses the id")),
				fld("icon", "object", "تصویر", "Image", funity("Texture2D")),
			)))),
			fld("backupHelicopters", "list", "هلیکوپترهای کمکی", "Backup helicopters", fsec("backup"), funity("BackupHelicopterEntry[]"), fof(fld("", "struct", "هلیکوپتر کمکی", "Backup helicopter", funity("BackupHelicopterEntry"), ffields(
				fld("helicopter", "ref", "هلیکوپتر", "Helicopter", fref(typeHelicopter), funity("HelicopterCard")),
				fld("label", "string", "نام در انتخاب", "Name in the picker", fhint("خالی یعنی نام انگلیسی هلیکوپتر", "Empty uses the English name")),
				fld("icon", "object", "تصویر", "Image", funity("Texture2D")),
				fld("mapIcon", "ref", "نماد نقشه", "Map icon", fref(typeMapIcon), funity("MapItemIconPreset"), fhint("خالی یعنی نماد خود هلیکوپتر", "Empty keeps the helicopter's own")),
			)))),
			refList("chapters", "فصل‌ها", "Chapters", "story", "ChapterCard", "فصل", "Chapter", typeChapter),
			fld("progression", "struct", "سطح بازیکن", "Player levels", fsec("story"), funity("LevelProgression"), ffields(
				fld(backingName("XpThresholds"), "list", "امتیاز لازم برای هر سطح", "XP for each level", funity("int[]"), fhint("از کم به زیاد؛ اولی معمولاً صفر است", "Low to high; the first is usually 0"), fof(fld("", "int", "امتیاز", "XP", fmin(0)))),
			)),
			fld("useTemporarySaveSession", "bool", "ذخیرهٔ موقت", "Temporary save session", fsec("tech"), fdef(false), fhint("فقط برای آزمایش؛ پیشرفت بازیکن نگه داشته نمی‌شود", "Testing only; progress is not kept")),
		}}
}

func statDesignType() gType {
	nonneg := func(name, fa, en string, def float64) gField { return fld(name, "float", fa, en, fmin(0), fdef(def)) }
	return gType{Type: typeStatDesign, Short: "StatisticsDesign", Label: txt("قاعده‌های آمار", "Statistics rules"),
		Sections: []gSection{{"move", txt("رانندگی", "Driving")}, {"tricks", txt("حرکت‌ها", "Tricks")}, {"save", txt("ذخیره", "Saving")}},
		Fields: []gField{
			fld("movement", "struct", "حرکت", "Movement", fsec("move"), funity("MovementSettings"), ffields(
				nonneg("minValidSpeed", "کمترین سرعت قابل شمارش (متر بر ثانیه)", "Min counted speed (m/s)", 0.5),
				nonneg("maxFrameDelta", "بیشترین فاصلهٔ فریم (ثانیه)", "Max frame delta (s)", 0.33333334),
			)),
			fld("recovery", "struct", "برگشت به حالت پایدار", "Recovery", fsec("move"), funity("RecoverySettings"), ffields(
				nonneg("maxStableLinearSpeed", "بیشترین سرعت افقی (متر بر ثانیه)", "Max linear speed (m/s)", 0.5),
				nonneg("maxStableAngularSpeed", "بیشترین سرعت چرخش (رادیان بر ثانیه)", "Max angular speed (rad/s)", 0.5),
				nonneg("stableDuration", "مدت پایداری (ثانیه)", "Stable for (s)", 0.5),
			)),
			fld("maxSpeed", "struct", "سرعت بالا", "Top speed", fsec("move"), funity("MaxSpeedSettings"), ffields(
				fld("speedFraction", "float", "سهم از بیشترین سرعت ماشین", "Share of the car's top speed", frange(0, 1), fdef(0.9)),
			)),
			fld("jump", "struct", "پرش", "Jump", fsec("tricks"), funity("JumpSettings"), ffields(
				nonneg("airborneConfirmSeconds", "ماندن در هوا تا شمردن (ثانیه)", "Airborne before counting (s)", 0.06),
				nonneg("landingConfirmSeconds", "ماندن روی زمین تا پایان (ثانیه)", "Grounded before ending (s)", 0.1),
			)),
			fld("turnback", "struct", "دور زدن", "Turnback", fsec("tricks"), funity("TurnbackSettings"), ffields(
				nonneg("minSpeed", "کمترین سرعت (متر بر ثانیه)", "Min speed (m/s)", 5),
				fld("targetAngle", "float", "زاویهٔ دور زدن (درجه)", "Turn angle (°)", frange(0, 360), fdef(180.0)),
				nonneg("targetAngleTolerance", "رواداری زاویه (درجه)", "Angle tolerance (°)", 30),
				nonneg("headingStabilizationAngle", "لرزش مجاز جهت (درجه)", "Settle angle (°)", 10),
				nonneg("headingStabilizationSeconds", "مدت ثابت ماندن جهت (ثانیه)", "Settle time (s)", 0.3),
				nonneg("detectionTimeWindow", "بیشترین زمان یک دور زدن (ثانیه)", "Max time for one turn (s)", 3),
				nonneg("rearmSeconds", "مکث تا دور زدن بعدی (ثانیه)", "Rearm (s)", 1.5),
				nonneg("maxStableYawRate", "بیشترین چرخش ثابت (درجه بر ثانیه)", "Max stable yaw rate (°/s)", 33.333333),
			)),
			fld("overtake", "struct", "سبقت", "Overtake", fsec("tricks"), funity("OvertakeSettings"), ffields(
				fld("maxDirectionAngle", "float", "بیشترین اختلاف جهت (درجه)", "Max direction angle (°)", frange(0, 180), fdef(45.0)),
				nonneg("trackingRange", "فاصلهٔ دنبال کردن (متر)", "Tracking range (m)", 30),
				nonneg("passingMargin", "حاشیهٔ رد شدن (متر)", "Passing margin (m)", 2),
				nonneg("minRelativeSpeed", "کمترین اختلاف سرعت (متر بر ثانیه)", "Min relative speed (m/s)", 1),
				nonneg("minSpeed", "کمترین سرعت (متر بر ثانیه)", "Min speed (m/s)", 1),
				nonneg("maxSequenceSeconds", "بیشترین زمان سبقت (ثانیه)", "Max overtake time (s)", 10),
			)),
			fld("persistence", "struct", "ذخیره", "Saving", fsec("save"), funity("PersistenceSettings"), ffields(
				fld("saveDistanceMetres", "float", "ذخیره بعد از هر چند متر", "Save every (m)", fmin(1), fdef(1000.0)),
			)),
		}}
}

func testersType() gType {
	return gType{Type: typeTesters, Short: "TesterDeviceConfig", Label: txt("دستگاه‌های آزمایشگر", "Tester devices"), Sections: []gSection{{"main", txt("دسترسی", "Access")}},
		Fields: []gField{
			fld("enableTesterAccess", "bool", "دسترسی آزمایشگرها روشن", "Tester access on", fsec("main"), fdef(true)),
			fld("testers", "list", "آزمایشگرها", "Testers", fsec("main"), funity("TesterDevice[]"), fof(fld("", "struct", "آزمایشگر", "Tester", funity("TesterDevice"), ffields(
				fld("testerName", "string", "نام", "Name"),
				fld("deviceId", "string", "شناسهٔ دستگاه", "Device id"),
			)))),
		}}
}

func streamingType() gType {
	return gType{Type: typeStreaming, Short: "PointConfig", Label: txt("بارگذاری شهر", "World streaming"),
		Sections: []gSection{{"range", txt("فاصلهٔ بارگذاری", "Load ranges")}, {"lod", txt("سطح جزئیات", "Detail levels")}},
		Fields: []gField{
			meters("playerOccupationRange", "دور بازیکن", "Around the player", "range", 1000),
			meters("enemyOccupationRange", "دور دشمن", "Around enemies", "range", 500),
			meters("backupOccupationRange", "دور نیروی کمکی", "Around backup", "range", 500),
			fld("lodLevels", "int", "تعداد سطح‌ها", "Level count", fsec("lod"), fmin(1), fdef(4.0)),
			fld("lodScoreScale", "float", "مقیاس امتیاز", "Score scale", fsec("lod"), fmin(0.0001), fdef(100.0)),
			fld("lodScoreThresholds", "list", "امتیاز هر سطح", "Score per level", fsec("lod"), funity("float[]"), fhint("به تعداد سطح‌ها؛ از زیاد به کم (سطح ۰ پرجزئیات‌ترین است)", "One per level, high to low (level 0 is the most detailed)"), fof(fld("", "float", "امتیاز", "Score", fmin(0)))),
		}}
}

func backupType() gType {
	return gType{Type: typeBackup, Short: "BackupConfig", Label: txt("نیروی کمکی", "Backup"),
		Sections: []gSection{{"call", txt("درخواست", "Calling")}, {"arrive", txt("رسیدن", "Arrival")}, {"chase", txt("تعقیب", "Chasing")}, {"hit", txt("ضربه و استراحت", "Hit and cooldown")}, {"log", txt("گزارش فنی", "Diagnostics")}},
		Fields: []gField{
			fld("callsPerMission", "int", "دفعه‌های درخواست در هر مأموریت", "Calls per mission", fsec("call"), fmin(0), fdef(3.0)),
			secs("secondsBetweenCalls", "فاصلهٔ دو درخواست", "Between calls", "call", 0, 60),
			fld("carsOutAtOnce", "int", "ماشین‌های هم‌زمان", "Cars out at once", fsec("call"), fmin(1), fdef(1.0)),
			meters("arrivesBehindPlayer", "فاصلهٔ رسیدن پشت بازیکن", "Arrives behind the player", "arrive", 120),
			meters("arrivesNearSuspectWhenPlayerBehind", "رسیدن کنار مظنون اگر بازیکن عقب باشد", "Arrive near the suspect when the player lags", "arrive", 250),
			meters("closestItMayArrive", "نزدیک‌ترین فاصلهٔ رسیدن", "Closest arrival", "arrive", 40),
			meters("catchUpUntilWithin", "رسیدن به بازیکن تا فاصلهٔ", "Catch up until within", "arrive", 60),
			secs("giveUpCatchUpAfterSeconds", "دست کشیدن از رسیدن بعد از", "Give up catching up after", "arrive", 0, 20),
			fld("secondsBetweenChecks", "float", "فاصلهٔ بررسی‌ها (ثانیه)", "Between checks (s)", fsec("chase"), fmin(0.1), fdef(0.5)),
			meters("joinTrailWithin", "پیوستن به رد هدف از فاصلهٔ", "Join the trail within", "chase", 60),
			meters("giveUpOnTargetBeyond", "رها کردن هدف دورتر از", "Give up beyond", "chase", 400),
			meters("straightAtTargetWithin", "رفتن مستقیم به هدف از فاصلهٔ", "Go straight within", "hit", 60),
			meters("backToPathHistoryBeyond", "برگشت به مسیر دورتر از", "Back to the trail beyond", "hit", 90),
			meters("countsAsHitWithin", "ضربه حساب شدن در فاصلهٔ", "Counts as a hit within", "hit", 6),
			secs("cooldownSeconds", "استراحت بعد از ضربه", "Cooldown", "hit", 0, 4),
			fld("cooldownSpeedKmh", "float", "سرعت استراحت جلوی مظنون (کیلومتر بر ساعت)", "Cooldown speed ahead (km/h)", fsec("hit"), fmin(0), fdef(20.0)),
			fld("cooldownSlowerThanTargetPercent", "float", "کندتر از مظنون در استراحت (درصد)", "Slower than the suspect (%)", fsec("hit"), frange(0, 100), fdef(5.0)),
			meters("cooldownAimAhead", "نگاه به جلو در استراحت", "Aim ahead while cooling", "hit", 60),
			fld("logChase", "bool", "گزارش تعقیب", "Log chase", fsec("log"), fdef(false)),
			fld("logStrike", "bool", "گزارش ضربه", "Log strike", fsec("log"), fdef(false)),
		}}
}

func followType() gType {
	return gType{Type: typeFollow, Short: "FollowStateData", Label: txt("دوربین دنبال‌کننده", "Follow camera"), Sections: []gSection{{"main", txt("دنبال کردن", "Follow")}},
		Fields: []gField{
			fld("bindingMode", "int", "روش چسبیدن به هدف", "Binding mode", fsec("main"), frange(0, 5), fdef(1.0), fhint("۰ قفل به هدف، ۱ قفل با بالای جهان، ۲ بدون غلت، ۳ بالای جهان بدون غلت، ۴ فضای جهان، ۵ دنبال کردن ساده", "0 lock to target, 1 with world up, 2 no roll, 3 world up no roll, 4 world space, 5 simple follow")),
			fld("rotationDamping", "vector3", "نرمی چرخش", "Rotation damping", fsec("main")),
			fld("positionDamping", "vector3", "نرمی جابه‌جایی", "Position damping", fsec("main")),
			fld("followOffset", "vector3", "فاصله از هدف (متر)", "Offset from the target (m)", fsec("main")),
			fld("rotateWithFollowTargetDamping", "float", "نرمی چرخش با هدف", "Rotate with target damping", fsec("main"), fmin(0), fdef(0.0)),
		}}
}

func cutCatalogType() gType {
	return gType{Type: typeCutCatalog, Short: "GeneralCutSceneCatalog", Label: txt("میان‌پرده‌های عمومی", "General cutscenes"), Sections: []gSection{{"main", txt("میان‌پرده‌ها", "Cutscenes")}},
		Fields: []gField{refList("cards", "میان‌پرده‌ها", "Cutscenes", "main", "CutSceneCard", "میان‌پرده", "Cutscene", typeCutscene)}}
}

func garageCardType() gType {
	stat := func(name, fa, en string) gField {
		return fld(name, "struct", fa, en, fsec("stats"), funity("GarageIndexedStatData"), ffields(
			fld("label", "string", "نام", "Label"),
			fld("fallback", "int", "مقدار پیش‌فرض", "Fallback", frange(0, 100), fdef(0.0)),
			fld("showValue", "bool", "نمایش عدد", "Show the number", fdef(false)),
			fld("values", "list", "مقدار برای هر ماشین", "Value per car", funity("int[]"), fof(fld("", "int", "مقدار", "Value", frange(0, 100)))),
		))
	}
	action := func(name, fa, en string) gField {
		return fld(name, "struct", fa, en, fsec("actions"), funity("GarageActionData"), ffields(fld("label", "string", "نام", "Label"), fld("iconClass", "string", "کلاس نماد", "Icon class")))
	}
	scene := func(name, fa, en string) gField {
		return fld(name, "struct", fa, en, funity("SceneIdReference"), ffields(fld("id", "string", "شناسه در صحنه", "Scene id")))
	}
	ref := func(name, fa, en string, def float64) gField {
		return fld(name, "float", fa, en, fsec("ref"), fmin(1), fdef(def), fhint("نوار این ویژگی در این عدد پر می‌شود", "The stat bar is full at this value"))
	}
	return gType{Type: typeGarageCard, Short: "GarageCard", Label: txt("کارت گاراژ", "Garage card"),
		Sections: []gSection{{"scene", txt("صحنه", "Scene")}, {"fuel", txt("نشانگر مصرف", "Consumption meter")}, {"service", txt("صفحهٔ سرویس", "Service page")}, {"actions", txt("دکمه‌ها", "Actions")},
			{"ref", txt("سقف نوار ویژگی‌ها", "Stat bar maximums")}, {"stats", txt("ویژگی‌های نمونه", "Sample stats")}, {"text", txt("متن‌ها", "Texts")}},
		Fields: []gField{
			fld("sceneReferences", "struct", "جاهای صحنه", "Scene references", fsec("scene"), funity("GarageSceneReferenceData"), ffields(
				scene("stageSceneRef", "سکوی ماشین", "Stage"),
				scene("mapDocumentSceneRef", "سند نقشه", "Map document"),
				scene("garageCameraSceneRef", "دوربین گاراژ", "Garage camera"),
				scene("mainCameraFollowSceneRef", "دوربین اصلی", "Main camera follow"),
				fld("stageObjectName", "string", "نام سکو", "Stage object name"),
				fld("mapDocumentObjectName", "string", "نام سند نقشه", "Map document name"),
			)),
			fld("displayCarName", "string", "نام ماشین نمایشی", "Display car name", fsec("scene")),
			fld("hudSuppressorKey", "string", "کلید پنهان کردن HUD", "HUD hide key", fsec("scene")),
			fld("fallbackVehiclePerformance", "ref", "کارایی پیش‌فرض", "Fallback performance", fsec("scene"), fref(typePerformance), funity("VehiclePerformance")),
			strList("filterButtonNames", "دکمه‌های صافی", "Filter buttons", "scene", fhint("نام دکمه‌ها در فایل رابط کاربری", "Button names in the UI file")),
			fld("consumptionEmergencyThreshold", "int", "آستانهٔ هشدار (درصد)", "Emergency threshold (%)", fsec("fuel"), frange(0, 100), fdef(10.0)),
			fld("consumptionFillGradient", "gradient", "رنگ نوار پر شدن", "Fill bar colours", fsec("fuel"), funity("Gradient"), fhint("رنگ نوار از خالی (چپ) تا پر (راست)", "Bar colour from empty (left) to full (right)")),
			colorField("consumptionIconColor", "رنگ نماد", "Icon colour", fsec("fuel")),
			colorField("consumptionEmergencyIconColor", "رنگ نماد هشدار", "Emergency icon colour", fsec("fuel")),
			colorField("consumptionServiceIconColor", "رنگ نماد سرویس", "Service icon colour", fsec("fuel")),
			msField("consumptionZeroBlinkIntervalMilliseconds", "چشمک وقتی خالی است", "Empty blink", "fuel", 16, 480),
			fld("consumptionZeroIconDimOpacity", "float", "کم‌رنگی چشمک خالی", "Empty blink dim", fsec("fuel"), frange(0, 1), fdef(0.0)),
			msField("consumptionServicePulseIntervalMilliseconds", "تپش سرویس", "Service pulse", "fuel", 16, 650),
			fld("consumptionServicePulseDimOpacity", "float", "کم‌رنگی تپش سرویس", "Service pulse dim", fsec("fuel"), frange(0, 1), fdef(0.5)),
			msField("consumptionServicePulseFadeMilliseconds", "محو شدن تپش", "Pulse fade", "fuel", 0, 300),
			fld("serviceFundsTitle", "string", "عنوان کمبود پول", "Missing funds title", fsec("service")),
			fld("serviceCoinsMissingMessage", "text", "پیام کمبود سکه", "Missing coins message", fsec("service")),
			fld("serviceGemsMissingMessage", "text", "پیام کمبود جم", "Missing gems message", fsec("service")),
			msField("serviceRefreshMilliseconds", "به‌روز شدن صفحه", "Refresh", "service", 100, 1000),
			fld("serviceBackLabel", "string", "دکمهٔ بازگشت", "Back button", fsec("service")),
			fld("serviceFinishNowLabel", "string", "دکمهٔ اتمام فوری", "Finish now button", fsec("service")),
			fld("vehicleServiceBlockedMessage", "text", "پیام ماشین در سرویس", "Car in service message", fsec("service")),
			fld("vehicleCriticalServiceMessage", "text", "پیام سرویس ضروری", "Critical service message", fsec("service")),
			fld("servicePageFadeMilliseconds", "int", "محو شدن صفحه (میلی‌ثانیه)", "Page fade (ms)", fsec("service"), frange(0, 1000), fdef(180.0)),
			colorField("serviceBackdropColor", "رنگ پس‌زمینه", "Backdrop colour", fsec("service")),
			fld("serviceMinuteSymbol", "string", "نشان دقیقه", "Minute symbol", fsec("service")),
			fld("serviceSecondSymbol", "string", "نشان ثانیه", "Second symbol", fsec("service")),
			fld("servicePriceFontSize", "float", "اندازهٔ قلم قیمت", "Price font size", fsec("service"), fmin(1), fdef(40.0)),
			fld("serviceWorkIconSize", "float", "اندازهٔ نماد کار", "Work icon size", fsec("service"), fmin(1), fdef(120.0)),
			msField("serviceWorkBlinkMilliseconds", "چشمک نماد کار", "Work icon blink", "service", 16, 550),
			fld("serviceWorkDimOpacity", "float", "کم‌رنگی نماد کار", "Work icon dim", fsec("service"), frange(0, 1), fdef(0.15)),
			action("performancePrimaryAction", "دکمهٔ اول کارایی", "Performance first button"),
			action("performanceSecondaryAction", "دکمهٔ دوم کارایی", "Performance second button"),
			action("consumptionPrimaryAction", "دکمهٔ اول مصرف", "Consumption first button"),
			action("consumptionSecondaryAction", "دکمهٔ دوم مصرف", "Consumption second button"),
			ref("powerReferenceTorque", "گشتاور", "Torque", 700),
			ref("handlingReferenceSteerSpeed", "سرعت فرمان", "Steer speed", 8),
			ref("handlingReferenceSteerAngle", "زاویهٔ فرمان", "Steer angle", 35),
			ref("handlingReferenceBrakeTorque", "گشتاور ترمز", "Brake torque", 6000),
			fld("handlingReferenceWheelWidth", "float", "پهنای چرخ", "Wheel width", fsec("ref"), fmin(0), fdef(0.45)),
			stat("offroadStat", "آفرود", "Off-road"),
			stat("fullTankStat", "باک کامل", "Full tank"),
			stat("healthStat", "سلامت", "Health"),
			stat("fuelStat", "سوخت", "Fuel"),
			stat("tireStat", "لاستیک", "Tyres"),
			stat("oilStat", "روغن", "Oil"),
			stat("brakeStat", "ترمز", "Brakes"),
			stat("cleanStat", "تمیزی", "Cleanliness"),
			fld("serviceInProgressLabel", "string", "در حال سرویس", "Service in progress", fsec("text")),
			fld("serviceCompleteLabel", "string", "سرویس کامل", "Service complete", fsec("text")),
			fld("repairInProgressLabel", "string", "در حال تعمیر", "Repair in progress", fsec("text")),
			fld("unavailableValueLabel", "string", "مقدار نامعلوم", "Unavailable value", fsec("text")),
			fld("upgradePrerequisiteMessage", "text", "پیام پیش‌نیاز ارتقا", "Upgrade prerequisite message", fsec("text")),
		}}
}

func shopBridgeType() gType {
	return gType{Type: typeShopBridge, Short: "GalleryShopBridgeConfig", Label: txt("درگاه فروشگاه‌ها", "Shop hub"),
		Sections: []gSection{{"text", txt("متن‌ها", "Texts")}, {"motion", txt("ورود", "Entrance")}},
		Fields: []gField{
			fld("title", "string", "عنوان", "Title", fsec("text")),
			strList("categories", "دسته‌ها", "Categories", "text"),
			fld("comingSoon", "string", "متن به‌زودی", "Coming soon", fsec("text")),
			fld("backLabel", "string", "دکمهٔ بازگشت", "Back button", fsec("text")),
			fld("iapLabel", "string", "دکمهٔ خرید درون‌برنامه‌ای", "In-app purchase button", fsec("text")),
			secs("entranceFadeSeconds", "ظاهر شدن صفحه", "Page fade", "motion", 0, 0.22),
			secs("entranceCardSeconds", "ظاهر شدن هر کارت", "Card fade", "motion", 0, 0.24),
			secs("entranceStaggerSeconds", "فاصلهٔ کارت‌ها", "Card stagger", "motion", 0, 0.03),
		}}
}

func gunGalleryType() gType {
	s := func(name, fa, en string) gField { return fld(name, "string", fa, en, fsec("labels")) }
	return gType{Type: typeGunGallery, Short: "GunGalleryConfig", Label: txt("نمایشگاه اسلحه", "Gun gallery"),
		Sections: []gSection{{"labels", txt("دکمه‌ها و عنوان‌ها", "Labels")}, {"lists", txt("فهرست‌ها", "Lists")}, {"messages", txt("پیام‌ها", "Messages")}, {"bars", txt("سقف نوارها", "Bar maximums")}},
		Fields: []gField{
			s("title", "عنوان", "Title"), s("filterLabel", "صافی", "Filter"), s("buyLabel", "خرید", "Buy"), s("upgradeLabel", "ارتقا", "Upgrade"),
			s("unlockLabel", "باز کردن قفل", "Unlock"), s("specsLabel", "مشخصات", "Specs"), s("levelLabel", "سطح", "Level"), s("maxLabel", "بیشترین سطح", "Max"),
			s("previousLabel", "قبلی", "Previous"), s("nextLabel", "بعدی", "Next"), s("backLabel", "بازگشت", "Back"), s("customizeLabel", "شخصی‌سازی", "Customize"),
			s("acceptLabel", "بله", "Yes"), s("cancelLabel", "نه", "No"),
			strList("filterNames", "نام دسته‌ها", "Category names", "lists"),
			strList("statNames", "نام ویژگی‌ها", "Stat names", "lists"),
			fld("noGunsLabel", "text", "دسته خالی", "Empty category", fsec("messages")),
			fld("unavailableLabel", "text", "فروشگاه آماده نیست", "Shop not ready", fsec("messages")),
			fld("buyMessage", "text", "پرسش خرید", "Buy question", fsec("messages"), fhint("{0} نام اسلحه و {1} قیمت به سکه", "{0} is the gun, {1} the coin price")),
			fld("unlockMessage", "text", "پرسش باز کردن قفل", "Unlock question", fsec("messages"), fhint("{0} نام اسلحه و {1} قیمت به جم", "{0} is the gun, {1} the gem price")),
			fld("insufficientCoinMessage", "text", "کمبود سکه", "Not enough coins", fsec("messages")),
			fld("insufficientGemMessage", "text", "کمبود جم", "Not enough gems", fsec("messages")),
			fld("maxReloadSeconds", "float", "سقف زمان تعویض خشاب (ثانیه)", "Max reload (s)", fsec("bars"), fmin(0.01), fdef(3.0)),
			fld("maxFireIntervalSeconds", "float", "سقف زمان بین شلیک (ثانیه)", "Max fire interval (s)", fsec("bars"), fmin(0.01), fdef(1.0)),
		}}
}

func quizCatalogType() gType {
	tex := func(name, fa, en string) gField { return fld(name, "object", fa, en, funity("Texture2D")) }
	ids := func(name, fa, en string) gField {
		return fld(name, "list", fa, en, funity("string[]"), fof(fld("", "string", "شناسه", "Id")))
	}
	return gType{Type: typeQuizCatalog, Short: "InstituteQuizCatalog", Label: txt("آموزشگاه و آزمون", "Institute quiz"),
		Sections: []gSection{{"inst", txt("آموزشگاه‌ها", "Institutes")}, {"missions", txt("دوره‌ها", "Courses")}, {"levels", txt("آزمون‌ها", "Tests")}, {"banks", txt("بانک سؤال", "Question banks")}, {"questions", txt("سؤال‌ها", "Questions")}, {"packs", txt("بسته‌های محتوا", "Content packs")}},
		Fields: []gField{
			fld("institutes", "list", "آموزشگاه‌ها", "Institutes", fsec("inst"), funity("QuizInstituteData[]"), fof(fld("", "struct", "آموزشگاه", "Institute", funity("QuizInstituteData"), ffields(
				fld("id", "string", "شناسه", "Id"), fld("name", "string", "نام", "Name"), tex("cover", "تصویر جلد", "Cover"),
				ids("missionIds", "دوره‌ها (شناسه)", "Courses (ids)"),
			)))),
			fld("missions", "list", "دوره‌ها", "Courses", fsec("missions"), funity("QuizMissionData[]"), fof(fld("", "struct", "دوره", "Course", funity("QuizMissionData"), ffields(
				fld("id", "string", "شناسه", "Id"), fld("name", "string", "نام", "Name"),
				ids("levelIds", "آزمون‌ها (شناسه)", "Tests (ids)"),
				fld("contentPackId", "string", "بستهٔ محتوا (شناسه)", "Content pack (id)"),
				fld("contents", "list", "محتوای دوره", "Course content", funity("MissionContentData[]"), fof(fld("", "struct", "محتوا", "Content", funity("MissionContentData"), ffields(
					fld("id", "string", "شناسه", "Id"),
					fld("type", "enum", "نوع", "Type", fopts(missionContentTypes...), funity("MissionContentType"), fdef("Link")),
					fld("title", "string", "عنوان", "Title"), fld("text", "text", "متن", "Text"), fld("url", "string", "نشانی", "URL"),
					tex("thumbnail", "تصویر کوچک", "Thumbnail"),
					fld("images", "list", "تصویرها", "Images", funity("Texture2D[]"), fof(tex("", "تصویر", "Image"))),
					fld("videoClip", "object", "ویدیو", "Video", funity("VideoClip")),
				)))),
			)))),
			fld("levels", "list", "آزمون‌ها", "Tests", fsec("levels"), funity("QuizLevelData[]"), fof(fld("", "struct", "آزمون", "Test", funity("QuizLevelData"), ffields(
				fld("id", "string", "شناسه", "Id"), fld("name", "string", "نام", "Name"),
				fld("repositoryId", "string", "بانک سؤال (شناسه)", "Question bank (id)"),
				fld("questionCount", "int", "تعداد سؤال", "Questions", fmin(1), fdef(10.0)),
				fld("requiredCorrectAnswers", "int", "پاسخ درست لازم", "Correct answers to pass", fmin(1), fdef(9.0)),
				fld("timeLimitSeconds", "float", "زمان هر سؤال (ثانیه)", "Time limit (s)", fmin(1), fdef(30.0)),
				fld("rewardCoins", "int", "جایزه (سکه)", "Reward (coins)", fmin(0), fdef(5000.0)),
			)))),
			fld("repositories", "list", "بانک‌های سؤال", "Question banks", fsec("banks"), funity("QuizRepositoryData[]"), fof(fld("", "struct", "بانک", "Bank", funity("QuizRepositoryData"), ffields(
				fld("id", "string", "شناسه", "Id"), fld("name", "string", "نام", "Name"),
				ids("questionIds", "سؤال‌ها (شناسه)", "Questions (ids)"),
			)))),
			fld("questions", "list", "سؤال‌ها", "Questions", fsec("questions"), funity("QuizQuestionData[]"), fof(fld("", "struct", "سؤال", "Question", funity("QuizQuestionData"), ffields(
				fld("id", "string", "شناسه", "Id"), fld("text", "text", "متن سؤال", "Question"),
				fld("category", "string", "دسته", "Category"), fld("difficulty", "string", "سختی", "Difficulty"),
				fld("educationalNote", "text", "نکتهٔ آموزشی", "Teaching note"), tex("image", "تصویر", "Image"),
				fld("answers", "list", "گزینه‌ها", "Answers", funity("QuizAnswerData[]"), fof(fld("", "struct", "گزینه", "Answer", funity("QuizAnswerData"), ffields(
					fld("id", "string", "شناسه", "Id"), fld("text", "string", "متن", "Text"), tex("image", "تصویر", "Image"),
					fld("isCorrect", "bool", "درست", "Correct", fdef(false)),
				)))),
			)))),
			fld("contentPacks", "list", "بسته‌های محتوا", "Content packs", fsec("packs"), funity("QuizContentPackData[]"), fof(fld("", "struct", "بسته", "Pack", funity("QuizContentPackData"), ffields(
				fld("id", "string", "شناسه", "Id"), fld("name", "string", "نام", "Name"),
				fld("types", "list", "نوع‌های مجاز", "Allowed types", funity("InstituteContentType[]"), fof(fld("", "enum", "نوع", "Type", fopts(instituteContentTypes...), funity("InstituteContentType"), fdef("Image")))),
				fld("contents", "list", "محتوا", "Contents", funity("QuizContentData[]"), fof(fld("", "struct", "محتوا", "Content", funity("QuizContentData"), ffields(
					fld("id", "string", "شناسه", "Id"), fld("name", "string", "نام", "Name"),
					fld("type", "enum", "نوع", "Type", fopts(instituteContentTypes...), funity("InstituteContentType"), fdef("Image")),
					tex("thumbnail", "تصویر کوچک", "Thumbnail"), tex("imageFile", "تصویر", "Image"),
					fld("imageSequence", "list", "تصویرهای پشت هم", "Image sequence", funity("Texture2D[]"), fof(tex("", "تصویر", "Image"))),
					fld("videoFile", "string", "مسیر ویدیو", "Video path"),
					fld("soundFile", "object", "صدا", "Sound", funity("AudioClip")),
					fld("text", "text", "متن", "Text"), fld("url", "string", "نشانی", "URL"),
					fld("file", "object", "فایل", "File", funity("TextAsset")),
				)))),
			)))),
		}}
}

func coreTypes() []gType {
	return []gType{databaseType(), statDesignType(), testersType(), streamingType(), backupType(), followType(), cutCatalogType(), garageCardType(), shopBridgeType(), gunGalleryType(), quizCatalogType()}
}

func (x *gIndex) linkCore() {
	for _, t := range coreFamily.Types {
		for _, e := range x.byType[t] {
			x.addOwner(e.AssetID, e.AssetID)
		}
	}
}

func coreIDs(list []any, key string) (map[string]bool, bool) {
	seen := map[string]bool{}
	bad := false
	for _, v := range list {
		id := strings.TrimSpace(strOf(mapOf(v)[key]))
		if id == "" || seen[id] {
			bad = true
		}
		seen[id] = true
	}
	return seen, bad
}

func coreMissing(known map[string]bool, list []any) bool {
	for _, v := range list {
		if !known[strings.TrimSpace(strOf(v))] {
			return true
		}
	}
	return false
}

func quizProblems(d map[string]any) []string {
	p := []string{}
	qs, levels, banks, missions, packs, insts := listOf(d["questions"]), listOf(d["levels"]), listOf(d["repositories"]), listOf(d["missions"]), listOf(d["contentPacks"]), listOf(d["institutes"])
	qID, b1 := coreIDs(qs, "id")
	lID, b2 := coreIDs(levels, "id")
	rID, b3 := coreIDs(banks, "id")
	mID, b4 := coreIDs(missions, "id")
	pID, b5 := coreIDs(packs, "id")
	_, b6 := coreIDs(insts, "id")
	if b1 || b2 || b3 || b4 || b5 || b6 {
		p = append(p, "ids")
	}
	links := false
	for _, v := range banks {
		links = links || coreMissing(qID, listOf(mapOf(v)["questionIds"]))
	}
	for _, v := range levels {
		links = links || !rID[strings.TrimSpace(strOf(mapOf(v)["repositoryId"]))]
	}
	for _, v := range missions {
		m := mapOf(v)
		links = links || coreMissing(lID, listOf(m["levelIds"]))
		if c := strings.TrimSpace(strOf(m["contentPackId"])); c != "" && !pID[c] {
			links = true
		}
	}
	for _, v := range insts {
		links = links || coreMissing(mID, listOf(mapOf(v)["missionIds"]))
	}
	if links {
		p = append(p, "links")
	}
	bankSize := map[string]int{}
	for _, v := range banks {
		m := mapOf(v)
		bankSize[strings.TrimSpace(strOf(m["id"]))] = len(listOf(m["questionIds"]))
	}
	for _, v := range levels {
		m := mapOf(v)
		n, _ := numberOf(m["questionCount"])
		need, _ := numberOf(m["requiredCorrectAnswers"])
		size, ok := bankSize[strings.TrimSpace(strOf(m["repositoryId"]))]
		if need > n || (ok && float64(size) < n) {
			p = append(p, "level")
			break
		}
	}
	for _, v := range qs {
		right := 0
		for _, a := range listOf(mapOf(v)["answers"]) {
			if b, _ := mapOf(a)["isCorrect"].(bool); b {
				right++
			} else if n, ok := numberOf(mapOf(a)["isCorrect"]); ok && n != 0 {
				right++
			}
		}
		if right != 1 {
			p = append(p, "answers")
			break
		}
	}
	return p
}

func coreProblems(idx *gIndex, e *gEntry) []string {
	p := []string{}
	d := e.Data
	switch e.Type {
	case typeDatabase:
		if len(listOf(d["vehicles"])) == 0 || len(listOf(d["chapters"])) == 0 {
			p = append(p, "empty")
		}
		xp := listOf(mapOf(d["progression"])[backingName("XpThresholds")])
		for i := 1; i < len(xp); i++ {
			a, _ := numberOf(xp[i-1])
			b, _ := numberOf(xp[i])
			if b <= a {
				p = append(p, "xp")
				break
			}
		}
		if _, bad := coreIDs(listOf(d["backupCars"]), "id"); bad {
			p = append(p, "backup")
		}
		if s := idx.ref(d["starterHelicopter"]); s != nil {
			in := false
			for _, h := range listOf(d["helicopters"]) {
				if r := idx.ref(h); r != nil && r.AssetID == s.AssetID {
					in = true
				}
			}
			if !in {
				p = append(p, "starter")
			}
		}
	case typeTesters:
		if _, bad := coreIDs(listOf(d["testers"]), "deviceId"); bad {
			p = append(p, "ids")
		}
	case typeStreaming:
		n, _ := numberOf(d["lodLevels"])
		th := listOf(d["lodScoreThresholds"])
		bad := len(th) != int(n)
		for i := 1; i < len(th); i++ {
			a, _ := numberOf(th[i-1])
			b, _ := numberOf(th[i])
			if b > a {
				bad = true
			}
		}
		if bad {
			p = append(p, "lod")
		}
	case typeBackup:
		if uiAbove(d, "closestItMayArrive", "arrivesBehindPlayer") || uiAbove(d, "straightAtTargetWithin", "backToPathHistoryBeyond") {
			p = append(p, "range")
		}
	case typeCutCatalog:
		if len(listOf(d["cards"])) == 0 {
			p = append(p, "empty")
		}
	case typeGunGallery:
		for _, k := range []string{"buyMessage", "unlockMessage"} {
			s := strOf(d[k])
			if !strings.Contains(s, "{0}") || !strings.Contains(s, "{1}") {
				p = append(p, "format")
				break
			}
		}
	case typeQuizCatalog:
		p = append(p, quizProblems(d)...)
	}
	return p
}

func coreExtra(e *gEntry) map[string]any {
	d := e.Data
	switch e.Type {
	case typeDatabase:
		return map[string]any{"cars": len(listOf(d["vehicles"])), "guns": len(listOf(d["guns"])), "helicopters": len(listOf(d["helicopters"])), "chapters": len(listOf(d["chapters"])), "coin": d["introCoin"], "gem": d["introGem"]}
	case typeTesters:
		return map[string]any{"count": len(listOf(d["testers"])), "on": d["enableTesterAccess"]}
	case typeCutCatalog:
		return map[string]any{"count": len(listOf(d["cards"]))}
	case typeBackup:
		return map[string]any{"calls": d["callsPerMission"]}
	case typeStreaming:
		return map[string]any{"range": d["playerOccupationRange"], "levels": d["lodLevels"]}
	case typeShopBridge:
		return map[string]any{"count": len(listOf(d["categories"]))}
	case typeGunGallery:
		return map[string]any{"count": len(listOf(d["filterNames"]))}
	case typeQuizCatalog:
		return map[string]any{"questions": len(listOf(d["questions"])), "levels": len(listOf(d["levels"])), "institutes": len(listOf(d["institutes"]))}
	}
	return map[string]any{}
}

func (s *service) gCore(w http.ResponseWriter, r *http.Request) {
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
	stats := map[string]int{"game": 0, "garage": 0, "institute": 0, "problems": 0, "pending": 0, "conflicts": 0}
	groups := map[string][]envItem{"game": {}, "garage": {}, "institute": {}}
	for _, k := range coreKinds {
		list := append([]*gEntry{}, idx.byType[k.Type]...)
		sort.SliceStable(list, func(i, j int) bool { return naturalLess(list[i].Name, list[j].Name) })
		for _, e := range list {
			it := envItem{AssetID: e.AssetID, Kind: k.Kind, Name: e.Name, Folder: e.Folder, Extra: coreExtra(e), Uses: []dialogueUse{}, Problems: coreProblems(idx, e)}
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
	out := map[string]any{"stats": stats}
	for g, l := range groups {
		out[g] = l
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

func (s *service) gCoreItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	kind, group := "", ""
	if e != nil {
		kind, group = coreKindOf(e.Type)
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
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": coreFamily.Key, "kind": kind, "group": group, "card": s.viewOf(e, syncs[e.AssetID], conf, cfg),
		"extra": coreExtra(e), "uses": []dialogueUse{}, "problems": coreProblems(idx, e), "conflicts": conf})
}
