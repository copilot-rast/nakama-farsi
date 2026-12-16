package main

import (
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	typeHud           = "GameHudCard"
	typePopup         = "GeneralPopupConfig"
	typePause         = "PauseMenuUI.PauseMenuConfig"
	typeResult        = "MissionResultUI.MissionResultConfig"
	typeStats         = "StatisticsUI.StatisticsConfig"
	typeHealthBars    = "WorldHealthBarsConfig"
	typeGarageUI      = "GarageReferenceConfig"
	typeGarageInspect = "GarageInspectCameraConfig"
	typeGarageCat     = "GarageCategoryCameraConfig"
	typeGaragePreview = "UI.References.GarageReference.GarageVehiclePreviewConfig"
	typeGarageSession = "GarageSceneSessionConfig"
	typeMapUI         = "MapReferenceConfig"
	typeMapPage       = "MapPageCard"
	typeMapIcons      = "MapItemIconManagerConfig"
	typeMapIcon       = "MapItemIconPreset"
)

var uiFamily = garageFamily{Key: "ui", Short: "GameHudCard", Label: txt("رابط کاربری", "User interface"),
	Types: []string{typeHud, typePopup, typePause, typeResult, typeStats, typeHealthBars, typeGarageUI, typeGarageInspect, typeGarageCat, typeGaragePreview, typeGarageSession, typeMapUI, typeMapPage, typeMapIcons, typeMapIcon}}

var uiKinds = []struct{ Kind, Group, Type string }{
	{"hud", "screens", typeHud}, {"popup", "screens", typePopup}, {"pause", "screens", typePause}, {"result", "screens", typeResult}, {"stats", "screens", typeStats}, {"bars", "screens", typeHealthBars},
	{"garage", "garage", typeGarageUI}, {"inspect", "garage", typeGarageInspect}, {"category", "garage", typeGarageCat}, {"preview", "garage", typeGaragePreview}, {"session", "garage", typeGarageSession},
	{"map", "map", typeMapUI}, {"page", "map", typeMapPage}, {"icons", "map", typeMapIcons}, {"icon", "map", typeMapIcon},
}

var mapIconTypes = []string{"Generic", "Mission", "Garage", "Gas", "Parking", "Police", "Enemy", "Collectible"}
var statIcons = []string{"Distance", "Jump", "Race", "Drift", "Destruction", "Time", "Overtake"}
var statRewards = []string{"Gem", "Coin", "Experience"}
var statTiers = []string{"Bronze", "Silver", "Gold", "Platinum"}

func uiKindOf(t string) (string, string) {
	for _, k := range uiKinds {
		if k.Type == t {
			return k.Kind, k.Group
		}
	}
	return "", ""
}

func clipField(name, fa, en string, opts ...fopt) gField {
	return fld(name, "object", fa, en, append([]fopt{funity("AudioClip")}, opts...)...)
}

func secs(name, fa, en, sec string, min, def float64) gField {
	return fld(name, "float", fa+" (ثانیه)", en+" (s)", fsec(sec), fmin(min), fdef(def))
}

func hudType() gType {
	return gType{Type: typeHud, Short: "GameHudCard", Label: txt("صفحهٔ بازی (HUD)", "Game HUD"),
		Sections: []gSection{{"input", txt("دکمه‌های رانندگی", "Driving buttons")}, {"speed", txt("سرعت‌سنج", "Speedometer")}, {"warn", txt("هشدارها", "Warnings")},
			{"health", txt("نوار جان", "Health bar")}, {"brief", txt("معرفی مأموریت", "Mission brief")}, {"sound", txt("صدا", "Sound")}, {"test", txt("دادهٔ آزمایشی ویرایشگر", "Editor test data")}},
		Fields: []gField{
			fld("steerPressValue", "float", "مقدار فرمان با دکمه", "Steer button value", fsec("input"), frange(0, 1), fdef(1.0)),
			fld("throttlePressValue", "float", "مقدار گاز با دکمه", "Throttle button value", fsec("input"), frange(0, 1), fdef(1.0)),
			fld("brakePressValue", "float", "مقدار ترمز با دکمه", "Brake button value", fsec("input"), frange(0, 1), fdef(1.0)),
			fld("handBrakePressValue", "float", "مقدار ترمز دستی با دکمه", "Handbrake button value", fsec("input"), frange(0, 1), fdef(1.0)),
			secs("playerSearchInterval", "فاصلهٔ پیدا کردن بازیکن", "Player search interval", "input", 0, 0.5),
			fld("designAspectRatio", "float", "نسبت طراحی صفحه", "Design aspect ratio", fsec("input"), fmin(0.1), fdef(1.7777778), fhint("۱٫۷۸ یعنی ۱۶ به ۹", "1.78 means 16:9")),
			fld("fallbackMaxSpeedKmh", "float", "بیشترین سرعت پیش‌فرض (کیلومتر بر ساعت)", "Fallback max speed (km/h)", fsec("speed"), fmin(1), fdef(240.0), fhint("وقتی ماشین بیشترین سرعت ندارد", "Used when the car has no max speed")),
			fld("speedIconPetrolVisible", "bool", "نماد بنزین", "Fuel icon", fsec("speed"), fdef(false)),
			fld("speedIconOilVisible", "bool", "نماد روغن", "Oil icon", fsec("speed"), fdef(false)),
			fld("speedIconTireVisible", "bool", "نماد لاستیک", "Tyre icon", fsec("speed"), fdef(false)),
			fld("speedIconBrakeVisible", "bool", "نماد ترمز", "Brake icon", fsec("speed"), fdef(true)),
			secs("speedWarningBlinkSeconds", "چشمک هشدار سرعت‌سنج", "Speedometer warning blink", "warn", 0.05, 0.45),
			fld("speedWarningDimOpacity", "float", "کم‌رنگی هشدار خاموش", "Dimmed warning opacity", fsec("warn"), frange(0, 1), fdef(0.15)),
			fld("speedWarningMinimumSpeedKmh", "float", "کمترین سرعت برای هشدار (کیلومتر بر ساعت)", "Min speed for warnings (km/h)", fsec("warn"), fmin(0), fdef(1.5)),
			colorField("speedWarningCriticalColor", "رنگ هشدار جدی", "Critical warning colour", fsec("warn")),
			colorField("speedWarningActivityColor", "رنگ هشدار فعالیت", "Activity warning colour", fsec("warn")),
			colorField("missionWarningTextColor", "رنگ متن هشدار مأموریت", "Mission warning text colour", fsec("warn"), fhint("برای هشدار فرار دشمن و تمام شدن زمان", "Used by enemy escape and time warnings")),
			secs("missionWarningPulseIntervalSeconds", "فاصلهٔ تپش هشدار", "Warning pulse interval", "warn", 0.55, 1.45),
			secs("missionWarningPulseRaisedSeconds", "ماندن تپش در اوج", "Warning pulse peak", "warn", 0.15, 0.22),
			fld("consumptionCard", "ref", "کارت گاراژ برای آستانهٔ مصرف", "Garage card for the low fuel limit", fsec("warn"), fref(typeGarageCard), funity("GarageCard")),
			fld("health", "struct", "نوار جان", "Health bar", fsec("health"), funity("GameHudHealthData"), ffields(
				fld("TestSliderValue", "float", "مقدار آزمایشی", "Test value", frange(0, 1), fdef(1.0)),
				fld("SliderAnimationSeconds", "float", "حرکت نوار (ثانیه)", "Bar animation (s)", fmin(0), fdef(0.28)),
				fld("BarVisibilityAnimationSeconds", "float", "ظاهر شدن نوار (ثانیه)", "Show and hide (s)", fmin(0), fdef(0.22)),
				fld("BarHideDelaySeconds", "float", "مکث تا پنهان شدن (ثانیه)", "Hide delay (s)", fmin(0), fdef(3.0)),
				fld("HeartBeatMinScale", "float", "کوچک‌ترین اندازهٔ تپش قلب", "Heartbeat min scale", frange(0.5, 1), fdef(0.9)),
				fld("HeartBeatMaxScale", "float", "بزرگ‌ترین اندازهٔ تپش قلب", "Heartbeat max scale", frange(1, 1.5), fdef(1.1)),
				fld("HeartBeatMinOpacity", "float", "کم‌رنگ‌ترین تپش قلب", "Heartbeat min opacity", frange(0, 1), fdef(0.7)),
				fld("HeartBeatSlowPeriodSeconds", "float", "تپش آرام (ثانیه)", "Slow beat (s)", fmin(0.05), fdef(1.1)),
				fld("HeartBeatFastPeriodSeconds", "float", "تپش تند (ثانیه)", "Fast beat (s)", fmin(0.05), fdef(0.32), fhint("وقتی جان کم است؛ باید از تپش آرام کوتاه‌تر باشد", "Used at low health; must be shorter than the slow beat")),
			)),
			secs("briefFadeInSeconds", "ظاهر شدن معرفی", "Brief fade in", "brief", 0, 2),
			secs("briefVisibleSeconds", "ماندن معرفی", "Brief visible", "brief", 0, 4),
			secs("briefFadeOutSeconds", "محو شدن معرفی", "Brief fade out", "brief", 0, 2),
			fld("sounds", "struct", "صداها", "Sounds", fsec("sound"), funity("GameHudSoundData"), ffields(
				fld("UiSoundVolume", "float", "بلندی", "Volume", frange(0, 1), fdef(1.0)),
				clipField("MapOpenSound", "باز شدن نقشه", "Map open"),
				clipField("MissionBriefSound", "معرفی مأموریت", "Mission brief"),
			)),
			fld("testMessage", "struct", "پیام آزمایشی", "Test message", fsec("test"), funity("GameHudMessageData"), ffields(
				fld("VisibleSeconds", "float", "ماندن (ثانیه)", "Visible (s)", fmin(0), fdef(3.0)),
				fld("Text", "text", "متن", "Text"),
				fld("Avatar", "object", "تصویر", "Avatar", funity("Texture2D")),
			)),
			fld("testMissionPrompt", "struct", "پیشنهاد مأموریت آزمایشی", "Test mission prompt", fsec("test"), funity("GameHudMissionPromptData"), ffields(
				fld("VisibleSeconds", "float", "ماندن (ثانیه)", "Visible (s)", fmin(0), fdef(5.0)),
				fld("Text", "string", "متن", "Text"),
			)),
			fld("testWaypoint", "struct", "مسیرنمای آزمایشی", "Test waypoint", fsec("test"), funity("GameHudWaypointData"), ffields(
				fld("TargetPoint", "vector3", "نقطهٔ هدف", "Target point"),
				colorField("ArrowColor", "رنگ پیکان", "Arrow colour"),
				fld("TimerSeconds", "int", "زمان (ثانیه)", "Timer (s)", fmin(0), fdef(30.0)),
				colorField("TimerColor", "رنگ زمان", "Timer colour"),
				fld("EnemyCount", "int", "تعداد دشمن", "Enemy count", fmin(0), fdef(5.0)),
			)),
		}}
}

func popupType() gType {
	return gType{Type: typePopup, Short: "GeneralPopupConfig", Label: txt("پنجرهٔ پیام", "Message popup"),
		Sections: []gSection{{"mission", txt("تأیید مأموریت", "Mission confirmation")}, {"labels", txt("دکمه‌ها", "Buttons")}, {"scroll", txt("پیام بلند", "Long messages")}, {"test", txt("دادهٔ آزمایشی ویرایشگر", "Editor test data")}},
		Fields: []gField{
			fld("missionQuestionFormat", "text", "پرسش شروع مأموریت", "Start mission question", fsec("mission"), fhint("{0} جای نام مأموریت است", "{0} is replaced by the mission name")),
			fld("missionAcceptLabel", "string", "دکمهٔ پذیرفتن", "Accept button", fsec("mission")),
			fld("missionCancelLabel", "string", "دکمهٔ رد", "Cancel button", fsec("mission")),
			secs("missionButtonDelaySeconds", "مکث تا فعال شدن دکمه‌ها", "Button delay", "mission", 0, 0),
			fld("missionStartFailedTitle", "string", "عنوان شروع نشدن", "Start failed title", fsec("mission")),
			fld("missionStartFailedMessage", "text", "متن شروع نشدن", "Start failed message", fsec("mission")),
			fld("missionCarNotAllowedTitle", "string", "عنوان ماشین نامناسب", "Wrong car title", fsec("mission")),
			fld("missionCarNotAllowedMessage", "text", "متن ماشین نامناسب", "Wrong car message", fsec("mission")),
			fld("missionNoAllowedCarsMessage", "text", "متن نبودن ماشین مناسب", "No allowed car message", fsec("mission")),
			fld("okButtonLabel", "string", "دکمهٔ تأیید", "OK button", fsec("labels")),
			fld("acceptButtonLabel", "string", "دکمهٔ قبول", "Accept button", fsec("labels")),
			fld("cancelButtonLabel", "string", "دکمهٔ رد", "Cancel button", fsec("labels")),
			secs("messageAutoScrollDelaySeconds", "مکث تا حرکت خودکار متن", "Auto scroll delay", "scroll", 0, 2.5),
			fld("messageAutoScrollSpeed", "float", "سرعت حرکت متن (پیکسل بر ثانیه)", "Auto scroll speed (px/s)", fsec("scroll"), fmin(1), fdef(32.0)),
			fld("testTitle", "string", "عنوان", "Title", fsec("test")),
			fld("testMessage", "text", "متن", "Message", fsec("test")),
			fld("testHeaderIcon", "object", "نماد بالا", "Header icon", fsec("test"), funity("Texture2D")),
			fld("testBodyIcon", "object", "نماد متن", "Body icon", fsec("test"), funity("Texture2D")),
			fld("testMirrorBodyIcon", "bool", "قرینهٔ نماد متن", "Mirror body icon", fsec("test"), fdef(false)),
			secs("testTimerSeconds", "زمان", "Timer", "test", 0.1, 4),
			fld("testPauseGame", "bool", "توقف بازی", "Pause the game", fsec("test"), fdef(false)),
			fld("testShowBackground", "bool", "نمایش پس‌زمینه", "Show background", fsec("test"), fdef(true)),
		}}
}

func pauseType() gType {
	return gType{Type: typePause, Short: "PauseMenuConfig", Label: txt("منوی توقف", "Pause menu"), Sections: []gSection{{"text", txt("متن‌ها", "Texts")}},
		Fields: []gField{
			fld("title", "string", "عنوان", "Title", fsec("text")),
			fld("resume", "string", "دکمهٔ ادامه", "Resume button", fsec("text")),
			fld("restart", "string", "دکمهٔ شروع دوباره", "Restart button", fsec("text")),
			fld("exitMission", "string", "دکمهٔ خروج از مرحله", "Exit mission button", fsec("text")),
			fld("quitGame", "string", "دکمهٔ خروج از بازی", "Quit game button", fsec("text")),
		}}
}

func resultType() gType {
	return gType{Type: typeResult, Short: "MissionResultConfig", Label: txt("نتیجهٔ مأموریت", "Mission result"), Sections: []gSection{{"main", txt("نتیجه", "Result")}},
		Fields: []gField{secs("autoNextSeconds", "رفتن خودکار به مرحلهٔ بعد", "Auto next", "main", 1, 30)}}
}

func statsType() gType {
	return gType{Type: typeStats, Short: "StatisticsConfig", Label: txt("آمار و دستاوردها", "Statistics"), Sections: []gSection{{"items", txt("دستاوردها", "Achievements")}},
		Fields: []gField{
			fld("items", "list", "دستاوردها", "Achievements", fsec("items"), funity("StatisticsConfig.Item[]"),
				fof(fld("", "struct", "دستاورد", "Achievement", funity("StatisticsConfig.Item"), ffields(
					fld("id", "string", "شناسه", "Id"),
					fld("title", "string", "عنوان", "Title"),
					fld("description", "text", "توضیح", "Description"),
					fld("icon", "enum", "نماد", "Icon", fopts(statIcons...), funity("StatisticsIcon"), fdef("Distance")),
					fld("reward", "enum", "جایزه", "Reward", fopts(statRewards...), funity("StatisticsReward"), fdef("Gem")),
					fld("rewardAmount", "int", "مقدار جایزه", "Reward amount", fmin(0), fdef(0.0)),
					fld("trophyTier", "enum", "رتبهٔ جام", "Trophy tier", fopts(statTiers...), funity("StatisticsTrophyTier"), fdef("Bronze")),
					fld("rewardClaimed", "bool", "جایزه گرفته شده (نمونه)", "Reward claimed (sample)", fdef(false)),
					fld("conditions", "list", "شرط‌ها", "Conditions", funity("StatisticsConfig.Condition[]"),
						fof(fld("", "struct", "شرط", "Condition", funity("StatisticsConfig.Condition"), ffields(
							fld("current", "float", "مقدار فعلی (نمونه)", "Current (sample)", fmin(0), fdef(0.0)),
							fld("target", "float", "هدف", "Target", fmin(0), fdef(1.0)),
						)))),
				)))),
		}}
}

func healthBarsType() gType {
	return gType{Type: typeHealthBars, Short: "WorldHealthBarsConfig", Label: txt("نوار جان دشمن‌ها", "Enemy health bars"),
		Sections: []gSection{{"main", txt("نوار", "Bar")}, {"scale", txt("اندازه با فاصله", "Size by distance")}, {"hit", txt("نمایش آسیب", "Damage feedback")}},
		Fields: []gField{
			fld("healthBarPrefab", "object", "پریفب نوار", "Bar prefab", fsec("main"), funity("GameObject")),
			fld("defaultWorldOffset", "vector3", "جای نوار بالای ماشین (متر)", "Offset above the car (m)", fsec("main")),
			colorField("enemyHealthFillColor", "رنگ نوار دشمن", "Enemy bar colour", fsec("main")),
			fld("removeWhenTargetDestroyed", "bool", "حذف با نابودی هدف", "Remove when the target dies", fsec("main"), fdef(true)),
			fld("scaleWithDistance", "bool", "تغییر اندازه با فاصله", "Scale with distance", fsec("scale"), fdef(true)),
			fld("nearScaleDistance", "float", "فاصلهٔ نزدیک (متر)", "Near distance (m)", fsec("scale"), fmin(0), fdef(8.0)),
			fld("farScaleDistance", "float", "فاصلهٔ دور (متر)", "Far distance (m)", fsec("scale"), fmin(0.01), fdef(45.0)),
			fld("minimumScale", "float", "کوچک‌ترین اندازه", "Min scale", fsec("scale"), fmin(0.01), fdef(0.75)),
			fld("maximumScale", "float", "بزرگ‌ترین اندازه", "Max scale", fsec("scale"), fmin(0.01), fdef(1.5)),
			colorField("damageFeedbackColor", "رنگ آسیب", "Damage colour", fsec("hit")),
			secs("damageFeedbackVisibleSeconds", "ماندن آسیب", "Damage visible", "hit", 0.1, 2),
			secs("damageFeedbackFadeSeconds", "محو شدن آسیب", "Damage fade", "hit", 0.05, 0.35),
		}}
}

func garageUIType() gType {
	max := func(name, fa, en string, def float64) gField {
		return fld(name, "float", fa, en, fsec("stats"), fmin(1), fdef(def), fhint("نوار این ویژگی در این عدد پر می‌شود", "The stat bar is full at this value"))
	}
	return gType{Type: typeGarageUI, Short: "GarageReferenceConfig", Label: txt("صفحهٔ گاراژ", "Garage screen"),
		Sections: []gSection{{"main", txt("محتوا", "Content")}, {"sound", txt("صداها", "Sounds")}, {"stats", txt("سقف نوار ویژگی‌ها", "Stat bar maximums")}, {"scroll", txt("حرکت فهرست‌ها", "Shelf scrolling")}},
		Fields: []gField{
			fld("garageCard", "ref", "کارت گاراژ", "Garage card", fsec("main"), fref(typeGarageCard), funity("GarageCard")),
			fld("garageUiSoundVolume", "float", "بلندی", "Volume", fsec("sound"), frange(0, 1), fdef(1.0)),
			clipField("garageButtonClickSound", "کلیک دکمه", "Button click", fsec("sound")),
			clipField("garageSelectionSound", "انتخاب", "Selection", fsec("sound")),
			clipField("garageBackSound", "برگشت", "Back", fsec("sound")),
			clipField("garageCarChangeSound", "عوض کردن ماشین", "Car change", fsec("sound")),
			clipField("garageServiceSuccessSound", "سرویس موفق", "Service done", fsec("sound")),
			clipField("garageServiceFailureSound", "سرویس ناموفق", "Service failed", fsec("sound")),
			max("speedMax", "سرعت", "Speed", 300),
			max("accelerationMax", "شتاب", "Acceleration", 100),
			max("powerMax", "قدرت", "Power", 100),
			max("handlingMax", "فرمان‌پذیری", "Handling", 100),
			max("nitroMax", "نیترو", "Nitro", 300),
			max("offroadMax", "آفرود", "Off-road", 100),
			max("fuelTankMax", "باک", "Fuel tank", 100),
			fld("garageStatValuePulseHoldMilliseconds", "int", "تپش عدد ویژگی (میلی‌ثانیه)", "Stat value pulse (ms)", fsec("stats"), frange(16, 200), fdef(144.0)),
			fld("garageUpgradeScrollMouseDragSensitivity", "float", "حساسیت کشیدن با ماوس", "Mouse drag sensitivity", fsec("scroll"), frange(0.1, 1), fdef(0.65)),
			fld("garageUpgradeScrollDecelerationRate", "float", "ماندگاری سُر خوردن", "Glide keep rate", fsec("scroll"), frange(0.01, 0.99), fdef(0.135), fhint("بیشتر یعنی سُر خوردن طولانی‌تر", "Higher glides longer")),
		}}
}

func garageInspectType() gType {
	return gType{Type: typeGarageInspect, Short: "GarageInspectCameraConfig", Label: txt("دوربین بازدید گاراژ", "Garage inspect camera"),
		Sections: []gSection{{"orbit", txt("چرخش دور ماشین", "Orbit")}, {"zoom", txt("بزرگ‌نمایی", "Zoom")}, {"blend", txt("جابه‌جایی", "Transitions")}},
		Fields: []gField{
			fld("yawSpeed", "float", "سرعت چرخش افقی", "Yaw speed", fsec("orbit"), fdef(0.22)),
			fld("pitchSpeed", "float", "سرعت چرخش عمودی", "Pitch speed", fsec("orbit"), fdef(0.12)),
			fld("minPitch", "float", "کمترین زاویه (درجه)", "Min pitch (°)", fsec("orbit"), fdef(8.0)),
			fld("maxPitch", "float", "بیشترین زاویه (درجه)", "Max pitch (°)", fsec("orbit"), fdef(34.0)),
			fld("minDistance", "float", "نزدیک‌ترین فاصله (متر)", "Min distance (m)", fsec("orbit"), fmin(0.1), fdef(5.2)),
			fld("maxDistance", "float", "دورترین فاصله (متر)", "Max distance (m)", fsec("orbit"), fmin(0.1), fdef(9.4)),
			fld("targetHeight", "float", "ارتفاع نقطهٔ نگاه (متر)", "Look-at height (m)", fsec("orbit"), fdef(0.0)),
			fld("touchZoomSpeed", "float", "سرعت بزرگ‌نمایی لمسی", "Touch zoom speed", fsec("zoom"), fmin(0), fdef(0.01)),
			fld("editorZoomSpeed", "float", "سرعت بزرگ‌نمایی در ویرایشگر", "Editor zoom speed", fsec("zoom"), fmin(0), fdef(0.018)),
			secs("blendDuration", "رفتن به حالت بازدید", "Blend in", "blend", 0, 0.18),
			secs("resetBlendDuration", "برگشت به حالت اول", "Reset blend", "blend", 0, 0.24),
		}}
}

func garageCatType() gType {
	return gType{Type: typeGarageCat, Short: "GarageCategoryCameraConfig", Label: txt("دوربین دسته‌های گاراژ", "Garage category camera"), Sections: []gSection{{"main", txt("جابه‌جایی", "Transition")}},
		Fields: []gField{secs("blendDuration", "زمان رفتن به دسته", "Blend", "main", 0, 0.24)}}
}

func garagePreviewType() gType {
	return gType{Type: typeGaragePreview, Short: "GarageVehiclePreviewConfig", Label: txt("نمایش ماشین در گاراژ", "Garage car preview"),
		Sections: []gSection{{"pose", txt("جای ماشین", "Pose")}, {"nitro", txt("نیترو", "Nitro")}},
		Fields: []gField{
			fld("initialDisplayCarIndex", "int", "ماشین اول (شماره)", "First car (index)", fsec("pose"), fmin(0), fdef(0.0)),
			fld("localPosition", "vector3", "جابه‌جایی", "Position", fsec("pose")),
			fld("localEulerAngles", "vector3", "چرخش (درجه)", "Rotation (°)", fsec("pose")),
			fld("localScale", "vector3", "اندازه", "Scale", fsec("pose")),
			secs("nitroBurstDuration", "مدت نیترو", "Nitro burst", "nitro", 0.05, 0.5),
			fld("nitroStartSizeMinMax", "vector2", "اندازهٔ ذره (کمترین و بیشترین)", "Particle size (min, max)", fsec("nitro")),
			fld("nitroShapePositionOffset", "vector3", "جای شروع ذره‌ها", "Particle start offset", fsec("nitro")),
			fld("nitroEmissionFactor", "float", "ضریب تراکم نیترو", "Nitro emission factor", fsec("nitro"), fmin(0), fdef(1.0), fhint("۱ یعنی همان پریفب؛ صفر یعنی خاموش", "1 keeps the prefab; 0 turns it off")),
		}}
}

func garageSessionType() gType {
	return gType{Type: typeGarageSession, Short: "GarageSceneSessionConfig", Label: txt("ورود به گاراژ", "Garage session"), Sections: []gSection{{"main", txt("گاراژ", "Garage")}},
		Fields: []gField{
			fld("cameraPriority", "int", "اولویت دوربین", "Camera priority", fsec("main"), fdef(1000.0)),
			fld("freezeWorldStreamingWhileOpen", "bool", "توقف بارگذاری شهر در گاراژ", "Freeze world streaming", fsec("main"), fdef(true)),
		}}
}

func mapUIType() gType {
	return gType{Type: typeMapUI, Short: "MapReferenceConfig", Label: txt("صفحهٔ نقشه", "Map screen"),
		Sections: []gSection{{"main", txt("محتوا", "Content")}, {"mini", txt("نقشهٔ کوچک", "Mini map")}, {"camera", txt("دوربین نقشه", "Map camera")}, {"fade", txt("جابه‌جایی", "Transitions")}, {"sound", txt("صداها", "Sounds")}},
		Fields: []gField{
			fld("mapPageCard", "ref", "کارت صفحهٔ نقشه", "Map page card", fsec("main"), fref(typeMapPage), funity("MapPageCard")),
			fld("mapLevelMarkerTemplate", "object", "قالب نشان فصل", "Chapter marker template", fsec("main"), funity("VisualTreeAsset")),
			fld("instituteContentCardTemplate", "object", "قالب کارت آموزشگاه", "Institute card template", fsec("main"), funity("VisualTreeAsset")),
			fld("instituteCategoryCardTemplate", "object", "قالب دستهٔ آموزشگاه", "Institute category template", fsec("main"), funity("VisualTreeAsset")),
			fld("allowPlayLockedMission", "bool", "اجازهٔ بازی مأموریت قفل", "Allow locked missions", fsec("main"), fdef(false), fhint("فقط برای آزمایش", "For testing only")),
			fld("miniMapLevelMarkerSize", "float", "اندازهٔ نشان فصل", "Chapter marker size", fsec("mini"), fmin(1), fdef(40.0)),
			fld("miniMapItemIconScale", "float", "اندازهٔ نمادها", "Icon scale", fsec("mini"), fmin(0.01), fdef(0.28)),
			fld("miniMapMissionIconScale", "float", "اندازهٔ نماد مأموریت", "Mission icon scale", fsec("mini"), fmin(0.01), fdef(1.0)),
			fld("mapOpenZoomHeightMultiplier", "float", "بزرگ‌نمایی هنگام باز شدن", "Zoom when opened", fsec("camera"), fdef(0.68)),
			fld("mapMinZoomHeightMultiplier", "float", "کمترین بزرگ‌نمایی", "Min zoom", fsec("camera"), fdef(0.35)),
			fld("mapMaxZoomHeightMultiplier", "float", "بیشترین بزرگ‌نمایی", "Max zoom", fsec("camera"), fdef(1.15)),
			fld("mapPanSensitivity", "float", "حساسیت جابه‌جایی", "Pan sensitivity", fsec("camera"), fdef(1.0)),
			fld("mapPanXOffsetRange", "vector2", "محدودهٔ جابه‌جایی افقی (کمترین، بیشترین)", "Horizontal pan range (min, max)", fsec("camera")),
			fld("mapPanYOffsetRange", "vector2", "محدودهٔ جابه‌جایی عمودی (کمترین، بیشترین)", "Vertical pan range (min, max)", fsec("camera")),
			fld("mapTouchZoomHeightSpeed", "float", "سرعت بزرگ‌نمایی لمسی", "Touch zoom speed", fsec("camera"), fdef(8.0)),
			fld("mapEditorZoomHeightSpeed", "float", "سرعت بزرگ‌نمایی در ویرایشگر", "Editor zoom speed", fsec("camera"), fdef(12.0)),
			secs("mapOpenTransitionSeconds", "باز شدن نقشه", "Map open", "fade", 0, 0.5),
			secs("mapCloseTransitionSeconds", "بسته شدن نقشه", "Map close", "fade", 0, 0.5),
			secs("missionStartFadeInSeconds", "تاریک شدن شروع مأموریت", "Mission start fade in", "fade", 0, 0.45),
			secs("missionStartBlackHoldSeconds", "ماندن در تاریکی", "Black hold", "fade", 0, 0.12),
			secs("missionStartFadeOutSeconds", "روشن شدن شروع مأموریت", "Mission start fade out", "fade", 0, 0.45),
			fld("mapUiSoundVolume", "float", "بلندی", "Volume", fsec("sound"), frange(0, 1), fdef(1.0)),
			clipField("mapButtonClickSound", "کلیک دکمه", "Button click", fsec("sound")),
			clipField("mapSelectionSound", "انتخاب", "Selection", fsec("sound")),
			clipField("mapBackSound", "برگشت", "Back", fsec("sound")),
			clipField("mapMarkerClickSound", "کلیک نشان", "Marker click", fsec("sound")),
			clipField("mapMissionStartSound", "شروع مأموریت", "Mission start", fsec("sound")),
			clipField("instituteCorrectAnswerSound", "پاسخ درست آموزشگاه", "Institute right answer", fsec("sound")),
			clipField("instituteWrongAnswerSound", "پاسخ غلط آموزشگاه", "Institute wrong answer", fsec("sound")),
		}}
}

func mapPageType() gType {
	names := func(name, fa, en string) gField {
		return fld(name, "list", fa, en, fsec("buttons"), funity("string[]"), fhint("نام دکمه‌ها در فایل رابط کاربری", "Button names in the UI file"), fof(fld("", "string", "نام", "Name")))
	}
	return gType{Type: typeMapPage, Short: "MapPageCard", Label: txt("کارت صفحهٔ نقشه", "Map page card"),
		Sections: []gSection{{"main", txt("پیام‌ها", "Messages")}, {"markers", txt("نشان فصل‌ها", "Chapter markers")}, {"buttons", txt("دکمه‌ها", "Buttons")}},
		Fields: []gField{
			fld("activeMissionGarageBlockedMessage", "text", "پیام بسته بودن گاراژ در مأموریت", "Garage blocked during a mission", fsec("main")),
			fld("lockedMissionBlockedMessage", "text", "پیام مأموریت قفل", "Locked mission message", fsec("main")),
			secs("feedbackMessageSeconds", "ماندن پیام", "Message visible", "main", 0, 2.5),
			fld("feedbackPopupHideAnimationMilliseconds", "int", "پنهان شدن پیام (میلی‌ثانیه)", "Message hide (ms)", fsec("main"), fmin(0), fdef(240.0)),
			fld("closeMissionPopupOnOutsideClick", "bool", "بستن پنجرهٔ مأموریت با کلیک بیرون", "Close the mission popup on outside click", fsec("main"), fdef(true)),
			fld("hudSuppressorKey", "string", "کلید پنهان کردن HUD", "HUD hide key", fsec("main")),
			fld("levelMarkers", "list", "نشان‌ها", "Markers", fsec("markers"), funity("MapLevelMarkerCardData[]"),
				fof(fld("", "struct", "نشان", "Marker", funity("MapLevelMarkerCardData"), ffields(
					fld("name", "string", "نام", "Name"),
					fld("levelIndex", "int", "شمارهٔ مرحله", "Level index", fmin(0), fdef(0.0)),
					fld("position", "vector3", "جا روی نقشه", "Position"),
				)))),
			names("filterButtonNames", "دکمه‌های صافی", "Filter buttons"),
			names("panelButtonNames", "دکمه‌های پنل", "Panel buttons"),
		}}
}

func mapIconsType() gType {
	return gType{Type: typeMapIcons, Short: "MapItemIconManagerConfig", Label: txt("نمادهای نقشه", "Map icon manager"), Sections: []gSection{{"main", txt("نمادها", "Icons")}},
		Fields: []gField{
			fld("mapItemIconTemplate", "object", "قالب نماد", "Icon template", fsec("main"), funity("VisualTreeAsset")),
			secs("playerSearchInterval", "فاصلهٔ پیدا کردن بازیکن", "Player search interval", "main", 0, 0.5),
			fld("removeWhenTargetDestroyed", "bool", "حذف با نابودی هدف", "Remove when the target dies", fsec("main"), fdef(true)),
			fld("discoveredPlayerPrefsPrefix", "string", "پیشوند ذخیرهٔ کشف‌شده‌ها", "Discovered save prefix", fsec("main"), fhint("عوض کردنش کشف‌های قبلی بازیکن‌ها را پاک می‌کند", "Changing it forgets what players already found")),
		}}
}

func mapIconType() gType {
	return gType{Type: typeMapIcon, Short: "MapItemIconPreset", Label: txt("نماد نقشه", "Map icon"),
		Sections: []gSection{{"id", txt("شناسه", "Identity")}, {"look", txt("نما", "Look")}, {"show", txt("دیده شدن", "Visibility")}, {"progress", txt("پیشرفت", "Progress")}},
		Fields: []gField{
			fld("icon", "object", "تصویر", "Sprite", fsec("id"), funity("Sprite")),
			fld("displayName", "string", "نام", "Name", fsec("id")),
			fld("itemType", "enum", "نوع", "Type", fsec("id"), fopts(mapIconTypes...), funity("MapItemIconType"), fdef("Generic")),
			colorField("tint", "رنگ", "Tint", fsec("look")),
			fld("offset", "vector2", "جابه‌جایی (متر)", "Offset (m)", fsec("look")),
			fld("iconSize", "vector2", "اندازه (پیکسل)", "Size (px)", fsec("look")),
			fld("scaleAspect", "float", "اندازه در دورترین نما", "Scale zoomed out", fsec("look"), fmin(0), fdef(1.0)),
			fld("zoomInScale", "float", "اندازه در نزدیک‌ترین نما", "Scale zoomed in", fsec("look"), fmin(0), fdef(1.0)),
			fld("miniMapScale", "float", "ضریب در نقشهٔ کوچک", "Mini map multiplier", fsec("look"), fmin(0.01), fdef(1.0)),
			fld("rotateWithTarget", "bool", "چرخش با جهت هدف", "Turn with the target", fsec("look"), fdef(false)),
			fld("initiallyVisible", "bool", "از اول دیده شود", "Visible at start", fsec("show"), fdef(true)),
			fld("activationDistance", "float", "فاصلهٔ ظاهر شدن (متر)", "Show distance (m)", fsec("show"), fmin(0), fdef(0.0), fhint("صفر یعنی همیشه", "0 means always")),
			fld("discoveryKey", "string", "کلید کشف", "Discovery key", fsec("show"), fhint("برای ماشین‌ها خالی بماند", "Leave empty for vehicles")),
			fld("poi", "bool", "مکان ویژه", "Point of interest", fsec("show"), fdef(false)),
			fld("pathfind", "bool", "مسیریابی", "Pathfinding", fsec("show"), fdef(false)),
			fld("progressBar", "bool", "نوار پیشرفت", "Progress bar", fsec("progress"), fdef(false)),
			fld("progressText", "bool", "متن پیشرفت", "Progress text", fsec("progress"), fdef(false)),
			fld("progressTemplate", "object", "قالب پیشرفت", "Progress template", fsec("progress"), funity("VisualTreeAsset")),
			fld("progressValue", "float", "مقدار نمونه", "Sample value", fsec("progress"), frange(0, 1), fdef(0.5)),
			fld("progressTextValue", "string", "متن نمونه", "Sample text", fsec("progress")),
		}}
}

func uiTypes() []gType {
	return []gType{hudType(), popupType(), pauseType(), resultType(), statsType(), healthBarsType(), garageUIType(), garageInspectType(), garageCatType(), garagePreviewType(), garageSessionType(), mapUIType(), mapPageType(), mapIconsType(), mapIconType()}
}

func (x *gIndex) linkUI() {
	for _, t := range uiFamily.Types {
		for _, e := range x.byType[t] {
			x.addOwner(e.AssetID, e.AssetID)
		}
	}
}

func uiNum(m map[string]any, k string) (float64, bool) { return numberOf(m[k]) }

func uiAbove(m map[string]any, lo, hi string) bool {
	a, ok1 := uiNum(m, lo)
	b, ok2 := uiNum(m, hi)
	return ok1 && ok2 && a > b
}

func uiVecAbove(v any) bool {
	m := mapOf(v)
	a, ok1 := numberOf(m["x"])
	b, ok2 := numberOf(m["y"])
	return ok1 && ok2 && a > b
}

func uiProblems(idx *gIndex, e *gEntry) []string {
	p := []string{}
	d := e.Data
	switch e.Type {
	case typeHud:
		if uiAbove(mapOf(d["health"]), "HeartBeatFastPeriodSeconds", "HeartBeatSlowPeriodSeconds") {
			p = append(p, "beat")
		}
	case typePopup:
		if !strings.Contains(strOf(d["missionQuestionFormat"]), "{0}") {
			p = append(p, "format")
		}
	case typePause:
		for _, k := range []string{"title", "resume", "restart", "exitMission", "quitGame"} {
			if strings.TrimSpace(strOf(d[k])) == "" {
				p = append(p, "text")
				break
			}
		}
	case typeStats:
		seen := map[string]bool{}
		for _, v := range listOf(d["items"]) {
			id := strings.TrimSpace(strOf(mapOf(v)["id"]))
			if id == "" || seen[id] {
				p = append(p, "ids")
				break
			}
			seen[id] = true
		}
	case typeHealthBars:
		if uiAbove(d, "minimumScale", "maximumScale") || uiAbove(d, "nearScaleDistance", "farScaleDistance") {
			p = append(p, "scale")
		}
	case typeGarageInspect:
		if uiAbove(d, "minPitch", "maxPitch") || uiAbove(d, "minDistance", "maxDistance") {
			p = append(p, "range")
		}
	case typeMapUI:
		if idx.ref(d["mapPageCard"]) == nil {
			p = append(p, "page")
		}
		if uiAbove(d, "mapMinZoomHeightMultiplier", "mapMaxZoomHeightMultiplier") || uiVecAbove(d["mapPanXOffsetRange"]) || uiVecAbove(d["mapPanYOffsetRange"]) {
			p = append(p, "range")
		}
	case typeMapPage:
		if len(listOf(d["levelMarkers"])) == 0 {
			p = append(p, "markers")
		}
	case typeMapIcon:
		if refID(d["icon"]) == "" && objectPath(d["icon"]) == "" {
			p = append(p, "icon")
		}
	}
	return p
}

func objectPath(v any) string {
	m := mapOf(v)
	if m == nil {
		return ""
	}
	if s := strOf(m["$object"]); s != "" {
		return s
	}
	return strOf(m["path"])
}

func uiExtra(e *gEntry) map[string]any {
	d := e.Data
	switch e.Type {
	case typeStats:
		return map[string]any{"count": len(listOf(d["items"]))}
	case typeMapPage:
		return map[string]any{"count": len(listOf(d["levelMarkers"]))}
	case typeMapIcon:
		return map[string]any{"type": d["itemType"]}
	case typeResult:
		return map[string]any{"seconds": d["autoNextSeconds"]}
	case typePause:
		return map[string]any{"text": d["title"]}
	case typeHud, typeGarageUI, typeMapUI:
		v := "mapUiSoundVolume"
		if e.Type == typeGarageUI {
			v = "garageUiSoundVolume"
		}
		if e.Type == typeHud {
			return map[string]any{"volume": mapOf(d["sounds"])["UiSoundVolume"]}
		}
		return map[string]any{"volume": d[v]}
	}
	return map[string]any{}
}

func (x *gIndex) uiUses(e *gEntry) []dialogueUse {
	out := []dialogueUse{}
	if e.Type != typeMapPage {
		return out
	}
	for _, m := range x.byType[typeMapUI] {
		if r := x.ref(m.Data["mapPageCard"]); r != nil && r.AssetID == e.AssetID {
			out = append(out, dialogueUse{AssetID: m.AssetID, Name: m.Name})
		}
	}
	return out
}

func (s *service) gUI(w http.ResponseWriter, r *http.Request) {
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
	stats := map[string]int{"screens": 0, "garage": 0, "map": 0, "problems": 0, "pending": 0, "conflicts": 0}
	groups := map[string][]envItem{"screens": {}, "garage": {}, "map": {}}
	for _, k := range uiKinds {
		list := append([]*gEntry{}, idx.byType[k.Type]...)
		sort.SliceStable(list, func(i, j int) bool { return naturalLess(list[i].Name, list[j].Name) })
		for _, e := range list {
			it := envItem{AssetID: e.AssetID, Kind: k.Kind, Name: e.Name, Folder: e.Folder, Extra: uiExtra(e), Uses: idx.uiUses(e), Problems: uiProblems(idx, e)}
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

func (s *service) gUIItem(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	kind, group := "", ""
	if e != nil {
		kind, group = uiKindOf(e.Type)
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
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": uiFamily.Key, "kind": kind, "group": group, "card": s.viewOf(e, syncs[e.AssetID], conf, cfg),
		"extra": uiExtra(e), "uses": idx.uiUses(e), "problems": uiProblems(idx, e), "conflicts": conf})
}
