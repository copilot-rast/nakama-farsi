package main

import (
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const typePOI = "POIs.POICard"

var poiFamily = garageFamily{Key: "poi", Short: "POICard", Label: txt("مکان ویژه", "Point of interest"), Types: []string{typePOI}}

var poiTypes = []string{"PoliceStation", "GasStation", "Repair", "Service", "CarWash", "ParkingHome", "HeliPad", "PostElectric", "PostGas", "PostTelecommunications",
	"EnemyCamp", "EnemyHeadquarter", "VillageNormal", "VillageRuined", "Factory", "Workshop", "Plant", "Tunnel", "Outlook", "Treasure", "MemorialStatue", "Airport", "Harbor", "Garage"}
var poiHidden = []string{"AlwaysVisible", "HiddenUntilDiscovered", "VisibleButLocked"}
var poiProgression = []string{"Independent", "Sequential"}
var poiStart = []string{"Menu", "Trigger"}

func poiCardType() gType {
	return gType{Type: typePOI, Short: "POICard", Label: txt("کارت مکان ویژه", "POI card"),
		Sections: []gSection{{"identity", txt("شناسه و نوع", "Identity and type")}, {"map", txt("نقشه", "Map")}, {"discovery", txt("کشف شدن", "Discovery")},
			{"chapter", txt("فصل و مرحله‌ها", "Chapter and levels")}, {"treasures", txt("گنج‌ها", "Treasures")}, {"scene", txt("نقطه‌های صحنه", "Scene points")}, {"helipad", txt("فرودگاه هلی‌کوپتر", "Helipad")}},
		Fields: []gField{
			fld("asset", "ref", "کارت شناسه و متن", "Identity card", fsec("identity"), fref(typeAssetCard), funity("AssetCard"), fhint("شناسه، نام، توضیح و آیکون از این کارت می‌آید", "Id, title, description and icon come from this card")),
			fld("type", "enum", "نوع مکان", "POI type", fsec("identity"), fopts(poiTypes...), funity("POIType"), fdef("PoliceStation")),
			fld("showOnMap", "bool", "روی نقشه دیده شود", "Show on the map", fsec("map"), fdef(true)),
			fld("canPathFind", "bool", "مسیریابی تا آن", "Route finding to it", fsec("map"), fdef(false)),
			fld("hiddenDistance", "float", "فاصلهٔ دیده‌شدن آیکون (متر)", "Icon visible within (m)", fsec("map"), fmin(0), fdef(0.0), fhint("صفر یعنی همیشه دیده می‌شود", "0 means always visible")),
			fld("hiddenBehavior", "enum", "پنهان بودن", "Hidden behaviour", fsec("discovery"), fopts(poiHidden...), funity("POIHiddenBehavior"), fdef("AlwaysVisible")),
			fld("discoveryKey", "string", "کلید کشف", "Discovery key", fsec("discovery"), fhint("وقتی پنهان است لازم است", "Needed when it is hidden")),
			fld("revealOnPlayerEntry", "bool", "با ورود بازیکن کشف شود", "Discovered when the player enters", fsec("discovery"), fdef(true)),
			fld("uiInfoDistance", "float", "فاصلهٔ نمایش اطلاعات (متر)", "Info distance (m)", fsec("discovery"), fmin(0), fdef(0.0), fhint("صفر یعنی خاموش", "0 turns it off")),
			fld("chapter", "ref", "فصل این مکان", "Chapter here", fsec("chapter"), fref(typeChapter), funity("ChapterCard")),
			fld("progressionMode", "enum", "ترتیب مرحله‌ها", "Level order", fsec("chapter"), fopts(poiProgression...), funity("POIProgressionMode"), fdef("Independent")),
			fld("missionStartMode", "enum", "شروع مأموریت", "Mission start", fsec("chapter"), fopts(poiStart...), funity("MissionStartMode"), fdef("Menu")),
			fld("levelTriggerRadius", "float", "شعاع شروع مرحله (متر)", "Level trigger radius (m)", fsec("chapter"), fmin(0.1), fdef(10.0)),
			fld("treasureEntries", "list", "گنج‌ها", "Treasures", fsec("treasures"), funity("POITreasureEntry[]"), fof(fld("", "struct", "گنج", "Treasure", funity("POITreasureEntry"), ffields(
				fld("asset", "ref", "کارت گنج", "Treasure card", fref(typeAssetCard), funity("AssetCard")),
				fld("locationPoint", "struct", "نقطه در صحنه", "Scene point", funity("SceneIdReference"), ffields(fld("id", "string", "شناسه در صحنه", "Scene id"))),
			)))),
			fld("treasureRequiresDiscovery", "bool", "گنج بعد از کشف مکان", "Treasures after discovery", fsec("treasures"), fdef(false)),
			sceneRef("poiSceneReference", "خود مکان", "The POI", "scene"),
			sceneRef("poiTriggerSceneReference", "محدودهٔ ورود", "Entry trigger", "scene"),
			sceneRef("playerSpawnPositionSceneReference", "جای ماشین بازیکن", "Player car spot", "scene"),
			sceneRef("helipadTriggerSceneReference", "محل فرود", "Landing zone", "helipad"),
			fld("helipadCarSpawnDelay", "float", "مکث تا آمدن ماشین (ثانیه)", "Car spawn delay (s)", fsec("helipad"), fmin(0), fdef(3.0)),
		}}
}

func (x *gIndex) linkPOI() {
	for _, p := range x.byType[typePOI] {
		x.addOwner(p.AssetID, p.AssetID)
		if a := x.ref(p.Data["asset"]); a != nil {
			x.addOwner(a.AssetID, p.AssetID)
		}
		for _, t := range listOf(p.Data["treasureEntries"]) {
			if a := x.ref(mapOf(t)["asset"]); a != nil {
				x.addOwner(a.AssetID, p.AssetID)
			}
		}
	}
}

func sceneID(v any) string { return strings.TrimSpace(strOf(mapOf(v)["id"])) }

func poiProblems(x *gIndex, p *gEntry) []string {
	out := []string{}
	a := x.ref(p.Data["asset"])
	switch {
	case a == nil:
		out = append(out, "asset")
	case strings.TrimSpace(strOf(a.Data["id"])) == "":
		out = append(out, "assetId")
	}
	if h := strOf(p.Data["hiddenBehavior"]); h != "" && h != "AlwaysVisible" && strings.TrimSpace(strOf(p.Data["discoveryKey"])) == "" {
		out = append(out, "discoveryKey")
	}
	if strOf(p.Data["type"]) == "HeliPad" {
		if sceneID(p.Data["helipadTriggerSceneReference"]) == "" {
			out = append(out, "helipad")
		}
		if sceneID(p.Data["playerSpawnPositionSceneReference"]) == "" && sceneID(p.Data["playerTriggerPosition"]) == "" {
			out = append(out, "spawn")
		}
	}
	for _, t := range listOf(p.Data["treasureEntries"]) {
		m := mapOf(t)
		if m == nil || x.ref(m["asset"]) == nil || sceneID(m["locationPoint"]) == "" {
			out = append(out, "treasure")
			break
		}
	}
	return out
}

type poiItem struct {
	AssetID   string   `json:"assetId"`
	ID        string   `json:"id"`
	Key       string   `json:"key"`
	Name      string   `json:"name"`
	File      string   `json:"file"`
	Folder    string   `json:"folder"`
	Type      string   `json:"type"`
	Chapter   string   `json:"chapter"`
	Levels    int      `json:"levels"`
	Treasures int      `json:"treasures"`
	OnMap     bool     `json:"onMap"`
	Hidden    string   `json:"hidden"`
	Price     float64  `json:"price"`
	Problems  []string `json:"problems"`
	storyState
}

func (s *service) gPOIs(w http.ResponseWriter, r *http.Request) {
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
	items := []poiItem{}
	types := map[string]int{}
	stats := map[string]int{"pois": 0, "chapters": 0, "treasures": 0, "problems": 0, "pending": 0, "conflicts": 0}
	for _, p := range idx.byType[typePOI] {
		ids := idx.carAssets(p.AssetID)
		it := poiItem{AssetID: p.AssetID, Name: p.Name, File: p.Name, Folder: p.Folder, Type: strOf(p.Data["type"]), Hidden: strOf(p.Data["hiddenBehavior"]),
			OnMap: p.Data["showOnMap"] == true, Treasures: len(listOf(p.Data["treasureEntries"])), Problems: poiProblems(idx, p), storyState: stateOf(ids)}
		if a := idx.ref(p.Data["asset"]); a != nil {
			it.ID, it.Key = strOf(a.Data["id"]), strOf(a.Data["key"])
			it.Name = firstOf(strings.TrimSpace(strOf(a.Data["title"])), p.Name)
			for _, pr := range listOf(a.Data["prices"]) {
				if n, ok := numberOf(mapOf(pr)["amount"]); ok {
					it.Price += n
				}
			}
		}
		if c := idx.ref(p.Data["chapter"]); c != nil {
			it.Chapter = c.AssetID
			it.Levels = len(listOf(c.Data["levels"]))
			stats["chapters"]++
		}
		types[it.Type]++
		stats["pois"]++
		stats["treasures"] += it.Treasures
		if len(it.Problems) > 0 {
			stats["problems"]++
		}
		stats["pending"] += it.Pending
		stats["conflicts"] += it.Conflicts
		items = append(items, it)
	}
	sort.SliceStable(items, func(i, j int) bool {
		if items[i].Type != items[j].Type {
			return indexOf(poiTypes, items[i].Type) < indexOf(poiTypes, items[j].Type)
		}
		return items[i].File < items[j].File
	})
	chapters := []map[string]any{}
	for _, c := range idx.byType[typeChapter] {
		chapters = append(chapters, map[string]any{"assetId": c.AssetID, "name": strings.TrimSpace(strOf(c.Data["displayName"])), "id": strOf(c.Data["id"])})
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"pois": items, "types": types, "allTypes": poiTypes, "chapters": chapters, "stats": stats})
}

func indexOf(list []string, v string) int {
	for i, x := range list {
		if x == v {
			return i
		}
	}
	return len(list)
}

func (s *service) gPOI(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	p := idx.get(pluginkit.PathVar(r, "id"))
	if p == nil || p.Type != typePOI {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	asset := idx.ref(p.Data["asset"])
	ids := []string{p.AssetID}
	if asset != nil {
		ids = append(ids, asset.AssetID)
	}
	treasures := []map[string]any{}
	for i, t := range listOf(p.Data["treasureEntries"]) {
		m := mapOf(t)
		row := map[string]any{"index": i, "point": sceneID(m["locationPoint"]), "assetId": "", "title": "", "key": "", "file": ""}
		if a := idx.ref(m["asset"]); a != nil {
			row["assetId"], row["title"], row["key"], row["file"] = a.AssetID, strOf(a.Data["title"]), strOf(a.Data["key"]), a.Name
		}
		treasures = append(treasures, row)
	}
	var chapter any
	if c := idx.ref(p.Data["chapter"]); c != nil {
		levels := []map[string]any{}
		for _, v := range listOf(c.Data["levels"]) {
			if l := idx.ref(v); l != nil {
				levels = append(levels, map[string]any{"assetId": l.AssetID, "id": strOf(l.Data["id"]), "name": strings.TrimSpace(strOf(l.Data["displayName"])), "spawn": sceneID(l.Data["initialSpawnPoint"])})
			}
		}
		chapter = map[string]any{"assetId": c.AssetID, "id": strOf(c.Data["id"]), "name": strings.TrimSpace(strOf(c.Data["displayName"])), "levels": levels}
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
	if asset != nil {
		av = s.viewOf(asset, syncs[asset.AssetID], conf, cfg)
	}
	shared := 0
	if asset != nil {
		shared = len(idx.carsOf[asset.AssetID])
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": poiFamily.Key, "card": s.viewOf(p, syncs[p.AssetID], conf, cfg), "asset": av, "assetShared": shared,
		"treasures": treasures, "chapter": chapter, "problems": poiProblems(idx, p), "conflicts": conf})
}
