package main

import (
	"context"
	"regexp"
	"strconv"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
	"github.com/heroiclabs/nakama/v3/internal/settingsrow"
)

type partSection struct {
	Key   string         `json:"key"`
	Label itemkinds.Text `json:"label"`
	Slots []string       `json:"slots"`
}

type garageBars struct {
	Speed   float64 `json:"speed"`
	Nitro   float64 `json:"nitro"`
	Offroad float64 `json:"offroad"`
}

type heliBars struct {
	Speed    float64 `json:"speed"`
	Maneuver float64 `json:"maneuver"`
	Health   float64 `json:"health"`
}

type HeliSettings struct {
	Template     string            `json:"template"`
	Folders      map[string]string `json:"folders"`
	PartSections []partSection     `json:"partSections"`
	Bars         heliBars          `json:"bars"`
}

type gunBars struct {
	Power    float64 `json:"power"`
	Rate     float64 `json:"rate"`
	Magazine float64 `json:"magazine"`
	Range    float64 `json:"range"`
	Reload   float64 `json:"reload"`
}

type WeaponSettings struct {
	Template string            `json:"template"`
	Folders  map[string]string `json:"folders"`
	Bars     gunBars           `json:"bars"`
}

func defaultWeaponSettings() WeaponSettings {
	return WeaponSettings{Template: "gun-handgun-mp5", Bars: gunBars{Power: 10, Rate: 15, Magazine: 100, Range: 200, Reload: 4},
		Folders: map[string]string{
			"card":     "Assets/Modules/GameData/Guns/Data|{weapon}",
			"settings": "Assets/Modules/GameData/Guns/Data/Configs|{weapon}",
		}}
}

type GarageSettings struct {
	DefaultOwner      string            `json:"defaultOwner"`
	Owners            map[string]string `json:"owners"`
	ConflictMode      string            `json:"conflictMode"`
	NewCarHidden      bool              `json:"newCarHidden"`
	ShowNeedsModel    bool              `json:"showNeedsModel"`
	DeleteCarParts    bool              `json:"deleteCarParts"`
	UnityDeletes      bool              `json:"unityDeletes"`
	HistoryKeepDays   int               `json:"historyKeepDays"`
	TemplateCar       string            `json:"templateCar"`
	LevelPattern      string            `json:"levelPattern"`
	SlotGroups        []string          `json:"slotGroups"`
	PartSections      []partSection     `json:"partSections"`
	Bars              garageBars        `json:"bars"`
	Folders           map[string]string `json:"folders"`
	PullLimit         int               `json:"pullLimit"`
	PushLimit         int               `json:"pushLimit"`
	CopyKeepsPrice    bool              `json:"copyKeepsPrice"`
	CopyRemapsPrereqs bool              `json:"copyRemapsPrereqs"`
	Helicopter        HeliSettings      `json:"helicopter"`
	Weapon            WeaponSettings    `json:"weapon"`
}

func defaultGarageFolders() map[string]string {
	return map[string]string{
		"card":        "Assets/Common/Config/Vehicle Card|VehicleCard_{car}",
		"settings":    "Assets/Common/Config/Vehicle Setting/Player|VehicleSetting_Player-{car}",
		"performance": "Assets/Common/Config/Vehicle Performance/Player|Vehicle Performance_Player-{car}",
		"consumption": "Assets/Common/Config/Vehicle Consumption|VehicleConsumption_{car}",
		"service":     "Assets/Common/Config/Vehicle Service Card|VehicleServiceCard_{car}",
		"collection":  "Assets/Common/Config/AssetCollection/Vehicle_{car}|AssetCollection_{car}_{slot}",
		"part":        "Assets/Common/Config/Asset/Vehicle_{car}/{slot}|{car}_{slot}-{n}",
		"drafts":      "Assets/Common/Config/Asset",
	}
}

func defaultHeliFolders() map[string]string {
	return map[string]string{
		"card":        "Assets/Common/Config/Helicopter/Cards|HelicopterCard_{heli}",
		"settings":    "Assets/Common/Config/Helicopter/Settings|HelicopterSettings_{heli}",
		"performance": "Assets/Common/Config/Helicopter|HelicopterPerformance_{heli}",
		"collection":  "Assets/Common/Config/AssetCollection/Helicopter_{heli}|AssetCollection_{heli}_{slot}",
		"part":        "Assets/Common/Config/Asset/Helicopter_{heli}/{slot}|{heli}_{slot}_{n}",
		"drafts":      "Assets/Common/Config/Asset",
	}
}

func defaultHeliSettings() HeliSettings {
	return HeliSettings{Template: "AS-350", Folders: defaultHeliFolders(), Bars: heliBars{Speed: 300, Maneuver: 3, Health: 1000},
		PartSections: []partSection{
			{Key: "speed", Label: txt("سرعت", "Speed"), Slots: []string{"HelicopterSpeed"}},
			{Key: "maneuver", Label: txt("مانور", "Maneuver"), Slots: []string{"HelicopterManeuver"}},
			{Key: "body", Label: txt("قدرت بدنه", "Body power"), Slots: []string{"HelicopterBody"}},
			{Key: "antibullet", Label: txt("ضد گلوله", "Anti bullet"), Slots: []string{"AntiBullet"}},
			{Key: "color", Label: txt("رنگ بدنه", "Body colour"), Slots: []string{"ColorBody"}},
		}}
}

func defaultGarageSettings() GarageSettings {
	return GarageSettings{
		DefaultOwner: "both", Owners: map[string]string{}, ConflictMode: "ask", NewCarHidden: true, ShowNeedsModel: true, DeleteCarParts: true, UnityDeletes: true,
		HistoryKeepDays: 365, TemplateCar: "ToyotaHilux", LevelPattern: `(?i)lvl\s*:?\s*(\d+)`, SlotGroups: []string{"Upgrade", "Customization", "KitCustomization"},
		PartSections: []partSection{
			{Key: "ring", Label: txt("رینگ", "Rings"), Slots: []string{"Ring"}},
			{Key: "engine", Label: txt("موتور", "Engine"), Slots: []string{"Engine"}},
			{Key: "turbo", Label: txt("توربو", "Turbo"), Slots: []string{"TurboCharge"}},
			{Key: "nitro", Label: txt("نیترو", "Nitro"), Slots: []string{"Nitro"}},
		},
		Bars: garageBars{Speed: 300, Nitro: 300, Offroad: 100}, Folders: defaultGarageFolders(), PullLimit: 500, PushLimit: 500, CopyKeepsPrice: true, CopyRemapsPrereqs: true,
		Helicopter: defaultHeliSettings(), Weapon: defaultWeaponSettings(),
	}
}

var garageSettingsStore = settingsrow.New("pp_garage_settings", defaultGarageSettings)

func (g GarageSettings) validate() (string, string) {
	okOwner := func(v string) bool { return v == "console" || v == "unity" || v == "both" }
	if !okOwner(g.DefaultOwner) {
		return "defaultOwner", "GARAGE_SETTING_INVALID"
	}
	for k, v := range g.Owners {
		if !okOwner(v) || !strings.Contains(k, ".") || len(k) > 300 {
			return "owners." + k, "GARAGE_SETTING_INVALID"
		}
	}
	if g.ConflictMode != "ask" && g.ConflictMode != "console" && g.ConflictMode != "unity" {
		return "conflictMode", "GARAGE_SETTING_INVALID"
	}
	if g.HistoryKeepDays < 0 || g.HistoryKeepDays > 3650 {
		return "historyKeepDays", "GARAGE_SETTING_INVALID"
	}
	if _, err := regexp.Compile(g.LevelPattern); err != nil || !strings.Contains(g.LevelPattern, "(") {
		return "levelPattern", "GARAGE_SETTING_INVALID"
	}
	if g.Bars.Speed <= 0 || g.Bars.Nitro <= 0 || g.Bars.Offroad <= 0 {
		return "bars", "GARAGE_SETTING_INVALID"
	}
	if g.PullLimit < 1 || g.PullLimit > 5000 || g.PushLimit < 1 || g.PushLimit > 5000 {
		return "pullLimit", "GARAGE_SETTING_INVALID"
	}
	for i, s := range g.PartSections {
		if strings.TrimSpace(s.Key) == "" || len(s.Slots) == 0 {
			return "partSections." + strconv.Itoa(i), "GARAGE_SETTING_INVALID"
		}
	}
	for _, k := range []string{"card", "settings", "performance", "consumption", "service", "collection", "part"} {
		v := g.Folders[k]
		if !strings.Contains(v, "|") || !strings.Contains(v, "{car}") {
			return "folders." + k, "GARAGE_SETTING_INVALID"
		}
	}
	h := g.Helicopter
	if h.Bars.Speed <= 0 || h.Bars.Maneuver <= 0 || h.Bars.Health <= 0 {
		return "helicopter.bars", "GARAGE_SETTING_INVALID"
	}
	for i, s := range h.PartSections {
		if strings.TrimSpace(s.Key) == "" || len(s.Slots) == 0 {
			return "helicopter.partSections." + strconv.Itoa(i), "GARAGE_SETTING_INVALID"
		}
	}
	wb := g.Weapon.Bars
	if wb.Power <= 0 || wb.Rate <= 0 || wb.Magazine <= 0 || wb.Range <= 0 || wb.Reload <= 0 {
		return "weapon.bars", "GARAGE_SETTING_INVALID"
	}
	for _, k := range []string{"card", "settings"} {
		v := g.Weapon.Folders[k]
		if !strings.Contains(v, "|") || !strings.Contains(v, "{weapon}") {
			return "weapon.folders." + k, "GARAGE_SETTING_INVALID"
		}
	}
	for _, k := range []string{"card", "settings", "performance", "collection", "part"} {
		v := h.Folders[k]
		if !strings.Contains(v, "|") || !strings.Contains(v, "{heli}") {
			return "helicopter.folders." + k, "GARAGE_SETTING_INVALID"
		}
	}
	return "", ""
}

func (g *GarageSettings) fill() {
	if g.Owners == nil {
		g.Owners = map[string]string{}
	}
	if g.Folders == nil {
		g.Folders = defaultGarageFolders()
	}
	for k, v := range defaultGarageFolders() {
		if _, ok := g.Folders[k]; !ok {
			g.Folders[k] = v
		}
	}
	d := defaultHeliSettings()
	h := &g.Helicopter
	if h.Folders == nil {
		h.Folders = map[string]string{}
	}
	for k, v := range d.Folders {
		if _, ok := h.Folders[k]; !ok {
			h.Folders[k] = v
		}
	}
	if h.PartSections == nil {
		h.PartSections = d.PartSections
	}
	if h.Bars.Speed <= 0 {
		h.Bars.Speed = d.Bars.Speed
	}
	if h.Bars.Maneuver <= 0 {
		h.Bars.Maneuver = d.Bars.Maneuver
	}
	if h.Bars.Health <= 0 {
		h.Bars.Health = d.Bars.Health
	}
	if strings.TrimSpace(h.Template) == "" {
		h.Template = d.Template
	}
	dw := defaultWeaponSettings()
	w := &g.Weapon
	if w.Folders == nil {
		w.Folders = map[string]string{}
	}
	for k, v := range dw.Folders {
		if _, ok := w.Folders[k]; !ok {
			w.Folders[k] = v
		}
	}
	if w.Bars.Power <= 0 {
		w.Bars.Power = dw.Bars.Power
	}
	if w.Bars.Rate <= 0 {
		w.Bars.Rate = dw.Bars.Rate
	}
	if w.Bars.Magazine <= 0 {
		w.Bars.Magazine = dw.Bars.Magazine
	}
	if w.Bars.Range <= 0 {
		w.Bars.Range = dw.Bars.Range
	}
	if w.Bars.Reload <= 0 {
		w.Bars.Reload = dw.Bars.Reload
	}
	if strings.TrimSpace(w.Template) == "" {
		w.Template = dw.Template
	}
}

func (g GarageSettings) bars(f *garageFamily) any {
	switch f.Key {
	case helicopterFamily.Key:
		return g.Helicopter.Bars
	case weaponFamily.Key:
		return g.Weapon.Bars
	}
	return g.Bars
}

func (g GarageSettings) template(f *garageFamily) string {
	switch f.Key {
	case helicopterFamily.Key:
		return g.Helicopter.Template
	case weaponFamily.Key:
		return g.Weapon.Template
	}
	return g.TemplateCar
}

func (g GarageSettings) sections(f *garageFamily) []partSection {
	switch f.Key {
	case helicopterFamily.Key:
		return g.Helicopter.PartSections
	case weaponFamily.Key:
		return nil
	}
	return g.PartSections
}

func (g GarageSettings) placeFor(f *garageFamily, kind string, vars map[string]string) (string, string) {
	if f.Key != helicopterFamily.Key && f.Key != weaponFamily.Key {
		return g.place(kind, vars)
	}
	tpl, alias := g.Helicopter.Folders[kind], "heli"
	if f.Key == weaponFamily.Key {
		tpl, alias = g.Weapon.Folders[kind], "weapon"
	}
	for k, v := range vars {
		if k == "car" {
			k = alias
		}
		tpl = strings.ReplaceAll(tpl, "{"+k+"}", v)
	}
	folder, name, _ := strings.Cut(tpl, "|")
	return folder, name
}

func (s *service) garageSettings(ctx context.Context) GarageSettings {
	cfg, err := garageSettingsStore.Load(ctx, s.db)
	if err != nil && s.logger != nil {
		s.logger.Warn("PP garage settings not read, using defaults: %v", err)
	}
	cfg.fill()
	return cfg
}

func (g GarageSettings) ownerOf(short, path string) string {
	if v, ok := g.Owners[short+"."+path]; ok {
		return v
	}
	if i := strings.Index(path, "."); i > 0 {
		if v, ok := g.Owners[short+"."+path[:i]]; ok {
			return v
		}
	}
	return g.DefaultOwner
}

func (g GarageSettings) place(kind string, vars map[string]string) (string, string) {
	tpl := g.Folders[kind]
	for k, v := range vars {
		tpl = strings.ReplaceAll(tpl, "{"+k+"}", v)
	}
	folder, name, _ := strings.Cut(tpl, "|")
	return folder, name
}
