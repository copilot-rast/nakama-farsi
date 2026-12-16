package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

func (s *service) registerGarageConsole(initializer runtime.Initializer) error {
	p := consolePrefix + "/garage"
	routes := []struct {
		path, method string
		h            http.HandlerFunc
	}{
		{p + "/overview", http.MethodGet, s.gOverview},
		{p + "/schema", http.MethodGet, s.gSchema},
		{p + "/refs", http.MethodGet, s.gRefs},
		{p + "/cars", http.MethodPost, s.gCarCreate},
		{p + "/cars/{id}", http.MethodGet, s.gCarGet},
		{p + "/cars/{id}", http.MethodDelete, s.gCarDelete},
		{p + "/helicopters", http.MethodPost, s.gHeliCreate},
		{p + "/helicopters/{id}", http.MethodGet, s.gCarGet},
		{p + "/helicopters/{id}", http.MethodDelete, s.gCarDelete},
		{p + "/weapons", http.MethodPost, s.gWeaponCreate},
		{p + "/weapons/{id}", http.MethodGet, s.gCarGet},
		{p + "/weapons/{id}", http.MethodDelete, s.gCarDelete},
		{p + "/story", http.MethodGet, s.gStory},
		{p + "/poi", http.MethodGet, s.gPOIs},
		{p + "/poi/{id}", http.MethodGet, s.gPOI},
		{p + "/dialogue", http.MethodGet, s.gDialogues},
		{p + "/dialogue/{id}", http.MethodGet, s.gDialogue},
		{p + "/environment", http.MethodGet, s.gEnvironment},
		{p + "/environment/{id}", http.MethodGet, s.gEnvironmentItem},
		{p + "/weather-table", http.MethodGet, s.gWeatherTable},
		{p + "/ai", http.MethodGet, s.gAI},
		{p + "/ai/{id}", http.MethodGet, s.gAIItem},
		{p + "/free-ride", http.MethodGet, s.gFreeRide},
		{p + "/shooting", http.MethodGet, s.gShooting},
		{p + "/effects", http.MethodGet, s.gEffects},
		{p + "/effects/{id}", http.MethodGet, s.gEffectItem},
		{p + "/ui", http.MethodGet, s.gUI},
		{p + "/ui/{id}", http.MethodGet, s.gUIItem},
		{p + "/core", http.MethodGet, s.gCore},
		{p + "/core/{id}", http.MethodGet, s.gCoreItem},
		{p + "/shooting/{id}", http.MethodGet, s.gShootingItem},
		{p + "/story/{id}", http.MethodGet, s.gStoryItem},
		{p + "/entries/{id}", http.MethodGet, s.gEntryGet},
		{p + "/entries/{id}", http.MethodPut, s.gEntryPut},
		{p + "/entries/{id}", http.MethodDelete, s.gEntryDelete},
		{p + "/entries/{id}/versions", http.MethodGet, s.gEntryVersions},
		{p + "/entries/{id}/restore", http.MethodPost, s.gEntryRestore},
		{p + "/parts", http.MethodGet, s.gParts},
		{p + "/parts", http.MethodPost, s.gPartCreate},
		{p + "/parts/{id}/copy", http.MethodPost, s.gPartCopy},
		{p + "/parts/bulk", http.MethodPost, s.gPartsBulk},
		{p + "/slots", http.MethodPost, s.gSlotCreate},
		{p + "/sync", http.MethodGet, s.gSync},
		{p + "/conflicts/{id}/resolve", http.MethodPost, s.gConflictResolve},
		{p + "/history", http.MethodGet, s.gHistory},
		{p + "/history/{id}/restore", http.MethodPost, s.gHistoryRestore},
		{p + "/owners", http.MethodPut, s.gOwnerSet},
		{p + "/settings", http.MethodGet, s.gSettingsGet},
		{p + "/settings", http.MethodPut, s.gSettingsPut},
	}
	for _, r := range routes {
		if err := initializer.RegisterConsoleHttp(r.path, r.h, r.method); err != nil {
			return err
		}
	}
	return nil
}

func consoleActor(r *http.Request) string {
	u := pluginkit.ConsoleUser(r)
	if u == "" {
		u = "admin"
	}
	return "console:" + u
}

func (s *service) gPrep(r *http.Request) (*gIndex, GarageSettings, error) {
	ctx := r.Context()
	if err := s.garageReconcileIfIdle(ctx); err != nil {
		return nil, GarageSettings{}, err
	}
	idx, err := s.garageIndex(ctx, s.db)
	return idx, s.garageSettings(ctx), err
}

func (cfg GarageSettings) levelRe() *regexp.Regexp {
	re, err := regexp.Compile(cfg.LevelPattern)
	if err != nil {
		return nil
	}
	return re
}

type carSummary struct {
	AssetID     string      `json:"assetId"`
	ID          string      `json:"id"`
	EnglishName string      `json:"englishName"`
	PersianName string      `json:"persianName"`
	Class       string      `json:"class"`
	Coin        int64       `json:"coin"`
	UnlockGem   int64       `json:"unlockGem"`
	UnlockLevel int64       `json:"unlockLevel"`
	Hidden      bool        `json:"hidden"`
	Speed       float64     `json:"speed"`
	Nitro       float64     `json:"nitro"`
	Offroad     float64     `json:"offroad"`
	Slots       int         `json:"slots"`
	SlotParts   int         `json:"slotParts"`
	FolderParts int         `json:"folderParts"`
	Logo        string      `json:"logo"`
	State       string      `json:"state"`
	Pending     int         `json:"pending"`
	Conflicts   int         `json:"conflicts"`
	Waiting     bool        `json:"waitingUnity"`
	Origin      string      `json:"origin"`
	Version     int         `json:"version"`
	Family      string      `json:"family"`
	Maneuver    float64     `json:"maneuver,omitempty"`
	Health      float64     `json:"health,omitempty"`
	HasModel    bool        `json:"hasModel"`
	Weapon      *gunSummary `json:"weapon,omitempty"`
	Assets      []string    `json:"-"`
}

func numData(d map[string]any, k string) float64 {
	n, _ := numberOf(d[k])
	return n
}

func boolData(d map[string]any, k string) bool {
	v := d[k]
	if b, ok := v.(bool); ok {
		return b
	}
	n, _ := numberOf(v)
	return n != 0
}

func (s *service) carSummaries(ctx context.Context, idx *gIndex, cfg GarageSettings, fam *garageFamily) ([]carSummary, map[string]*syncRow, []conflictRow, error) {
	syncs, err := loadAllSync(ctx, s.db)
	if err != nil {
		return nil, nil, nil, err
	}
	conflicts, err := loadConflicts(ctx, s.db, `status='open'`)
	if err != nil {
		return nil, nil, nil, err
	}
	holds := holdMap(conflicts)
	confBy := map[string]int{}
	for _, c := range conflicts {
		for _, car := range idx.carsOf[c.AssetID] {
			confBy[car]++
		}
		if c.CarID != "" && len(idx.carsOf[c.AssetID]) == 0 {
			confBy[c.CarID]++
		}
	}
	owners, counts := idx.vehicleFolders(fam)
	folderParts := map[string]int{}
	for name, n := range counts {
		for car := range owners[name] {
			folderParts[car] += n
		}
	}
	out := []carSummary{}
	for _, car := range idx.cardsOf(fam) {
		d := car.Data
		c := carSummary{AssetID: car.AssetID, ID: strOf(d[fam.IDField]), EnglishName: strOf(d[fam.EnName]), PersianName: strings.TrimSpace(strOf(d[fam.FaName])), Version: car.Version, Origin: "unity", Family: fam.Key}
		c.Coin, c.UnlockGem, c.UnlockLevel = int64(numData(d, fam.coinField())), int64(numData(d, fam.gemField())), int64(numData(d, fam.levelField()))
		if c.UnlockLevel < 1 {
			c.UnlockLevel = 1
		}
		if fam.Hidden != "" {
			c.Hidden = boolData(d, fam.Hidden)
		}
		for _, k := range []string{"Logo", "logo"} {
			if lg := mapOf(d[k]); lg != nil {
				c.Logo = strOf(lg["path"])
			}
		}
		if st := idx.ref(d[fam.Settings]); st != nil {
			c.HasModel = st.Data[fam.Model] != nil
			if fam == &carFamily {
				c.Class = enumName(st.Data[backingName("CarClassType")], carClasses)
				if pf := idx.ref(st.Data[backingName("PerformanceConfig")]); pf != nil {
					c.Speed, c.Nitro, c.Offroad = numData(pf.Data, "maxSpeedKmh"), numData(pf.Data, "nitroMaxSpeed"), numData(pf.Data, "offroadPerformance")
				}
			} else if fam == &weaponFamily {
				c.Weapon = gunSummaryOf(st.Data)
				c.Class = c.Weapon.Class
			} else if pf := idx.ref(st.Data["performance"]); pf != nil {
				c.Speed, c.Maneuver, c.Health = numData(pf.Data, "forwardSpeedKmh"), numData(pf.Data, "maneuverScale"), numData(pf.Data, "maxHealth")
			}
		}
		for _, sl := range idx.carSlots(car, cfg.SlotGroups) {
			c.Slots++
			c.SlotParts += len(sl.Items)
		}
		c.FolderParts = folderParts[car.AssetID]
		c.Assets = idx.carAssets(car.AssetID)
		for _, a := range c.Assets {
			e := idx.get(a)
			if e == nil || !editableType(e.Type) {
				continue
			}
			sr := syncs[a]
			if sr == nil && strings.HasPrefix(e.UpdatedBy, "editor:") {
				continue
			}
			if len(pendingFields(e, sr, holds[a])) > 0 {
				c.Pending++
			}
		}
		if sr := syncs[car.AssetID]; sr != nil {
			c.Waiting, c.Origin = sr.Waiting, sr.Origin
		}
		c.Conflicts = confBy[car.AssetID]
		switch {
		case c.Conflicts > 0:
			c.State = "conflict"
		case c.Waiting:
			c.State = "waiting"
		case c.Pending > 0:
			c.State = "pending"
		default:
			c.State = "synced"
		}
		out = append(out, c)
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].UnlockLevel != out[j].UnlockLevel {
			return out[i].UnlockLevel < out[j].UnlockLevel
		}
		return out[i].ID < out[j].ID
	})
	return out, syncs, conflicts, nil
}

func (s *service) gOverview(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	fam := familyByKey(r.URL.Query().Get("family"))
	if fam == nil || fam.Card == "" {
		s.fail(w, garageBad("GARAGE_FIELD_INVALID", "family", "", nil))
		return
	}
	cars, _, conflicts, err := s.carSummaries(r.Context(), idx, cfg, fam)
	if err != nil {
		s.fail(w, err)
		return
	}
	famConf := []conflictRow{}
	for _, c := range conflicts {
		if idx.inFamily(c.AssetID, fam) || (c.CarID != "" && idx.famOf(c.CarID) == fam) {
			famConf = append(famConf, c)
		}
	}
	conflicts = famConf
	known := map[string]bool{}
	for _, c := range cars {
		known[fam.Folder+c.ID] = true
	}
	owned, _ := idx.vehicleFolders(fam)
	for name := range owned {
		known[name] = true
	}
	type draft struct {
		Folder  string   `json:"folder"`
		Name    string   `json:"name"`
		Cards   int      `json:"cards"`
		Subdirs []string `json:"subfolders"`
	}
	drafts := map[string]*draft{}
	root, _ := cfg.placeFor(fam, "drafts", nil)
	for _, p := range idx.byType[typeAssetCard] {
		if !strings.HasPrefix(p.Folder, root+"/"+fam.Folder) {
			continue
		}
		rest := strings.TrimPrefix(p.Folder, root+"/")
		name, sub, _ := strings.Cut(rest, "/")
		if known[name] {
			continue
		}
		d := drafts[name]
		if d == nil {
			d = &draft{Folder: root + "/" + name, Name: name, Subdirs: []string{}}
			drafts[name] = d
		}
		d.Cards++
		if sub != "" {
			top, _, _ := strings.Cut(sub, "/")
			found := false
			for _, x := range d.Subdirs {
				if x == top {
					found = true
				}
			}
			if !found {
				d.Subdirs = append(d.Subdirs, top)
			}
		}
	}
	dl := []*draft{}
	for _, d := range drafts {
		sort.Strings(d.Subdirs)
		dl = append(dl, d)
	}
	sort.Slice(dl, func(i, j int) bool { return dl[i].Name < dl[j].Name })
	famParts := 0
	for _, p := range idx.byType[typeAssetCard] {
		if idx.inFamily(p.AssetID, fam) || vehicleFolderOf(p.Folder, fam) != "" {
			famParts++
		}
	}
	stats := map[string]int{"cars": len(cars), "parts": famParts, "synced": 0, "pending": 0, "waiting": 0, "conflicts": len(conflicts), "slots": 0}
	for _, c := range cars {
		stats[c.State]++
		if c.Slots > stats["slots"] {
			stats["slots"] = c.Slots
		}
	}
	var last struct {
		At    *time.Time `json:"at"`
		Actor string     `json:"actor"`
		Cards int        `json:"cards"`
	}
	var at sql.NullTime
	famAssets := []string{}
	for _, c := range cars {
		famAssets = append(famAssets, c.Assets...)
	}
	_ = s.db.QueryRowContext(r.Context(), `SELECT max(unity_at) FROM pp_garage_sync WHERE asset_id = ANY($1)`, famAssets).Scan(&at)
	if at.Valid {
		t := at.Time
		last.At = &t
		_ = s.db.QueryRowContext(r.Context(), `SELECT unity_actor, count(*) OVER () FROM pp_garage_sync WHERE asset_id = ANY($2) AND unity_at >= $1 - interval '10 minutes' ORDER BY unity_at DESC LIMIT 1`, at.Time, famAssets).Scan(&last.Actor, &last.Cards)
	}
	bars := cfg.bars(fam)
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": fam.Key, "cars": cars, "drafts": dl, "stats": stats, "lastUnity": last, "bars": bars, "classes": carClasses,
		"next": []map[string]any{}, "gunClasses": gunClasses})
}

func (s *service) gSchema(w http.ResponseWriter, r *http.Request) {
	cfg := s.garageSettings(r.Context())
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"types": garageTypeList(), "owners": cfg.Owners, "defaultOwner": cfg.DefaultOwner, "partSections": cfg.PartSections, "slotGroups": cfg.SlotGroups,
		"helicopterSections": cfg.Helicopter.PartSections})
}

func (s *service) gRefs(w http.ResponseWriter, r *http.Request) {
	idx, _, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	refs := map[string][]map[string]any{}
	for _, t := range []string{typeCategory, typeTag, typeCurrency, typeParameterKey, typeMeta, typeSettings, typePerformance, typeConsumption, typeService, typeDetach, typeCamera, typeHeliSet, typeHeliPerf, typeGunConfig, typeCollection,
		typeVehicleCard, typeHelicopter, typeChapter, typeLevel, typeMission, typeMissionCar, typeMissionHeli, typeAssetCard, typeDialogue, typeWeather, typeTraffic, typeCutscene, typeLiveCut, typeAICar, typeAIRole, typeAIDrive, typeGunVisual, typeGunAudio, typeShootAI, typeShootAuto, typeShootManual, typeAimAI, typeAimAuto, typeAimManual, typeScrapeFx, typeMapPage, typeGarageCard, typeGunCard, typeMapIcon} {
		list := []map[string]any{}
		for _, e := range idx.byType[t] {
			k := strOf(e.Data["key"])
			title := firstOf(strOf(e.Data["title"]), strOf(e.Data["displayName"]), strOf(e.Data["MissionId"]), strOf(e.Data["Persianname"]), strOf(e.Data["persianName"]))
			list = append(list, map[string]any{"assetId": e.AssetID, "name": e.Name, "key": k, "title": strings.TrimSpace(title), "guid": e.SourceGUID})
		}
		refs[garageTypes[t].Short] = list
	}
	objects := map[string][]map[string]any{}
	seen := map[string]bool{}
	for _, t := range garageTypeOrder {
		gt := garageTypes[t]
		for _, e := range idx.byType[t] {
			for _, l := range leavesOf(gt) {
				if l.Field.Type != "object" {
					continue
				}
				v, ok := getPath(e.Data, l.Path)
				m := mapOf(v)
				if !ok || m == nil {
					continue
				}
				key := gt.Short + "." + l.Path
				id := strOf(m["$object"]) + strOf(m["$asset"])
				if id == "" || seen[key+"|"+id] {
					continue
				}
				seen[key+"|"+id] = true
				objects[key] = append(objects[key], map[string]any{"value": m, "path": strOf(m["path"])})
			}
		}
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"refs": refs, "objects": objects})
}

type entryView struct {
	*gEntry
	Short     string            `json:"short"`
	Pending   []string          `json:"pending"`
	Hold      []string          `json:"hold"`
	Unity     any               `json:"unity"`
	UnityAt   any               `json:"unityAt"`
	UnityBy   string            `json:"unityBy"`
	PulledAt  any               `json:"pulledAt"`
	Origin    string            `json:"origin"`
	Waiting   bool              `json:"waitingUnity"`
	Conflicts []conflictRow     `json:"conflicts"`
	Owners    map[string]string `json:"owners"`
}

func (s *service) viewOf(e *gEntry, sr *syncRow, conflicts []conflictRow, cfg GarageSettings) entryView {
	v := entryView{gEntry: e, Short: garageTypes[e.Type].Short, Pending: []string{}, Hold: []string{}, Conflicts: []conflictRow{}, Owners: map[string]string{}, Origin: "unity"}
	hold := map[string]bool{}
	for _, c := range conflicts {
		if c.AssetID == e.AssetID {
			v.Conflicts = append(v.Conflicts, c)
			if c.Status == "open" {
				hold[c.Field] = true
			}
		}
	}
	v.Hold = sortedKeys(hold)
	if !(sr == nil && strings.HasPrefix(e.UpdatedBy, "editor:")) {
		v.Pending = pendingFields(e, sr, hold)
	}
	if sr != nil {
		if sr.HasData {
			v.Unity = sr.UnityData
		}
		if sr.UnityAt != nil {
			v.UnityAt = *sr.UnityAt
		}
		if sr.PulledAt != nil {
			v.PulledAt = *sr.PulledAt
		}
		v.UnityBy, v.Origin, v.Waiting = sr.UnityActor, sr.Origin, sr.Waiting
	} else if strings.HasPrefix(e.UpdatedBy, "editor:") {
		v.Unity, v.UnityBy = e.Data, e.UpdatedBy
	}
	gt := garageTypes[e.Type]
	for _, l := range leavesOf(gt) {
		v.Owners[l.Path] = cfg.ownerOf(gt.Short, l.Path)
	}
	return v
}

func (s *service) gCarGet(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	car := idx.get(pluginkit.PathVar(r, "id"))
	if car == nil || !isVehicleCard(car.Type) {
		s.fail(w, garageMissing("GARAGE_CAR_NOT_FOUND"))
		return
	}
	fam := familyOfCard(car.Type)
	cars, syncs, conflicts, err := s.carSummaries(r.Context(), idx, cfg, fam)
	if err != nil {
		s.fail(w, err)
		return
	}
	var sum carSummary
	for _, c := range cars {
		if c.AssetID == car.AssetID {
			sum = c
		}
	}
	allConf, err := loadConflicts(r.Context(), s.db, `asset_id = ANY($1)`, sum.Assets)
	if err != nil {
		s.fail(w, err)
		return
	}
	_ = conflicts
	view := func(e *gEntry) any {
		if e == nil {
			return nil
		}
		return s.viewOf(e, syncs[e.AssetID], allConf, cfg)
	}
	st := idx.ref(car.Data[fam.Settings])
	subs := map[string]*gEntry{}
	if st != nil {
		for _, sub := range fam.Subs {
			subs[sub.Kind] = idx.ref(st.Data[sub.Field])
		}
	}
	perf, cons, det := subs["performance"], subs["consumption"], subs["detach"]
	re := cfg.levelRe()
	slots := idx.carSlots(car, cfg.SlotGroups)
	for i := range slots {
		slots[i].Parts = []partView{}
		for _, it := range slots[i].Items {
			if p := idx.get(it); p != nil {
				pv := idx.partInfo(p, re, cfg.SlotGroups)
				for _, f := range slots[i].Fitted {
					if f == it {
						pv.Fitted = true
					}
				}
				slots[i].Parts = append(slots[i].Parts, pv)
			}
		}
	}
	bonus := map[string]float64{}
	if a := idx.ref(car.Data[fam.Active]); a != nil {
		for _, iv := range listOf(a.Data["items"]) {
			if p := idx.ref(iv); p != nil {
				for k, v := range idx.partInfo(p, re, cfg.SlotGroups).Params {
					bonus[k] += v
				}
			}
		}
	}
	shared := map[string]int{}
	for _, a := range sum.Assets {
		shared[a] = len(idx.carsOf[a])
	}
	var svc *gEntry
	if fam.Service != "" {
		svc = idx.ref(car.Data[fam.Service])
	}
	bars := cfg.bars(fam)
	missions := []map[string]any{}
	if fam == &helicopterFamily {
		missions = s.heliMissions(r.Context(), car)
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{
		"family": fam.Key, "summary": sum, "card": view(car), "settings": view(st), "performance": view(perf), "consumption": view(cons), "service": view(svc),
		"detach": view(det), "camera": view(subs["camera"]), "visual": view(subs["visual"]), "audio": view(subs["audio"]), "active": view(idx.ref(car.Data[fam.Active])), "bought": view(idx.ref(car.Data[fam.Bought])), "slots": slots, "bonus": bonus,
		"shared": shared, "bars": bars, "conflicts": allConf, "missions": missions,
	})
}

func (s *service) gEntryGet(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	if e == nil {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	syncs, err := loadSync(r.Context(), s.db, []string{e.AssetID})
	if err != nil {
		s.fail(w, err)
		return
	}
	conf, err := loadConflicts(r.Context(), s.db, `asset_id=$1`, e.AssetID)
	if err != nil {
		s.fail(w, err)
		return
	}
	out := map[string]any{"entry": s.viewOf(e, syncs[e.AssetID], conf, cfg), "cars": idx.carsOf[e.AssetID]}
	if e.Type == typeAssetCard {
		out["part"] = idx.partInfo(e, cfg.levelRe(), cfg.SlotGroups)
		used := []map[string]any{}
		for _, c := range idx.byType[typeCollection] {
			for _, iv := range listOf(c.Data["items"]) {
				if refID(iv) == e.AssetID {
					used = append(used, map[string]any{"assetId": c.AssetID, "name": c.Name, "title": strOf(c.Data["title"]), "cars": idx.carsOf[c.AssetID]})
				}
			}
		}
		out["usedIn"] = used
		siblings := []map[string]any{}
		title := strOf(e.Data["title"])
		slot := idx.partInfo(e, nil, cfg.SlotGroups).Slot
		for _, p := range idx.byType[typeAssetCard] {
			if p.AssetID == e.AssetID || strOf(p.Data["title"]) != title {
				continue
			}
			pv := idx.partInfo(p, nil, cfg.SlotGroups)
			if pv.Slot == slot {
				siblings = append(siblings, map[string]any{"assetId": p.AssetID, "car": pv.Car})
			}
		}
		out["sameInOtherCars"] = siblings
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

type entryPutIn struct {
	BaseVersion *int           `json:"baseVersion"`
	Set         map[string]any `json:"set"`
	Unset       []string       `json:"unset"`
	Folder      string         `json:"folder"`
	Name        string         `json:"name"`
}

func (s *service) writeFields(ctx context.Context, tx *sql.Tx, idx *gIndex, cfg GarageSettings, e *gEntry, set map[string]any, unset []string, base *int, actor, side string, restored *int64, force bool) (writeOut, error) {
	gt, ok := garageTypes[e.Type]
	if !ok || gt.ReadOnly {
		return writeOut{}, garageBad("GARAGE_TYPE_READ_ONLY", "type", "", map[string]any{"type": e.Type})
	}
	doc := cloneValue(e.Data).(map[string]any)
	sw, _ := loadSync(ctx, tx, []string{e.AssetID})
	waiting := sw[e.AssetID] != nil && sw[e.AssetID].Waiting
	paths := make([]string, 0, len(set))
	for p := range set {
		paths = append(paths, p)
	}
	sort.Strings(paths)
	for _, p := range append(paths, unset...) {
		top := strings.SplitN(p, ".", 2)[0]
		f := gt.field(top)
		if f == nil {
			return writeOut{}, garageBad("GARAGE_UNKNOWN_FIELD", p, "not a field of "+gt.Short, nil)
		}
		if !force && cfg.ownerOf(gt.Short, p) == "unity" {
			return writeOut{}, garageConflict("GARAGE_FIELD_OWNED_BY_UNITY", map[string]any{"field": p})
		}
		if gt.IDField != "" && top == gt.IDField {
			if v, ok := set[p]; ok && !sameValue(v, e.Data[top]) {
				return writeOut{}, garageBad("GARAGE_ID_LOCKED", p, "the id is set only when the card is made", nil)
			}
		}
	}
	for _, p := range paths {
		setPath(doc, p, set[p])
	}
	for _, p := range unset {
		deletePath(doc, p)
	}
	only := map[string]bool{}
	for _, p := range append(paths, unset...) {
		only[strings.SplitN(p, ".", 2)[0]] = true
	}
	if ferr := validateDoc(gt, doc, idx.lookup, only); ferr != nil {
		return writeOut{}, garageBad("GARAGE_FIELD_INVALID", ferr.Path, ferr.Reason, ferr.Meta)
	}
	if fam := familyOfCard(e.Type); fam != nil && fam.Hidden != "" && waiting && !force {
		if v, ok := set[fam.Hidden]; ok && v == false {
			return writeOut{}, garageConflict("GARAGE_CAR_WAITS_FOR_UNITY", map[string]any{"field": fam.Hidden})
		}
	}
	out, err := writeGEntry(ctx, tx, writeIn{AssetID: e.AssetID, Data: doc, BaseVersion: base, Actor: actor, Side: side, CarID: idx.carOf(e.AssetID), RestoredOf: restored})
	if err != nil {
		return out, err
	}
	for _, c := range out.Changes {
		if _, err := tx.ExecContext(ctx, `UPDATE pp_garage_conflict SET console_value=$3::jsonb, console_actor=$4, console_at=now() WHERE asset_id=$1 AND field=$2 AND status='open'`, e.AssetID, c.Field, jsonOrNull(c.New), actor); err != nil {
			return out, err
		}
	}
	return out, nil
}

func (s *service) gEntryPut(w http.ResponseWriter, r *http.Request) {
	var in entryPutIn
	if err := pluginkit.ReadBody(r, &in, 8<<20); err != nil {
		s.fail(w, err)
		return
	}
	if len(in.Set)+len(in.Unset) == 0 {
		s.fail(w, garageBad("GARAGE_NOTHING_TO_SAVE", "set", "", nil))
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	if e == nil {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		out, err := s.writeFields(r.Context(), tx, idx, cfg, e, in.Set, in.Unset, in.BaseVersion, actor, "console", nil, false)
		if err != nil {
			return nil, nil, nil, err
		}
		ch := []string{}
		if out.Action != "unchanged" {
			ch = append(ch, e.AssetID)
		}
		return ch, nil, out, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) inTx(ctx context.Context, actor string, fn func(tx *sql.Tx) ([]string, []string, any, error)) (map[string]any, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback() }()
	changed, deleted, out, err := fn(tx)
	if err != nil {
		return nil, err
	}
	run, err := s.garageRoute(ctx, tx, changed, deleted, actor)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	s.garageSaveRun(ctx, actor, run)
	res := map[string]any{"result": out, "changed": changed, "deleted": deleted}
	if run != nil {
		res["routing"] = run.Summary
	}
	return res, nil
}

func removeRefs(list []any, ids map[string]bool) ([]any, bool) {
	out := []any{}
	hit := false
	for _, v := range list {
		if ids[refID(v)] {
			hit = true
			continue
		}
		out = append(out, v)
	}
	return out, hit
}

func (s *service) dropFromCollections(ctx context.Context, tx *sql.Tx, idx *gIndex, ids map[string]bool, actor string) ([]string, error) {
	changed := []string{}
	for _, c := range idx.byType[typeCollection] {
		if ids[c.AssetID] {
			continue
		}
		items, hit := removeRefs(listOf(c.Data["items"]), ids)
		if !hit {
			continue
		}
		doc := cloneValue(c.Data).(map[string]any)
		doc["items"] = items
		if _, err := writeGEntry(ctx, tx, writeIn{AssetID: c.AssetID, Data: doc, Actor: actor, Side: "console", CarID: idx.carOf(c.AssetID)}); err != nil {
			return nil, err
		}
		changed = append(changed, c.AssetID)
	}
	for _, fam := range garageFamilies {
		for _, car := range idx.cardsOf(fam) {
			if ids[car.AssetID] {
				continue
			}
			slots, hit := removeRefs(listOf(car.Data[fam.Slots]), ids)
			if !hit {
				continue
			}
			doc := cloneValue(car.Data).(map[string]any)
			doc[fam.Slots] = slots
			if _, err := writeGEntry(ctx, tx, writeIn{AssetID: car.AssetID, Data: doc, Actor: actor, Side: "console", CarID: car.AssetID}); err != nil {
				return nil, err
			}
			changed = append(changed, car.AssetID)
		}
	}
	for _, p := range idx.byType[typeAssetCard] {
		if ids[p.AssetID] {
			continue
		}
		deps := []any{}
		hit := false
		for _, dv := range listOf(p.Data["dependencyUses"]) {
			if ids[refID(mapOf(dv)["otherAsset"])] {
				hit = true
				continue
			}
			deps = append(deps, dv)
		}
		if !hit {
			continue
		}
		doc := cloneValue(p.Data).(map[string]any)
		doc["dependencyUses"] = deps
		if _, err := writeGEntry(ctx, tx, writeIn{AssetID: p.AssetID, Data: doc, Actor: actor, Side: "console", CarID: idx.carOf(p.AssetID)}); err != nil {
			return nil, err
		}
		changed = append(changed, p.AssetID)
	}
	return changed, nil
}

func (s *service) gEntryDelete(w http.ResponseWriter, r *http.Request) {
	idx, _, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	e := idx.get(pluginkit.PathVar(r, "id"))
	if e == nil {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	if !editableType(e.Type) || isVehicleCard(e.Type) {
		s.fail(w, garageBad("GARAGE_DELETE_NOT_ALLOWED", "type", "delete a car from its page", map[string]any{"type": e.Type}))
		return
	}
	if v := r.URL.Query().Get("baseVersion"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n != e.Version {
			s.fail(w, garageConflict("GARAGE_VERSION_CHANGED", map[string]any{"assetId": e.AssetID, "version": e.Version, "baseVersion": n}))
			return
		}
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		changed, err := s.dropFromCollections(r.Context(), tx, idx, map[string]bool{e.AssetID: true}, actor)
		if err != nil {
			return nil, nil, nil, err
		}
		if err := deleteGEntry(r.Context(), tx, e.AssetID, actor, "console", idx.carOf(e.AssetID)); err != nil {
			return nil, nil, nil, err
		}
		if err := markDeleted(r.Context(), tx, e); err != nil {
			return nil, nil, nil, err
		}
		return changed, []string{e.AssetID}, map[string]any{"deleted": e.AssetID}, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func markDeleted(ctx context.Context, tx gq, e *gEntry) error {
	_, err := tx.ExecContext(ctx, `INSERT INTO pp_garage_sync (asset_id, type, deleted) VALUES ($1,$2,true) ON CONFLICT (asset_id) DO UPDATE SET deleted=true`, e.AssetID, e.Type)
	return err
}

func (s *service) gCarDelete(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	car := idx.get(pluginkit.PathVar(r, "id"))
	if car == nil || !isVehicleCard(car.Type) {
		s.fail(w, garageMissing("GARAGE_CAR_NOT_FOUND"))
		return
	}
	if strOf(r.URL.Query().Get("confirm")) != familyOfCard(car.Type).idOf(car) {
		s.fail(w, garageBad("GARAGE_CONFIRM_ID", "confirm", "type the car id to delete it", nil))
		return
	}
	drop := map[string]bool{}
	for _, a := range idx.carAssets(car.AssetID) {
		e := idx.get(a)
		if e == nil || len(idx.carsOf[a]) != 1 || !editableType(e.Type) {
			continue
		}
		if e.Type == typeAssetCard && !cfg.DeleteCarParts {
			continue
		}
		drop[a] = true
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		changed, err := s.dropFromCollections(r.Context(), tx, idx, drop, actor)
		if err != nil {
			return nil, nil, nil, err
		}
		ids := sortedKeys(drop)
		for _, id := range ids {
			e := idx.get(id)
			if err := deleteGEntry(r.Context(), tx, id, actor, "console", car.AssetID); err != nil {
				return nil, nil, nil, err
			}
			if err := markDeleted(r.Context(), tx, e); err != nil {
				return nil, nil, nil, err
			}
		}
		return changed, ids, map[string]any{"deleted": ids}, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) gEntryVersions(w http.ResponseWriter, r *http.Request) {
	rows, err := s.db.QueryContext(r.Context(), `SELECT id, version, action, actor, created_at, hash FROM assets_entry_history WHERE asset_id=$1 ORDER BY id DESC LIMIT 100`, pluginkit.PathVar(r, "id"))
	if err != nil {
		s.fail(w, err)
		return
	}
	defer rows.Close()
	out := []map[string]any{}
	for rows.Next() {
		var id int64
		var v int
		var action, actor, hash string
		var at time.Time
		if err := rows.Scan(&id, &v, &action, &actor, &at, &hash); err != nil {
			s.fail(w, err)
			return
		}
		out = append(out, map[string]any{"id": id, "version": v, "action": action, "actor": actor, "at": at, "hash": hash})
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"versions": out})
}

func (s *service) gEntryRestore(w http.ResponseWriter, r *http.Request) {
	var in struct {
		HistoryID   int64 `json:"historyId"`
		BaseVersion *int  `json:"baseVersion"`
	}
	if err := pluginkit.ReadBody(r, &in, 1<<16); err != nil {
		s.fail(w, err)
		return
	}
	id := pluginkit.PathVar(r, "id")
	var raw, typ, folder, name, guid string
	err := s.db.QueryRowContext(r.Context(), `SELECT data::text, type, folder, name, source_guid FROM assets_entry_history WHERE id=$1 AND asset_id=$2`, in.HistoryID, id).Scan(&raw, &typ, &folder, &name, &guid)
	if errors.Is(err, sql.ErrNoRows) {
		s.fail(w, garageMissing("GARAGE_VERSION_NOT_FOUND"))
		return
	}
	if err != nil {
		s.fail(w, err)
		return
	}
	if !editableType(typ) {
		s.fail(w, garageBad("GARAGE_TYPE_READ_ONLY", "type", "", nil))
		return
	}
	data, err := decodeDoc([]byte(raw))
	if err != nil {
		s.fail(w, err)
		return
	}
	idx, _, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	actor := consoleActor(r)
	hid := in.HistoryID
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		out, err := writeGEntry(r.Context(), tx, writeIn{AssetID: id, Type: typ, Folder: folder, Name: name, SourceGUID: &guid, Data: data, BaseVersion: in.BaseVersion, Actor: actor, Side: "restore", CarID: idx.carOf(id), RestoredOf: &hid})
		if err != nil {
			return nil, nil, nil, err
		}
		return []string{id}, nil, out, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) gSettingsGet(w http.ResponseWriter, r *http.Request) {
	cfg, meta, err := garageSettingsStore.Read(r.Context(), s.db)
	if err != nil {
		s.fail(w, err)
		return
	}
	cfg.fill()
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"settings": cfg, "defaults": defaultGarageSettings(), "updatedBy": meta.UpdatedBy, "updatedAt": meta.UpdatedAt})
}

func (s *service) gSettingsPut(w http.ResponseWriter, r *http.Request) {
	in := defaultGarageSettings()
	if err := pluginkit.ReadBody(r, &in, 256<<10); err != nil {
		s.fail(w, err)
		return
	}
	in.fill()
	if field, code := in.validate(); code != "" {
		s.fail(w, pluginkit.Bad(code, field, ""))
		return
	}
	if err := garageSettingsStore.Save(r.Context(), s.db, in, pluginkit.ConsoleUser(r)); err != nil {
		s.fail(w, err)
		return
	}
	s.gSettingsGet(w, r)
}

func (s *service) gOwnerSet(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Type  string `json:"type"`
		Field string `json:"field"`
		Owner string `json:"owner"`
	}
	if err := pluginkit.ReadBody(r, &in, 1<<14); err != nil {
		s.fail(w, err)
		return
	}
	if err := s.setOwner(r.Context(), in.Type, in.Field, in.Owner, pluginkit.ConsoleUser(r)); err != nil {
		s.fail(w, err)
		return
	}
	s.gSettingsGet(w, r)
}

func (s *service) setOwner(ctx context.Context, typ, field, owner, by string) error {
	short := typ
	if gt, ok := garageTypes[typ]; ok {
		short = gt.Short
	}
	found := false
	for _, t := range garageTypes {
		if t.Short == short {
			found = leafField(t, field) != nil || t.field(field) != nil
		}
	}
	if !found {
		return garageBad("GARAGE_UNKNOWN_FIELD", "field", "", nil)
	}
	if owner != "console" && owner != "unity" && owner != "both" {
		return garageBad("GARAGE_SETTING_INVALID", "owner", "", nil)
	}
	cfg, _, err := garageSettingsStore.Read(ctx, s.db)
	if err != nil {
		return err
	}
	if cfg.Owners == nil {
		cfg.Owners = map[string]string{}
	}
	if owner == cfg.DefaultOwner {
		delete(cfg.Owners, short+"."+field)
	} else {
		cfg.Owners[short+"."+field] = owner
	}
	return garageSettingsStore.Save(ctx, s.db, cfg, by)
}

func rawJSON(v any) json.RawMessage { return json.RawMessage(encodeJSON(v)) }

func vehicleFolderOf(folder string, fam *garageFamily) string {
	if fam.Folder == "" {
		return ""
	}
	i := strings.Index(folder, "/"+fam.Folder)
	if i < 0 {
		return ""
	}
	name := folder[i+1:]
	if j := strings.Index(name, "/"); j >= 0 {
		name = name[:j]
	}
	return name
}

func (x *gIndex) vehicleFolders(fam *garageFamily) (map[string]map[string]bool, map[string]int) {
	owners := map[string]map[string]bool{}
	counts := map[string]int{}
	for _, p := range x.byType[typeAssetCard] {
		name := vehicleFolderOf(p.Folder, fam)
		if name == "" {
			continue
		}
		counts[name]++
		for _, car := range x.partCars[p.AssetID] {
			if x.famOf(car) != fam {
				continue
			}
			if owners[name] == nil {
				owners[name] = map[string]bool{}
			}
			owners[name][car] = true
		}
	}
	return owners, counts
}
