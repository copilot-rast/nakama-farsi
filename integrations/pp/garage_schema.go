package main

import (
	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
)

const (
	typeConsumption = "Vehicles.Config.VehicleConsumptionConfig"
	typeDetach      = "Vehicles.Visual.VehiclePartDetachConfig"
	typeCamera      = "Vehicles.Config.VehicleCameraSettings"
	typeMeta        = "AssetData.Cards.MetaCard"
	typeHelicopter  = "GameData.HelicopterCard"
	typeHeliSet     = "Modules.GamePlay.Actor.Vehicles.Helicopter.Scripts.HelicopterSettings"
	typeHeliPerf    = "Modules.GamePlay.Actor.Vehicles.Helicopter.Scripts.HelicopterPerformance"
	typeGunCard     = "GameData.GunCard"
	typeGunConfig   = "Modules.GamePlay.Shooting.Weapons.Configs.GunConfig"
)

type gBit struct {
	Name  string `json:"name"`
	Value int64  `json:"value"`
}

type gField struct {
	Name     string         `json:"name"`
	Type     string         `json:"type"`
	Label    itemkinds.Text `json:"label"`
	Hint     itemkinds.Text `json:"hint,omitempty"`
	Min      *float64       `json:"min,omitempty"`
	Max      *float64       `json:"max,omitempty"`
	Options  []string       `json:"options,omitempty"`
	Values   []int64        `json:"values,omitempty"`
	Bits     []gBit         `json:"bits,omitempty"`
	Ref      []string       `json:"ref,omitempty"`
	Of       *gField        `json:"of,omitempty"`
	Fields   []gField       `json:"fields,omitempty"`
	Default  any            `json:"default,omitempty"`
	Section  string         `json:"section,omitempty"`
	Locked   bool           `json:"locked,omitempty"`
	Required bool           `json:"required,omitempty"`
	Unity    string         `json:"unity"`
	Asset    string         `json:"asset,omitempty"`
}

type gSection struct {
	Key   string         `json:"key"`
	Label itemkinds.Text `json:"label"`
}

type gType struct {
	Type     string         `json:"type"`
	Short    string         `json:"short"`
	Label    itemkinds.Text `json:"label"`
	IDField  string         `json:"idField,omitempty"`
	ReadOnly bool           `json:"readOnly,omitempty"`
	Family   string         `json:"family,omitempty"`
	Sections []gSection     `json:"sections,omitempty"`
	Fields   []gField       `json:"fields"`
}

type fopt func(*gField)

func fmin(v float64) fopt { return func(f *gField) { f.Min = &v } }
func frange(a, b float64) fopt {
	return func(f *gField) { f.Min, f.Max = &a, &b }
}
func fdef(v any) fopt           { return func(f *gField) { f.Default = v } }
func fsec(s string) fopt        { return func(f *gField) { f.Section = s } }
func fopts(o ...string) fopt    { return func(f *gField) { f.Options = o } }
func fvals(v ...int64) fopt     { return func(f *gField) { f.Values = v } }
func fref(t ...string) fopt     { return func(f *gField) { f.Ref = t } }
func flocked() fopt             { return func(f *gField) { f.Locked = true } }
func freq() fopt                { return func(f *gField) { f.Required = true } }
func fhint(fa, en string) fopt  { return func(f *gField) { f.Hint = txt(fa, en) } }
func fof(of gField) fopt        { return func(f *gField) { o := of; f.Of = &o } }
func ffields(fs ...gField) fopt { return func(f *gField) { f.Fields = fs } }
func funity(t string) fopt      { return func(f *gField) { f.Unity = t } }
func fasset(t string) fopt      { return func(f *gField) { f.Asset = t } }

func fld(name, typ, fa, en string, opts ...fopt) gField {
	f := gField{Name: name, Type: typ, Label: txt(fa, en)}
	switch typ {
	case "float":
		f.Unity = "float"
	case "double":
		f.Unity = "double"
	case "int":
		f.Unity = "int"
	case "long":
		f.Unity = "long"
	case "bool":
		f.Unity = "bool"
	case "string", "text":
		f.Unity = "string"
	case "vector2":
		f.Unity = "Vector2"
	case "vector3":
		f.Unity = "Vector3"
	case "curve":
		f.Unity = "AnimationCurve"
	}
	for _, o := range opts {
		o(&f)
	}
	return f
}

func backingName(name string) string { return "<" + name + ">k__BackingField" }

var (
	contentTypes   = []string{"Icon", "Cover", "Media_Video", "Media_Image", "Media_Sound", "Asset", "Material"}
	emptyTypes     = []string{"NotSupported", "Supporting"}
	depTypes       = []string{"Prerequisite", "Incompatible"}
	constTypes     = []string{"Number", "Boolean", "String", "JSON"}
	effectTypes    = []string{"Hit", "Miss", "VehicleCollision", "IndestructibleCollision", "DestructibleCollision", "None", "DoorDetach", "HelicopterCrash", "PartDetach"}
	effectLevels   = []string{"Light", "Medium", "Heavy"}
	damagePartBits = []gBit{{"DoorFrontLeft", 1}, {"DoorFrontRight", 2}, {"DoorBackLeft", 4}, {"DoorBackRight", 8}, {"DoorRear", 16}, {"ShieldBack", 32}, {"ShieldFront", 64}, {"ShieldSide", 128}}
)

func contentEntry() gField {
	return fld("", "struct", "محتوا", "Content", funity("AssetCard.AssetContentEntry"), ffields(
		fld("name", "string", "نام", "Name"),
		fld("type", "enum", "نوع", "Type", fopts(contentTypes...), funity("ContentType"), fdef("Icon")),
		fld("useUrl", "bool", "از نشانی اینترنتی", "Use URL"),
		fld("url", "string", "نشانی", "URL"),
		fld("file", "object", "فایل در یونیتی", "Unity file", funity("UnityEngine.Object")),
	))
}

func vehicleCardType() gType {
	return gType{Type: typeVehicleCard, Short: "VehicleCard", Label: txt("کارت ماشین", "Vehicle card"), IDField: "Id",
		Sections: []gSection{{"identity", txt("شناسه و نام", "Identity")}, {"sale", txt("فروش و باز شدن", "Sale and unlock")}, {"links", txt("کارت‌های وصل", "Linked cards")}},
		Fields: []gField{
			fld("Id", "string", "شناسه", "Id", fsec("identity"), freq(), fhint("فقط هنگام ساخت عوض می‌شود", "Set only when the car is made")),
			fld("EnglishName", "string", "نام انگلیسی", "English name", fsec("identity")),
			fld("Persianname", "string", "نام فارسی", "Persian name", fsec("identity")),
			fld("coin", "int", "قیمت (سکه)", "Price (coin)", fsec("sale"), fdef(0.0)),
			fld("unlockGem", "int", "جم برای باز کردن زودتر", "Gems to unlock early", fsec("sale"), fdef(0.0), fhint("صفر یعنی باز کردن رایگان", "0 means the unlock is free")),
			fld("unlockLevel", "int", "سطح باز شدن", "Unlock level", fsec("sale"), fmin(1), fdef(1.0)),
			fld("isHidden", "bool", "پنهان در گاراژ", "Hidden in the garage", fsec("sale"), fdef(false), fhint("ماشین پنهان فقط برای بازیکنی که آن را دارد دیده می‌شود", "A hidden car is shown only to players who own it")),
			fld("Description", "text", "توضیح", "Description", fsec("identity")),
			fld("Logo", "object", "لوگو", "Logo", fsec("identity"), funity("Sprite")),
			fld("vehicleSettings", "ref", "تنظیم ماشین", "Vehicle settings", fsec("links"), fref(typeSettings), funity("VehicleSettings")),
			fld("serviceCard", "ref", "کارت سرویس", "Service card", fsec("links"), fref(typeService), funity("VehicleServiceCard")),
			fld("activeItems", "ref", "قطعه‌های نصب‌شده", "Fitted parts", fsec("links"), fref(typeCollection), funity("AssetCollectionCard")),
			fld("boughtItems", "ref", "قطعه‌های خریده‌شده", "Bought parts", fsec("links"), fref(typeCollection), funity("AssetCollectionCard")),
			fld("categoryUpgradeCustomizeItems", "list", "اسلات‌ها", "Slots", fsec("links"), funity("AssetCollectionCard[]"), fof(fld("", "ref", "اسلات", "Slot", fref(typeCollection), funity("AssetCollectionCard")))),
		}}
}

func settingsType() gType {
	obj := func(name, fa, en, unity string) gField {
		return fld(backingName(name), "object", fa, en, fsec("unity"), funity(unity))
	}
	return gType{Type: typeSettings, Short: "VehicleSettings", Label: txt("تنظیم ماشین", "Vehicle settings"),
		Sections: []gSection{{"main", txt("نام و کلاس", "Name and class")}, {"links", txt("کارت‌های وصل", "Linked cards")}, {"unity", txt("فایل‌های یونیتی", "Unity files")}},
		Fields: []gField{
			fld(backingName("CarName"), "string", "نام ماشین (CarName)", "Car name", fsec("main")),
			fld(backingName("CarClassType"), "enum", "کلاس", "Class", fsec("main"), fopts(carClasses...), funity("CarClass"), fdef("SUV")),
			fld(backingName("PerformanceConfig"), "ref", "عملکرد", "Performance", fsec("links"), fref(typePerformance), funity("VehiclePerformance")),
			fld(backingName("ConsumptionConfig"), "ref", "مصرف", "Consumption", fsec("links"), fref(typeConsumption), funity("VehicleConsumptionConfig")),
			obj("VehicleAudioConfig", "صدا", "Audio", "VehicleAudioConfigSO"),
			obj("VehicleSFX", "افکت صوتی", "Sound effects", "VehicleSFXSo"),
			obj("TireFxConfigSo", "افکت لاستیک", "Tyre effects", "VehicleTireFxConfigSO"),
			obj("WheelSkidConfigSo", "رد لاستیک", "Wheel skid", "WheelSkidConfigSO"),
			obj("CarLightConfigSo", "چراغ‌ها", "Lights", "CarLightConfigSO"),
			obj("ScrapeEffectConfigSo", "افکت خراش", "Scrape effect", "ScrapeEffectConfigSO"),
			obj("CollisionEffectConfigSo", "افکت برخورد", "Collision effect", "CollisionEffectConfigSO"),
			obj("SkeletonPrefab", "اسکلت", "Skeleton", "VehicleVisualSkeleton"),
			obj("DamageVisualConfig", "ظاهر آسیب", "Damage look", "VehicleDamageVisualConfig"),
			obj("DamageEffectConfigSo", "افکت آسیب", "Damage effect", "VehicleDamageEffectConfigSO"),
			fld(backingName("PartDetachConfig"), "ref", "جدا شدن قطعه‌ها", "Part detach", fsec("links"), fref(typeDetach), funity("VehiclePartDetachConfig")),
			fld("cameraSettings", "ref", "دوربین", "Camera", fsec("links"), fref(typeCamera), funity("VehicleCameraSettings")),
			obj("EcsVehiclePrefab", "پریفب ECS (مدل)", "ECS prefab (model)", "GameObject"),
			fld(backingName("EcsBankIndex"), "int", "شمارهٔ بانک ECS", "ECS bank index", fsec("unity"), fdef(0.0)),
			obj("MapIconPreset", "آیکون نقشه", "Map icon", "MapItemIconPreset"),
		}}
}

func performanceType() gType {
	f := func(name, fa, en, sec string, opts ...fopt) gField {
		return fld(name, "float", fa, en, append([]fopt{fsec(sec)}, opts...)...)
	}
	fields := []gField{
		f("runtimeSpeedMultiplier", "ضریب سرعت", "Speed multiplier", "speed", fdef(1.0)),
		f("runtimeAccelerattionMultiplier", "ضریب شتاب", "Acceleration multiplier", "speed", fdef(1.0)),
		f("maxSpeedKmh", "سرعت بیشینه (کیلومتر)", "Top speed (km/h)", "speed", fdef(180.0)),
		f("maxSpeedKmhInReverse", "سرعت بیشینهٔ دنده‌عقب", "Top reverse speed", "speed", fdef(60.0)),
		f("maxSpeedKmhInReverse_Multiplier", "ضریب سرعت دنده‌عقب", "Reverse speed multiplier", "speed", fdef(1.5)),
		f("engineBrakeStrength", "قدرت ترمز موتور", "Engine brake strength", "engine", fdef(1.5)),
		f("maxSpeedVisualCoefficient", "ضریب نمایش سرعت", "Speed display factor", "speed", fdef(1.0)),
		f("engineMaxRPM", "دور بیشینهٔ موتور", "Max RPM", "engine", fmin(100), fdef(7000.0)),
		f("engineIdleRPM", "دور درجا", "Idle RPM", "engine", fmin(100), fdef(700.0)),
		f("engineMaxTorque", "گشتاور بیشینه", "Max torque", "engine", fmin(0), fdef(300.0)),
		f("engineBrakingIntensity", "شدت ترمز موتور", "Engine braking intensity", "engine", frange(0, 1), fdef(0.25)),
		f("engineAngularInertia", "اینرسی موتور", "Engine inertia", "engine", fmin(0.01), fdef(0.5)),
		fld("engineAngularVelCalc", "enumraw", "روش محاسبهٔ سرعت زاویه‌ای موتور", "Engine angular velocity calculation", fsec("engine"), funity("VehicleControlAuthoring.EngineAngularVelocityCalculationType"), fhint("نام‌های این enum در پکیج com.unity.vehicles است و در پروژه نیست؛ عدد یا نام", "The enum lives in com.unity.vehicles; number or name")),
		fld("engineStartOnAwake", "bool", "روشن شدن موتور در شروع", "Start engine on awake", fsec("engine"), fdef(true)),
		fld("engineStartOnThrottle", "bool", "روشن شدن با گاز", "Start engine on throttle", fsec("engine"), fdef(false)),
		fld("engineTorqueCurve", "curve", "منحنی گشتاور", "Torque curve", fsec("engine")),
		fld("engineTorqueCurveSamples", "int", "نمونه‌های منحنی گشتاور", "Torque curve samples", fsec("engine"), fdef(16.0)),
		f("nitroDuration", "مدت نیترو (ثانیه)", "Nitro duration (s)", "nitro", fdef(3.0)),
		f("cooldownTime", "زمان شارژ دوباره (ثانیه)", "Cooldown (s)", "nitro", fdef(4.0)),
		f("nitroMaxSpeed", "سرعت بیشینه با نیترو", "Nitro top speed", "nitro", fdef(220.0)),
		f("nitroThrottleMultiplier", "ضریب گاز نیترو", "Nitro throttle multiplier", "nitro", fdef(1.3)),
		fld("transmissionIsAutomatic", "bool", "گیربکس خودکار", "Automatic gearbox", fsec("gearbox"), fdef(true)),
		fld("forwardGearRatios", "list", "نسبت دنده‌های جلو", "Forward gear ratios", fsec("gearbox"), funity("List<float>"), fof(fld("", "float", "نسبت", "Ratio"))),
		fld("reverseGearRatios", "list", "نسبت دنده‌عقب", "Reverse gear ratios", fsec("gearbox"), funity("List<float>"), fof(fld("", "float", "نسبت", "Ratio"))),
		f("finalDriveRatio", "نسبت دیفرانسیل", "Final drive ratio", "gearbox", fmin(0.01), fdef(3.0)),
		f("shiftUpRPM", "دور تعویض به بالا", "Shift up RPM", "gearbox", fdef(6000.0)),
		f("shiftDownRPM", "دور تعویض به پایین", "Shift down RPM", "gearbox", fdef(2000.0)),
		f("steerSpeed", "سرعت فرمان", "Steer speed", "steer", fmin(0), fdef(5.0)),
		fld("curveSteerSpeedFactor", "curve", "منحنی سرعت فرمان", "Steer speed curve", fsec("steer")),
		f("maxSteerAngleDegree", "زاویهٔ بیشینهٔ فرمان", "Max steer angle", "steer", fdef(25.0)),
		f("globalMaxSpeed", "سقف سرعت کلی", "Global max speed", "speed", fmin(0), fdef(300.0)),
		f("steeringSensitivityLowSpeed", "حساسیت فرمان در سرعت کم", "Steering sensitivity, low speed", "steer", frange(0, 1), fdef(1.0)),
		f("steeringSensitivityHighSpeed", "حساسیت فرمان در سرعت زیاد", "Steering sensitivity, high speed", "steer", frange(0, 1), fdef(0.2)),
		f("maxBrakeTorque", "گشتاور بیشینهٔ ترمز", "Max brake torque", "brake", fmin(0), fdef(40000.0)),
		f("handbrakeAsBrakeBelowKmh", "ترمز دستی مثل ترمز زیر این سرعت", "Handbrake acts as brake below (km/h)", "brake", fmin(0), fdef(20.0)),
		f("wheelAngularVelocityLimit", "سقف سرعت زاویه‌ای چرخ", "Wheel angular velocity limit", "wheel", fdef(-1.0)),
		fld("swapThrottleBrakeInReverse", "bool", "جابه‌جایی گاز و ترمز در دنده‌عقب", "Swap throttle and brake in reverse", fsec("brake"), fdef(true)),
		f("wheelRadius", "شعاع چرخ", "Wheel radius", "wheel", fmin(0.01), fdef(0.35)),
		f("wheelWidth", "پهنای چرخ", "Wheel width", "wheel", fmin(0.01), fdef(0.2)),
		f("wheelMass", "جرم چرخ", "Wheel mass", "wheel", fmin(0.01), fdef(30.0)),
		f("suspensionMaxLength", "بیشینهٔ طول کمک‌فنر", "Suspension max length", "wheel", fmin(0), fdef(0.3)),
		f("suspensionSpringRate", "سختی فنر", "Spring rate", "wheel", fmin(0), fdef(50.0)),
		f("suspensionDampingRate", "میرایی کمک‌فنر", "Damping rate", "wheel", fmin(0), fdef(6000.0)),
		f("visualSuspensionSharpness", "تیزی نمایش کمک‌فنر", "Visual suspension sharpness", "wheel", fmin(0), fdef(30.0)),
		f("antiRollBarStiffness", "سختی میل موج‌گیر", "Anti-roll bar stiffness", "wheel", fmin(0), fdef(10000.0)),
	}
	states := []struct{ fr, steer, lerp, curve, fa string }{
		{"Base", "Normal", "Normal", "Normal", "عادی"}, {"Dirt", "Dirt", "Dirt", "Dirt", "خاکی"}, {"Drift", "Drift", "Drift", "Drift", "دریفت"},
		{"SemiDrift", "SemiDrift", "SemiDrift", "SemiDrift", "نیمه‌دریفت"}, {"Reverse", "Revers", "Reverse", "Revers", "دریفت معکوس"},
	}
	for _, s := range states {
		sec := "friction" + s.fr
		fields = append(fields,
			fld("RearFrictionCurveMaximum_"+s.fr, "vector2", "اصطکاک عقب، بیشینه ("+s.fa+")", "Rear friction max ("+s.fr+")", fsec(sec)),
			fld("RearFrictionCurveMinimum_"+s.fr, "vector2", "اصطکاک عقب، کمینه ("+s.fa+")", "Rear friction min ("+s.fr+")", fsec(sec)),
			f("RearFrictionCircle_"+s.fr, "دایرهٔ اصطکاک عقب ("+s.fa+")", "Rear friction circle ("+s.fr+")", sec),
			fld("FrontFrictionCurveMaximum_"+s.fr, "vector2", "اصطکاک جلو، بیشینه ("+s.fa+")", "Front friction max ("+s.fr+")", fsec(sec)),
			fld("FrontFrictionCurveMinimum_"+s.fr, "vector2", "اصطکاک جلو، کمینه ("+s.fa+")", "Front friction min ("+s.fr+")", fsec(sec)),
			f("FrontFrictionCircle_"+s.fr, "دایرهٔ اصطکاک جلو ("+s.fa+")", "Front friction circle ("+s.fr+")", sec),
			f("SteerMultiplier_"+s.steer, "ضریب فرمان ("+s.fa+")", "Steer multiplier ("+s.fr+")", sec),
			f("lerpStateTime_"+s.lerp, "زمان رفتن به این حالت ("+s.fa+")", "State blend time ("+s.fr+")", sec),
			fld("curveThrottleSpeedFactor_"+s.curve, "curve", "منحنی گاز ("+s.fa+")", "Throttle curve ("+s.fr+")", fsec(sec)),
		)
	}
	layer := func(name, fa, en string) gField { return layerMaskField(name, fa, en) }
	fields = append(fields,
		f("aeroDragCoefficient", "ضریب پسا", "Drag coefficient", "aero", fdef(0.35)),
		fld("aeroDragOffset", "vector3", "جابه‌جایی نیروی پسا", "Drag offset", fsec("aero")),
		f("aeroDownforceCoefficient", "ضریب نیروی رو به پایین", "Downforce coefficient", "aero", fdef(0.1)),
		fld("aeroDownforceOffset", "vector3", "جابه‌جایی نیروی رو به پایین", "Downforce offset", fsec("aero")),
		fld("wheelColliderSideCount", "int", "تعداد ضلع برخوردگیر چرخ", "Wheel collider sides", fsec("collider"), fmin(3), fdef(6.0)),
		fld("wheelLayerOverrides", "struct", "لایه‌های برخورد چرخ", "Wheel layer overrides", fsec("collider"), funity("WheelColliderLayerOverrides"), ffields(
			fld("LayerOverridePriority", "int", "اولویت", "Priority"),
			layer("IncludeLayers", "لایه‌های شامل", "Include layers"),
			layer("ExcludeLayers", "لایه‌های بیرون", "Exclude layers"),
		)),
		fld("addWheelProtectorCollider", "bool", "برخوردگیر محافظ چرخ", "Wheel protector collider", fsec("collider"), fdef(true)),
		fld("wheelProtectorProvidesContacts", "bool", "تماس از محافظ چرخ", "Protector provides contacts", fsec("collider"), fdef(false)),
		fld("wheelProtectorPhysicsMaterial", "object", "متریال فیزیکی محافظ", "Protector physics material", fsec("collider"), funity("PhysicsMaterial")),
		f("mass", "جرم", "Mass", "mass", fmin(1), fdef(2500.0)),
		fld("scaleSuspensionWithMass", "bool", "کمک‌فنر با جرم تغییر کند", "Scale suspension with mass", fsec("mass"), fdef(false)),
		fld("centerOfMass", "vector3", "مرکز جرم", "Centre of mass", fsec("mass")),
		fld("Dimentions", "vector3", "ابعاد", "Dimensions", fsec("mass")),
		f("powerAttack", "قدرت ضربه", "Power attack", "power", frange(0, 100), fdef(50.0)),
		f("powerDefense", "قدرت دفاع", "Power defense", "power", frange(0, 100), fdef(50.0)),
		f("antiBulletPercent", "ضد گلوله (درصد)", "Anti bullet (%)", "power", frange(0, 100), fdef(0.0)),
		f("offroadPerformance", "عملکرد آفرود", "Offroad performance", "offroad", frange(0.1, 1), fdef(0.85)),
	)
	secs := []gSection{{"speed", txt("سرعت", "Speed")}, {"engine", txt("موتور", "Engine")}, {"nitro", txt("نیترو", "Nitro")}, {"gearbox", txt("گیربکس", "Gearbox")},
		{"steer", txt("فرمان", "Steering")}, {"brake", txt("ترمز", "Brakes")}, {"wheel", txt("چرخ و تعلیق", "Wheels and suspension")}}
	for _, s := range states {
		secs = append(secs, gSection{"friction" + s.fr, txt("اصطکاک: "+s.fa, "Friction: "+s.fr)})
	}
	secs = append(secs, gSection{"aero", txt("آیرودینامیک", "Aerodynamics")}, gSection{"collider", txt("برخوردگیر چرخ", "Wheel collider")},
		gSection{"mass", txt("جرم و ابعاد", "Mass and size")}, gSection{"power", txt("قدرت و ضد گلوله", "Power and armour")}, gSection{"offroad", txt("آفرود", "Offroad")})
	return gType{Type: typePerformance, Short: "VehiclePerformance", Label: txt("عملکرد ماشین", "Vehicle performance"), Sections: secs, Fields: fields}
}

func consumptionType() gType {
	f := func(name, fa, en string, def float64) gField {
		return fld(name, "float", fa, en, fmin(0), fdef(def), fsec("life"))
	}
	return gType{Type: typeConsumption, Short: "VehicleConsumptionConfig", Label: txt("مصرف ماشین", "Vehicle consumption"),
		Sections: []gSection{{"life", txt("هر کدام چقدر دوام دارد", "How far each one lasts")}, {"diag", txt("عیب‌یابی", "Diagnostics")}},
		Fields: []gField{
			f("fuelRangeKm", "کیلومتر با باک پر", "Km on a full tank", 100),
			f("tireLifeKm", "عمر لاستیک (کیلومتر)", "Tyre life (km)", 200),
			f("oilLifeKm", "عمر روغن (کیلومتر)", "Oil life (km)", 300),
			f("brakeLifeKm", "عمر لنت (کیلومتر ترمز)", "Brake pad life (braking km)", 12),
			f("carWashLifeKm", "تا شست‌وشو (کیلومتر)", "Km until a wash", 120),
			f("offroadMultiplier", "ضریب آفرود", "Offroad multiplier", 3),
			fld("logConsumption", "bool", "ثبت مصرف در لاگ", "Log consumption", fsec("diag"), fdef(false)),
		}}
}

func serviceType() gType {
	full := func(name, fa, en string) gField {
		return fld(name, "struct", fa, en, fsec("services"), funity("FullService"), ffields(
			fld("coin", "int", "سکه", "Coin", fmin(0), fdef(1000.0)),
			fld("gem", "int", "جم برای انجام فوری", "Gems to finish now", fmin(0), fdef(10.0)),
			fld("seconds", "float", "زمان (ثانیه)", "Time (s)", fmin(0), fdef(300.0)),
		))
	}
	return gType{Type: typeService, Short: "VehicleServiceCard", Label: txt("کارت سرویس", "Service card"),
		Sections: []gSection{{"garage", txt("گاراژ", "Garage")}, {"services", txt("سرویس‌ها", "Services")}},
		Fields: []gField{
			fld("garageMultiplier", "float", "ضریب قیمت گاراژ", "Garage price multiplier", fmin(0), fdef(1.5), fsec("garage")),
			full("fuel", "سوخت", "Fuel"),
			full("tire", "لاستیک", "Tyres"),
			full("oil", "روغن", "Oil"),
			full("brake", "ترمز", "Brakes"),
			full("carWash", "شست‌وشو", "Car wash"),
			fld("repairConfigured", "bool", "تعمیر بدنه آماده است", "Body repair is set up", fsec("garage"), fdef(false)),
			full("repair", "تعمیر بدنه", "Body repair"),
		}}
}

func detachType() gType {
	f := func(name, fa, en string, opts ...fopt) gField {
		return fld(name, "float", fa, en, append([]fopt{fsec("detach")}, opts...)...)
	}
	flags := func(name, fa, en string, def int64) gField {
		g := fld(name, "flags", fa, en, fsec("detach"), funity("VehicleDamagePartType"), fdef(float64(def)))
		g.Bits = damagePartBits
		return g
	}
	return gType{Type: typeDetach, Short: "VehiclePartDetachConfig", Label: txt("جدا شدن قطعه‌ها", "Part detach"),
		Sections: []gSection{{"detach", txt("آسیب و جدا شدن", "Damage and detach")}, {"feedback", txt("افکت", "Feedback")}},
		Fields: []gField{
			f("partHealth", "سلامت هر قطعه", "Part health", fmin(0.1), fdef(100.0)),
			f("damageToParentPercent", "سهم آسیب به ماشین (درصد)", "Damage passed to the car (%)", frange(0, 100), fdef(100.0)),
			flags("healthParts", "قطعه‌های دارای سلامت", "Parts with health", 15),
			f("hitPadding", "فاصلهٔ برخورد", "Hit padding", fmin(0), fdef(0.1)),
			f("debrisLifetimeSeconds", "عمر تکه‌ها (ثانیه)", "Debris lifetime (s)", fmin(0), fdef(20.0)),
			f("debrisMassKg", "جرم تکه (کیلوگرم)", "Debris mass (kg)", fmin(0.1), fdef(30.0)),
			f("detachImpulse", "ضربهٔ جدا شدن", "Detach impulse", fmin(0), fdef(6.0)),
			f("inheritCarVelocityPercent", "سرعت گرفته از ماشین (درصد)", "Car velocity inherited (%)", frange(0, 100), fdef(60.0)),
			f("tumbleTorque", "چرخش تکه", "Tumble torque", fmin(0), fdef(8.0)),
			f("linearDamping", "میرایی خطی", "Linear damping", fmin(0), fdef(0.05)),
			f("angularDamping", "میرایی چرخشی", "Angular damping", fmin(0), fdef(0.3)),
			f("knockStrength", "شدت تکان", "Knock strength", fmin(0), fdef(0.4)),
			flags("doorEffectParts", "قطعه‌های دارای افکت در", "Parts with the door effect", 15),
			fld("doorDetachEffect", "enum", "افکت کنده شدن در", "Door detach effect", fsec("feedback"), fopts(effectTypes...), funity("EffectType"), fdef("DoorDetach")),
			fld("doorDetachEffectIntensity", "enum", "شدت افکت در", "Door effect intensity", fsec("feedback"), fopts(effectLevels...), funity("EffectIntensity"), fdef("Heavy")),
			fld("partDetachEffect", "enum", "افکت جدا شدن قطعه", "Part detach effect", fsec("feedback"), fopts(effectTypes...), funity("EffectType"), fdef("PartDetach")),
			fld("partDetachEffectIntensity", "enum", "شدت افکت قطعه", "Part effect intensity", fsec("feedback"), fopts(effectLevels...), funity("EffectIntensity"), fdef("Heavy")),
		}}
}

func assetCardType() gType {
	return gType{Type: typeAssetCard, Short: "AssetCard", Label: txt("کارت قطعه", "Asset card"), IDField: "id",
		Sections: []gSection{{"identity", txt("شناسه", "Identity")}, {"core", txt("نام و توضیح", "Core")}, {"prices", txt("قیمت", "Prices")}, {"records", txt("زیررکوردها", "Sub-records")}, {"attrs", txt("سلامت و انقضا", "Health and expiry")}},
		Fields: []gField{
			fld("id", "string", "شناسه", "Id", fsec("identity"), freq()),
			fld("category", "ref", "دسته", "Category", fsec("identity"), fref(typeCategory), funity("CategoryCard")),
			fld("title", "string", "عنوان", "Title", fsec("core"), fhint("سطح قطعه از عنوان خوانده می‌شود، مثل Engine-Lvl:3", "The part level is read from the title, like Engine-Lvl:3")),
			fld("description", "text", "توضیح", "Description", fsec("core")),
			fld("key", "string", "کلید", "Key", fsec("core")),
			fld("prices", "list", "قیمت‌ها", "Prices", fsec("prices"), funity("PriceEntry[]"), fof(fld("", "struct", "قیمت", "Price", funity("PriceEntry"), ffields(
				fld("currency", "ref", "ارز", "Currency", fref(typeCurrency), funity("CurrencyCard")),
				fld("amount", "long", "مقدار", "Amount"),
			)))),
			fld("contents", "list", "محتواها", "Contents", fsec("records"), funity("AssetContentEntry[]"), fof(contentEntry())),
			fld("tags", "list", "تگ‌ها", "Tags", fsec("records"), funity("TagCard[]"), fof(fld("", "ref", "تگ", "Tag", fref(typeTag), funity("TagCard")))),
			fld("metaDependencies", "list", "وابستگی به متا", "Meta dependencies", fsec("records"), funity("AssetMetaDependencyEntry[]"), fof(fld("", "struct", "وابستگی", "Dependency", funity("AssetMetaDependencyEntry"), ffields(
				fld("meta", "ref", "متا", "Meta", fref(typeMeta), funity("MetaCard")),
				fld("value", "int", "مقدار", "Value"),
			)))),
			fld("dependencyUses", "list", "پیش‌نیاز و ناسازگاری", "Prerequisites and conflicts", fsec("records"), funity("AssetDependencyUseEntry[]"), fof(fld("", "struct", "وابستگی", "Dependency", funity("AssetDependencyUseEntry"), ffields(
				fld("otherAsset", "ref", "قطعهٔ دیگر", "Other part", fref(typeAssetCard), funity("AssetCard")),
				fld("type", "enum", "نوع", "Type", fopts(depTypes...), funity("AssetDependencyUseType"), fdef("Prerequisite")),
			)))),
			fld("parameters", "list", "پارامترها (افزایش آمار)", "Parameters (stat boosts)", fsec("records"), funity("AssetParameterEntry[]"), fof(fld("", "struct", "پارامتر", "Parameter", funity("AssetParameterEntry"), ffields(
				fld("parameter", "ref", "کلید", "Key", fref(typeParameterKey), funity("AssetParameterKeyCard")),
				fld("value", "double", "مقدار", "Value"),
			)))),
			fld("constParameters", "list", "مقدارهای ثابت", "Constant parameters", fsec("records"), funity("AssetConstParameterEntry[]"), fof(fld("", "struct", "مقدار ثابت", "Constant", funity("AssetConstParameterEntry"), ffields(
				fld("id", "string", "شناسه", "Id"),
				fld("key", "string", "کلید", "Key"),
				fld("valueType", "enum", "نوع مقدار", "Value type", fopts(constTypes...), funity("ConstParameterValueType"), fdef("Number")),
				fld("valueNumber", "double", "عدد", "Number"),
				fld("valueBoolean", "bool", "درست/نادرست", "Boolean"),
				fld("valueString", "string", "متن", "String"),
			)))),
			fld("health", "int", "سلامت", "Health", fsec("attrs"), fdef(0.0), fhint("صفر یعنی بدون سلامت", "0 = no health attribute")),
			fld("expire", "int", "انقضا (ساعت)", "Expiry (hours)", fsec("attrs"), fdef(0.0), fhint("صفر یعنی بدون انقضا", "0 = no expiry")),
		}}
}

func collectionType() gType {
	return gType{Type: typeCollection, Short: "AssetCollectionCard", Label: txt("مجموعه (اسلات)", "Collection (slot)"), IDField: "id",
		Sections: []gSection{{"main", txt("اسلات", "Slot")}, {"items", txt("قطعه‌ها", "Items")}},
		Fields: []gField{
			fld("id", "string", "شناسه", "Id", fsec("main"), freq()),
			fld("owner", "ref", "صاحب (کارت)", "Owner (card)", fsec("main"), fref(typeAssetCard), funity("AssetCard")),
			fld("assetCollectionOwner", "ref", "صاحب (مجموعه)", "Owner (collection)", fsec("main"), fref(typeCollection), funity("AssetCollectionCard")),
			fld("title", "string", "عنوان", "Title", fsec("main")),
			fld("description", "text", "توضیح", "Description", fsec("main")),
			fld("selectionType", "enum", "انتخاب", "Selection", fsec("main"), fopts(selections...), funity("SelectionType"), fdef("Single")),
			fld("emptySupport", "enum", "خالی بودن", "Empty allowed", fsec("main"), fopts(emptyTypes...), funity("EmptyType"), fdef("NotSupported")),
			fld("category", "ref", "دسته", "Category", fsec("main"), fref(typeCategory), funity("CategoryCard")),
			fld("items", "list", "قطعه‌ها", "Items", fsec("items"), funity("AssetCard[]"), fof(fld("", "ref", "قطعه", "Part", fref(typeAssetCard), funity("AssetCard")))),
			fld("contents", "list", "محتواها", "Contents", fsec("items"), funity("AssetContentEntry[]"), fof(contentEntry())),
			fld("tags", "list", "تگ‌ها", "Tags", fsec("main"), funity("TagCard[]"), fof(fld("", "ref", "تگ", "Tag", fref(typeTag), funity("TagCard")))),
		}}
}

func refType(t, short, fa, en string) gType {
	return gType{Type: t, Short: short, Label: txt(fa, en), IDField: "id", ReadOnly: true, Fields: []gField{
		fld("id", "string", "شناسه", "Id"), fld("key", "string", "کلید", "Key"),
	}}
}

var garageTypes = func() map[string]gType {
	out := map[string]gType{}
	list := []gType{vehicleCardType(), settingsType(), performanceType(), consumptionType(), serviceType(), detachType(), assetCardType(), collectionType(),
		refType(typeCategory, "CategoryCard", "دسته", "Category"), refType(typeTag, "TagCard", "تگ", "Tag"), refType(typeCurrency, "CurrencyCard", "ارز", "Currency"),
		refType(typeParameterKey, "AssetParameterKeyCard", "کلید پارامتر", "Parameter key"), refType(typeMeta, "MetaCard", "متا", "Meta"),
		helicopterCardType(), heliSettingsType(), heliPerformanceType(), gunCardType(), gunConfigType(),
		chapterCardType(), levelCardType(), missionCardType(), missionCarSettingsType(), missionHeliSettingsType(), poiCardType(), dialogueCardType(), weatherCardType(), trafficCardType(), cutsceneCardType(), liveCutType(), weatherTableType(), weatherFxType(), cameraType(),
		aiCarType(), aiRoleType(), aiDriveType(), freeRideType(), freeRideRepoType(),
		gunVisualType(), gunAudioType(), shootAIType(), shootPlayerType(typeShootAuto, "AutoShootingBehaviour", txt("رفتار شلیک خودکار بازیکن", "Player auto shooting"), typeAimAuto),
		shootPlayerType(typeShootManual, "ManualShootingBehaviour", txt("رفتار شلیک دستی بازیکن", "Player manual shooting"), typeAimManual), aimAIType(), aimAutoType(), aimManualType(),
		fxServiceType(), fxAudioType(), scrapeFxType(), crashFxType(), smokeFxType(), musicType(), crashDamageType(), stabilityType()}
	list = append(list, uiTypes()...)
	list = append(list, coreTypes()...)
	for _, t := range list {
		if f := familyOfType(t.Type); f != nil {
			t.Family = f.Key
		}
		out[t.Type] = t
	}
	return out
}()

var garageTypeOrder = []string{typeVehicleCard, typeSettings, typePerformance, typeConsumption, typeService, typeDetach, typeCamera, typeHelicopter, typeHeliSet, typeHeliPerf, typeGunCard, typeGunConfig, typeGunVisual, typeGunAudio, typeShootAI, typeShootAuto, typeShootManual, typeAimAI, typeAimAuto, typeAimManual, typeChapter, typeLevel, typeMission, typeMissionCar, typeMissionHeli, typePOI, typeDialogue, typeWeather, typeTraffic, typeCutscene, typeLiveCut, typeWeatherTable, typeWeatherFx, typeAICar, typeAIRole, typeAIDrive, typeFreeRide, typeFreeRideRepo, typeFxService, typeFxAudio, typeScrapeFx, typeCrashFx, typeSmokeFx, typeMusic, typeCrashDamage, typeStability, typeHud, typePopup, typePause, typeResult, typeStats, typeHealthBars, typeGarageUI, typeGarageInspect, typeGarageCat, typeGaragePreview, typeGarageSession, typeMapUI, typeMapPage, typeMapIcons, typeMapIcon, typeDatabase, typeStatDesign, typeBackup, typeStreaming, typeFollow, typeCutCatalog, typeTesters, typeGarageCard, typeShopBridge, typeGunGallery, typeQuizCatalog, typeCollection, typeAssetCard}

func editableType(t string) bool {
	g, ok := garageTypes[t]
	return ok && !g.ReadOnly
}

func (g gType) field(name string) *gField {
	for i := range g.Fields {
		if g.Fields[i].Name == name {
			return &g.Fields[i]
		}
	}
	return nil
}
