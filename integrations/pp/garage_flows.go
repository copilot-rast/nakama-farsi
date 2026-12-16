package main

import (
	"context"
	"database/sql"
	"errors"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

func schemaDefaults(gt gType) map[string]any {
	out := map[string]any{}
	for _, f := range gt.Fields {
		switch {
		case f.Default != nil:
			out[f.Name] = cloneValue(f.Default)
		case f.Type == "list":
			out[f.Name] = []any{}
		case f.Type == "string" || f.Type == "text":
			out[f.Name] = ""
		case f.Type == "struct":
			m := map[string]any{}
			for _, sf := range f.Fields {
				if sf.Default != nil {
					m[sf.Name] = cloneValue(sf.Default)
				}
			}
			out[f.Name] = m
		case f.Type == "ref" || f.Type == "object" || f.Type == "address":
			out[f.Name] = nil
		}
	}
	return out
}

func overlay(gt gType, doc map[string]any, in map[string]any) *fieldError {
	for k, v := range in {
		if gt.field(k) == nil {
			return badField(k, "not a field of "+gt.Short, nil)
		}
		doc[k] = v
	}
	return nil
}

type carCreateIn struct {
	ID          string           `json:"id"`
	Template    string           `json:"template"`
	Card        map[string]any   `json:"card"`
	Settings    map[string]any   `json:"settings"`
	Performance map[string]any   `json:"performance"`
	Consumption map[string]any   `json:"consumption"`
	Service     map[string]any   `json:"service"`
	Slots       []map[string]any `json:"slots"`
}

func (s *service) gHeliCreate(w http.ResponseWriter, r *http.Request) {
	s.vehicleCreate(w, r, &helicopterFamily)
}

func (s *service) gWeaponCreate(w http.ResponseWriter, r *http.Request) {
	s.vehicleCreate(w, r, &weaponFamily)
}

func (s *service) gCarCreate(w http.ResponseWriter, r *http.Request) {
	s.vehicleCreate(w, r, &carFamily)
}

func (s *service) vehicleCreate(w http.ResponseWriter, r *http.Request, fam *garageFamily) {
	var in carCreateIn
	if err := pluginkit.ReadBody(r, &in, 4<<20); err != nil {
		s.fail(w, err)
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		return s.createVehicle(r.Context(), tx, idx, cfg, fam, in, actor)
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) createVehicle(ctx context.Context, tx *sql.Tx, idx *gIndex, cfg GarageSettings, fam *garageFamily, in carCreateIn, actor string) ([]string, []string, any, error) {
	id := strings.TrimSpace(in.ID)
	if !assetIDOK(id) {
		return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", "id", "1-128 of A-Z a-z 0-9 _ . : -", nil)
	}
	if idx.get(id) != nil {
		return nil, nil, nil, garageConflict("GARAGE_ID_TAKEN", map[string]any{"id": id})
	}
	for _, c := range idx.cardsOf(fam) {
		if strings.EqualFold(fam.idOf(c), id) {
			return nil, nil, nil, garageConflict("GARAGE_ID_TAKEN", map[string]any{"id": id})
		}
	}
	tplID := firstNonEmpty(in.Template, cfg.template(fam))
	tpl := idx.get(tplID)
	if tpl == nil || tpl.Type != fam.Card {
		for _, c := range idx.cardsOf(fam) {
			if tpl == nil && strings.EqualFold(fam.idOf(c), tplID) {
				tpl = c
			}
		}
	}
	if tpl == nil || tpl.Type != fam.Card {
		return nil, nil, nil, garageBad("GARAGE_TEMPLATE_NOT_FOUND", "template", "", map[string]any{"template": tplID})
	}
	if fam.Service == "" && (len(in.Consumption) > 0 || len(in.Service) > 0) {
		return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", "service", "not a part of "+fam.Short, nil)
	}
	from := func(e *gEntry, t string) map[string]any {
		if e == nil {
			return schemaDefaults(garageTypes[t])
		}
		return cloneValue(e.Data).(map[string]any)
	}
	tSet := idx.ref(tpl.Data[fam.Settings])
	vars := map[string]string{"car": fileSafe(id)}
	type newEntry struct {
		kind, typ, id string
		doc           map[string]any
		slot          string
	}
	subIn := map[string]map[string]any{"performance": in.Performance, "consumption": in.Consumption}
	all := []newEntry{}
	set := newEntry{"settings", fam.SetType, newGUID(), from(tSet, fam.SetType), ""}
	card := newEntry{"card", fam.Card, id, from(tpl, fam.Card), ""}
	for _, sub := range fam.Subs {
		if sub.Kind == "detach" {
			continue
		}
		var src *gEntry
		if tSet != nil {
			src = idx.ref(tSet.Data[sub.Field])
		}
		e := newEntry{sub.Kind, sub.Type, newGUID(), from(src, sub.Type), ""}
		if ferr := overlay(garageTypes[sub.Type], e.doc, subIn[sub.Kind]); ferr != nil {
			return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", sub.Kind+"."+ferr.Path, ferr.Reason, ferr.Meta)
		}
		set.doc[sub.Field] = assetRef(e.id)
		all = append(all, e)
	}
	var svc *newEntry
	if fam.Service != "" {
		x := newEntry{"service", typeService, newGUID(), from(idx.ref(tpl.Data[fam.Service]), typeService), ""}
		if ferr := overlay(garageTypes[typeService], x.doc, in.Service); ferr != nil {
			return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", "service."+ferr.Path, ferr.Reason, ferr.Meta)
		}
		svc = &x
		all = append(all, x)
	}
	for _, x := range []struct {
		e  *newEntry
		in map[string]any
	}{{&set, in.Settings}, {&card, in.Card}} {
		if ferr := overlay(garageTypes[x.e.typ], x.e.doc, x.in); ferr != nil {
			return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", x.e.kind+"."+ferr.Path, ferr.Reason, ferr.Meta)
		}
	}
	if _, given := in.Settings[fam.Model]; !given {
		set.doc[fam.Model] = nil
	}
	if strOf(set.doc[fam.NameField]) == "" || (tSet != nil && sameValue(set.doc[fam.NameField], tSet.Data[fam.NameField])) {
		set.doc[fam.NameField] = id
	}
	card.doc[fam.IDField] = id
	if _, ok := in.Card[fam.EnName]; !ok {
		card.doc[fam.EnName] = id
	}
	if _, ok := in.Card[fam.FaName]; !ok {
		card.doc[fam.FaName] = ""
	}
	if fam.Hidden != "" && cfg.NewCarHidden {
		card.doc[fam.Hidden] = true
	}
	card.doc[fam.Settings] = assetRef(set.id)
	if svc != nil {
		card.doc[fam.Service] = assetRef(svc.id)
	}
	colls := []newEntry{}
	mkColl := func(src *gEntry, slot string, over map[string]any) (newEntry, *fieldError) {
		doc := from(src, typeCollection)
		cid := newUUID()
		doc["id"] = cid
		doc["items"] = []any{}
		for k, v := range over {
			if k == "from" || k == "name" || k == "id" || k == "items" {
				continue
			}
			if garageTypes[typeCollection].field(k) == nil {
				return newEntry{}, badField(k, "not a field of AssetCollectionCard", nil)
			}
			doc[k] = v
		}
		return newEntry{"collection", typeCollection, cid, doc, slot}, nil
	}
	if fam.hasParts() {
		tActive, tBought := idx.ref(tpl.Data[fam.Active]), idx.ref(tpl.Data[fam.Bought])
		active, _ := mkColl(tActive, "ActiveItems", nil)
		bought, _ := mkColl(tBought, "BoughtItems", nil)
		for _, c := range []*newEntry{&active, &bought} {
			if t := strOf(c.doc["title"]); t != "" {
				if ot := fam.idOf(tpl); ot != "" {
					c.doc["title"] = strings.ReplaceAll(t, ot, id)
				}
			}
		}
		colls = append(colls, active, bought)
		card.doc[fam.Active] = assetRef(active.id)
		card.doc[fam.Bought] = assetRef(bought.id)
		slotIn := in.Slots
		if slotIn == nil {
			for _, cv := range listOf(tpl.Data[fam.Slots]) {
				if c := idx.ref(cv); c != nil {
					slotIn = append(slotIn, map[string]any{"from": c.AssetID})
				}
			}
		}
		slotRefs := []any{}
		for i, sv := range slotIn {
			src := idx.get(strOf(sv["from"]))
			if src != nil && src.Type != typeCollection {
				src = nil
			}
			name := ""
			if src != nil {
				si := idx.slotInfo(src, cfg.SlotGroups)
				name = si.Name
				if si.Group != "" {
					name = si.Group + "_" + si.Name
				}
			}
			if n := strOf(sv["name"]); n != "" {
				name = n
			}
			if name == "" {
				name = "Slot" + strconv.Itoa(i+1)
			}
			c, ferr := mkColl(src, fileSafe(name), sv)
			if ferr != nil {
				return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", "slots."+strconv.Itoa(i)+"."+ferr.Path, ferr.Reason, ferr.Meta)
			}
			colls = append(colls, c)
			slotRefs = append(slotRefs, assetRef(c.id))
		}
		card.doc[fam.Slots] = slotRefs
	}
	all = append(all, set)
	all = append(all, colls...)
	all = append(all, card)
	known := map[string]string{}
	for _, e := range all {
		known[e.id] = e.typ
	}
	lookup := func(x string) (string, bool) {
		if t, ok := known[x]; ok {
			return t, true
		}
		return idx.lookup(x)
	}
	created := []string{}
	for _, e := range all {
		if ferr := validateDoc(garageTypes[e.typ], e.doc, lookup, nil); ferr != nil {
			return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", e.kind+"."+ferr.Path, ferr.Reason, ferr.Meta)
		}
		v := map[string]string{"car": vars["car"], "slot": e.slot}
		folder, name := cfg.placeFor(fam, e.kind, v)
		empty := ""
		if _, err := writeGEntry(ctx, tx, writeIn{AssetID: e.id, Type: e.typ, Folder: folder, Name: name, SourceGUID: &empty, Data: e.doc, Actor: actor, Side: "console", CarID: id}); err != nil {
			return nil, nil, nil, err
		}
		if _, err := tx.ExecContext(ctx, `INSERT INTO pp_garage_sync (asset_id, type, origin, waiting_unity) VALUES ($1,$2,'console',$3) ON CONFLICT (asset_id) DO UPDATE SET origin='console', waiting_unity=EXCLUDED.waiting_unity, deleted=false, unity_hash='', unity_data=NULL`, e.id, e.typ, e.typ == fam.Card); err != nil {
			return nil, nil, nil, err
		}
		created = append(created, e.id)
	}
	return created, nil, map[string]any{"car": id, "family": fam.Key, "created": created}, nil
}

func (s *service) gParts(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	q := r.URL.Query()
	syncs, err := loadAllSync(r.Context(), s.db)
	if err != nil {
		s.fail(w, err)
		return
	}
	conflicts, err := loadConflicts(r.Context(), s.db, `status='open'`)
	if err != nil {
		s.fail(w, err)
		return
	}
	holds := holdMap(conflicts)
	re := cfg.levelRe()
	fam := familyByKey(q.Get("family"))
	if fam == nil || fam.Card == "" {
		s.fail(w, garageBad("GARAGE_FIELD_INVALID", "family", "", nil))
		return
	}
	sectionOf := func(slot string) string {
		for _, sec := range cfg.sections(fam) {
			for _, sl := range sec.Slots {
				if strings.EqualFold(sl, slot) {
					return sec.Key
				}
			}
		}
		return ""
	}
	fitted := map[string]bool{}
	for _, car := range idx.cardsOf(fam) {
		if a := idx.ref(car.Data[fam.Active]); a != nil {
			for _, iv := range listOf(a.Data["items"]) {
				fitted[refID(iv)] = true
			}
		}
	}
	all := []partView{}
	slotCount, tagCount, levelCount, carCount, secCount := map[string]int{}, map[string]int{}, map[string]int{}, map[string]int{}, map[string]int{}
	needle := strings.ToLower(strings.TrimSpace(q.Get("q")))
	for _, e := range idx.byType[typeAssetCard] {
		if len(idx.partCars[e.AssetID]) == 0 && q.Get("all") != "1" {
			continue
		}
		if !idx.inFamily(e.AssetID, fam) && !(len(idx.partCars[e.AssetID]) == 0 && vehicleFolderOf(e.Folder, fam) != "") {
			continue
		}
		p := idx.partInfo(e, re, cfg.SlotGroups)
		p.Fitted = fitted[e.AssetID]
		sr := syncs[e.AssetID]
		if sr != nil {
			p.Waiting, p.Origin = sr.Waiting, sr.Origin
		}
		p.Conflict = len(holds[e.AssetID]) > 0
		if !(sr == nil && strings.HasPrefix(e.UpdatedBy, "editor:")) {
			p.Pending = len(pendingFields(e, sr, holds[e.AssetID])) > 0
		}
		sec := sectionOf(p.Slot)
		if v := q.Get("section"); v != "" && v != "all" && !(v == sec || (v == "other" && sec == "")) {
			continue
		}
		if v := q.Get("car"); v != "" {
			hit := false
			for _, c := range p.Cars {
				if c == v {
					hit = true
				}
			}
			if !hit {
				continue
			}
		}
		if needle != "" && !strings.Contains(strings.ToLower(p.Title+" "+p.Key+" "+p.AssetID+" "+p.FileName), needle) {
			continue
		}
		carCount[p.Car]++
		if v := q.Get("slot"); v != "" && !strings.EqualFold(v, p.Slot) {
			continue
		}
		slotCount[p.Slot]++
		if v := q.Get("level"); v != "" && v != strconv.Itoa(p.Level) {
			continue
		}
		if v := q.Get("tag"); v != "" && !containsFold(p.Tags, v) {
			continue
		}
		switch q.Get("state") {
		case "pending":
			if !p.Pending {
				continue
			}
		case "waiting":
			if !p.Waiting {
				continue
			}
		case "conflict":
			if !p.Conflict {
				continue
			}
		case "unpriced":
			if p.Priced {
				continue
			}
		case "priced":
			if !p.Priced {
				continue
			}
		case "fitted":
			if !p.Fitted {
				continue
			}
		}
		levelCount[strconv.Itoa(p.Level)]++
		for _, t := range p.Tags {
			tagCount[t]++
		}
		secCount[sec]++
		all = append(all, p)
	}
	sort.Slice(all, func(i, j int) bool {
		a, b := all[i], all[j]
		if a.Car != b.Car {
			return a.Car < b.Car
		}
		if a.Slot != b.Slot {
			return a.Slot < b.Slot
		}
		if a.Level != b.Level {
			return a.Level < b.Level
		}
		return a.Title < b.Title
	})
	size, _ := strconv.Atoi(q.Get("size"))
	if size <= 0 || size > 500 {
		size = 50
	}
	page, _ := strconv.Atoi(q.Get("page"))
	if page < 1 {
		page = 1
	}
	total := len(all)
	lo := (page - 1) * size
	if lo > total {
		lo = total
	}
	hi := lo + size
	if hi > total {
		hi = total
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"parts": all[lo:hi], "total": total, "page": page, "size": size, "sections": cfg.sections(fam), "family": fam.Key,
		"facets": map[string]any{"slots": slotCount, "tags": tagCount, "levels": levelCount, "cars": carCount, "sections": secCount}})
}

func (x *gIndex) findCategory(name string) any {
	for _, c := range x.byType[typeCategory] {
		if strings.EqualFold(strOf(c.Data["key"]), name) || strings.EqualFold(c.Name, name) {
			return assetRef(c.AssetID)
		}
	}
	return nil
}

type partCreateIn struct {
	Car  string         `json:"car"`
	Slot string         `json:"slot"`
	Data map[string]any `json:"data"`
	Fit  bool           `json:"fit"`
}

func (s *service) gPartCreate(w http.ResponseWriter, r *http.Request) {
	var in partCreateIn
	if err := pluginkit.ReadBody(r, &in, 4<<20); err != nil {
		s.fail(w, err)
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		return s.createPart(r.Context(), tx, idx, cfg, in, actor)
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) createPart(ctx context.Context, tx *sql.Tx, idx *gIndex, cfg GarageSettings, in partCreateIn, actor string) ([]string, []string, any, error) {
	car := idx.get(in.Car)
	if car == nil || !isVehicleCard(car.Type) {
		return nil, nil, nil, garageMissing("GARAGE_CAR_NOT_FOUND")
	}
	fam := familyOfCard(car.Type)
	coll := idx.get(in.Slot)
	inCar := false
	for _, cv := range listOf(car.Data[fam.Slots]) {
		if coll != nil && refID(cv) == coll.AssetID {
			inCar = true
		}
	}
	if !inCar {
		return nil, nil, nil, garageBad("GARAGE_SLOT_NOT_IN_CAR", "slot", "", nil)
	}
	gt := garageTypes[typeAssetCard]
	doc := schemaDefaults(gt)
	doc["category"] = idx.findCategory(fam.Category)
	doc["tags"] = cloneValue(listOf(coll.Data["tags"]))
	if doc["tags"] == nil {
		doc["tags"] = []any{}
	}
	if ferr := overlay(gt, doc, in.Data); ferr != nil {
		return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", ferr.Path, ferr.Reason, ferr.Meta)
	}
	id := strings.TrimSpace(strOf(doc["id"]))
	if id == "" {
		id = newUUID()
	}
	doc["id"] = id
	if !assetIDOK(id) {
		return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", "id", "1-128 of A-Z a-z 0-9 _ . : -", nil)
	}
	if idx.get(id) != nil {
		return nil, nil, nil, garageConflict("GARAGE_ID_TAKEN", map[string]any{"id": id})
	}
	known := func(x string) (string, bool) { return idx.lookup(x) }
	if ferr := validateDoc(gt, doc, known, nil); ferr != nil {
		return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", ferr.Path, ferr.Reason, ferr.Meta)
	}
	si := idx.slotInfo(coll, cfg.SlotGroups)
	folder, name := cfg.placeFor(fam, "part", map[string]string{"car": fileSafe(fam.idOf(car)), "slot": fileSafe(si.Name), "n": strconv.Itoa(len(si.Items) + 1)})
	empty := ""
	if _, err := writeGEntry(ctx, tx, writeIn{AssetID: id, Type: typeAssetCard, Folder: folder, Name: name, SourceGUID: &empty, Data: doc, Actor: actor, Side: "console", CarID: car.AssetID}); err != nil {
		return nil, nil, nil, err
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO pp_garage_sync (asset_id, type, origin, waiting_unity) VALUES ($1,$2,'console',true) ON CONFLICT (asset_id) DO UPDATE SET origin='console', waiting_unity=true, deleted=false, unity_hash='', unity_data=NULL`, id, typeAssetCard); err != nil {
		return nil, nil, nil, err
	}
	changed := []string{id}
	cd := cloneValue(coll.Data).(map[string]any)
	cd["items"] = append(listOf(cd["items"]), assetRef(id))
	if _, err := writeGEntry(ctx, tx, writeIn{AssetID: coll.AssetID, Data: cd, Actor: actor, Side: "console", CarID: car.AssetID}); err != nil {
		return nil, nil, nil, err
	}
	changed = append(changed, coll.AssetID)
	if in.Fit {
		if a := idx.ref(car.Data[fam.Active]); a != nil {
			ad := cloneValue(a.Data).(map[string]any)
			ad["items"] = append(listOf(ad["items"]), assetRef(id))
			if _, err := writeGEntry(ctx, tx, writeIn{AssetID: a.AssetID, Data: ad, Actor: actor, Side: "console", CarID: car.AssetID}); err != nil {
				return nil, nil, nil, err
			}
			changed = append(changed, a.AssetID)
		}
	}
	return changed, nil, map[string]any{"assetId": id, "slot": coll.AssetID, "car": car.AssetID}, nil
}

func (s *service) gPartCopy(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Cars []string `json:"cars"`
	}
	if err := pluginkit.ReadBody(r, &in, 1<<16); err != nil {
		s.fail(w, err)
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	src := idx.get(pluginkit.PathVar(r, "id"))
	if src == nil || src.Type != typeAssetCard {
		s.fail(w, garageMissing("GARAGE_PART_NOT_FOUND"))
		return
	}
	if len(in.Cars) == 0 || len(in.Cars) > 100 {
		s.fail(w, garageBad("GARAGE_FIELD_INVALID", "cars", "pick at least one car", nil))
		return
	}
	actor := consoleActor(r)
	srcInfo := idx.partInfo(src, nil, cfg.SlotGroups)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		changed := []string{}
		results := []map[string]any{}
		for _, cid := range in.Cars {
			car := idx.get(cid)
			row := map[string]any{"car": cid}
			if car == nil || !isVehicleCard(car.Type) {
				row["error"] = "GARAGE_CAR_NOT_FOUND"
				results = append(results, row)
				continue
			}
			var slot *gEntry
			for _, sl := range idx.carSlots(car, cfg.SlotGroups) {
				if strings.EqualFold(sl.Name, srcInfo.Slot) && (srcInfo.Group == "" || strings.EqualFold(sl.Group, srcInfo.Group)) {
					slot = idx.get(sl.AssetID)
				}
			}
			if slot == nil {
				row["error"] = "GARAGE_SLOT_NOT_IN_CAR"
				results = append(results, row)
				continue
			}
			doc := cloneValue(src.Data).(map[string]any)
			delete(doc, "id")
			if !cfg.CopyKeepsPrice {
				for _, pv := range listOf(doc["prices"]) {
					if m := mapOf(pv); m != nil {
						m["amount"] = 0.0
					}
				}
			}
			dropped := []string{}
			deps := []any{}
			for _, dv := range listOf(doc["dependencyUses"]) {
				d := mapOf(dv)
				other := idx.ref(d["otherAsset"])
				if other == nil || !cfg.CopyRemapsPrereqs {
					deps = append(deps, dv)
					continue
				}
				title := strOf(other.Data["title"])
				var hit string
				for _, it := range listOf(slot.Data["items"]) {
					if p := idx.ref(it); p != nil && strOf(p.Data["title"]) == title {
						hit = p.AssetID
					}
				}
				if hit == "" {
					for _, sl := range idx.carSlots(car, cfg.SlotGroups) {
						for _, it := range sl.Items {
							if p := idx.get(it); p != nil && strOf(p.Data["title"]) == title && hit == "" {
								hit = p.AssetID
							}
						}
					}
				}
				if hit == "" {
					dropped = append(dropped, title)
					continue
				}
				d["otherAsset"] = assetRef(hit)
				deps = append(deps, d)
			}
			doc["dependencyUses"] = deps
			_, _, out, err := s.createPart(r.Context(), tx, idx, cfg, partCreateIn{Car: car.AssetID, Slot: slot.AssetID, Data: doc}, actor)
			if err != nil {
				var ce *pluginkit.ConsoleError
				if errors.As(err, &ce) {
					row["error"] = ce.Code
					results = append(results, row)
					continue
				}
				return nil, nil, nil, err
			}
			nid := out.(map[string]any)["assetId"].(string)
			idx2, err := s.garageIndex(r.Context(), tx)
			if err != nil {
				return nil, nil, nil, err
			}
			idx = idx2
			changed = append(changed, nid, slot.AssetID)
			row["assetId"], row["slot"], row["droppedPrereqs"] = nid, slot.AssetID, dropped
			results = append(results, row)
		}
		return changed, nil, map[string]any{"results": results}, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) gPartsBulk(w http.ResponseWriter, r *http.Request) {
	var in struct {
		IDs      []string `json:"ids"`
		Mode     string   `json:"mode"`
		Value    float64  `json:"value"`
		Currency string   `json:"currency"`
	}
	if err := pluginkit.ReadBody(r, &in, 1<<20); err != nil {
		s.fail(w, err)
		return
	}
	if len(in.IDs) == 0 || len(in.IDs) > 1000 || (in.Mode != "set" && in.Mode != "add" && in.Mode != "percent") || math.IsNaN(in.Value) {
		s.fail(w, garageBad("GARAGE_FIELD_INVALID", "mode", "", nil))
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	if cfg.ownerOf("AssetCard", "prices") == "unity" {
		s.fail(w, garageConflict("GARAGE_FIELD_OWNED_BY_UNITY", map[string]any{"field": "prices"}))
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		changed := []string{}
		for _, id := range in.IDs {
			p := idx.get(id)
			if p == nil || p.Type != typeAssetCard {
				return nil, nil, nil, garageMissing("GARAGE_PART_NOT_FOUND")
			}
			prices := cloneValue(listOf(p.Data["prices"])).([]any)
			if len(prices) == 0 {
				cur := any(nil)
				if in.Currency != "" {
					cur = assetRef(in.Currency)
				} else if cs := idx.byType[typeCurrency]; len(cs) > 0 {
					for _, c := range cs {
						if strings.Contains(strings.ToLower(c.Name), "coin") {
							cur = assetRef(c.AssetID)
						}
					}
				}
				prices = []any{map[string]any{"currency": cur, "amount": 0.0}}
			}
			m := mapOf(prices[0])
			old, _ := numberOf(m["amount"])
			nv := in.Value
			switch in.Mode {
			case "add":
				nv = old + in.Value
			case "percent":
				nv = math.Round(old * (1 + in.Value/100))
			}
			if nv < 0 {
				nv = 0
			}
			m["amount"] = math.Round(nv)
			out, err := s.writeFields(r.Context(), tx, idx, cfg, p, map[string]any{"prices": prices}, nil, nil, actor, "console", nil, false)
			if err != nil {
				return nil, nil, nil, err
			}
			if out.Action != "unchanged" {
				changed = append(changed, id)
			}
		}
		return changed, nil, map[string]any{"updated": len(changed)}, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) gSync(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	pull, err := s.garagePull(r.Context(), 5000)
	if err != nil {
		s.fail(w, err)
		return
	}
	car := r.URL.Query().Get("car")
	carSet := map[string]bool{}
	if car != "" {
		for _, a := range idx.carAssets(car) {
			carSet[a] = true
		}
	}
	var fam *garageFamily
	if f := r.URL.Query().Get("family"); f != "" && car == "" {
		fam = familyByKey(f)
		if fam == nil {
			s.fail(w, garageBad("GARAGE_FIELD_INVALID", "family", "", nil))
			return
		}
		for id := range idx.entries {
			if idx.inFamily(id, fam) {
				carSet[id] = true
			}
		}
		car = "*"
	}
	type pend struct {
		AssetID string           `json:"assetId"`
		Type    string           `json:"type"`
		Short   string           `json:"short"`
		Name    string           `json:"name"`
		Cars    []string         `json:"cars"`
		Fields  []string         `json:"fields"`
		Create  bool             `json:"create"`
		Waiting bool             `json:"waitingUnity"`
		Changes []map[string]any `json:"changes"`
	}
	syncs, _ := loadAllSync(r.Context(), s.db)
	items := []pend{}
	for _, it := range pull.Items {
		if car != "" && !carSet[it.AssetID] {
			continue
		}
		p := pend{AssetID: it.AssetID, Type: it.Type, Short: garageTypes[it.Type].Short, Name: it.Name, Cars: idx.carsOf[it.AssetID], Fields: it.Fields, Create: it.Create, Waiting: it.Waiting, Changes: []map[string]any{}}
		if p.Cars == nil {
			p.Cars = []string{}
		}
		if sr := syncs[it.AssetID]; sr != nil && sr.HasData && len(it.Fields) <= 20 {
			for _, f := range it.Fields {
				ov, _ := getPath(sr.UnityData, f)
				nv, _ := getPath(it.Data, f)
				p.Changes = append(p.Changes, map[string]any{"field": f, "unity": ov, "server": nv})
			}
		}
		items = append(items, p)
	}
	conflicts := []conflictRow{}
	for _, c := range pull.Conflicts {
		if car == "" || carSet[c.AssetID] || c.CarID == car || (fam != nil && c.CarID != "" && idx.famOf(c.CarID) == fam) {
			conflicts = append(conflicts, c)
		}
	}
	var last struct {
		At    any    `json:"at"`
		Actor string `json:"actor"`
	}
	var at sql.NullTime
	q := `SELECT unity_at, unity_actor FROM pp_garage_sync WHERE unity_at IS NOT NULL`
	args := []any{}
	if car != "" {
		q += ` AND asset_id = ANY($1)`
		args = append(args, sortedKeys(carSet))
	}
	_ = s.db.QueryRowContext(r.Context(), q+` ORDER BY unity_at DESC LIMIT 1`, args...).Scan(&at, &last.Actor)
	if at.Valid {
		last.At = at.Time
	}
	var lastConsole struct {
		At      any    `json:"at"`
		Actor   string `json:"actor"`
		Version int    `json:"version"`
	}
	var cat sql.NullTime
	cq := `SELECT created_at, actor, version FROM pp_garage_change WHERE side IN ('console','restore','resolve')`
	if len(args) > 0 {
		cq += ` AND asset_id = ANY($1)`
	}
	_ = s.db.QueryRowContext(r.Context(), cq+` ORDER BY id DESC LIMIT 1`, args...).Scan(&cat, &lastConsole.Actor, &lastConsole.Version)
	if cat.Valid {
		lastConsole.At = cat.Time
	}
	deletes := []pullDelete{}
	for _, d := range pull.Deletes {
		if len(args) == 0 || carSet[d.AssetID] || (fam != nil && (familyOfType(d.Type) == fam || vehicleFolderOf(d.Folder, fam) != "")) {
			deletes = append(deletes, d)
		}
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"pending": items, "deletes": deletes, "conflicts": conflicts, "lastUnity": last, "lastConsole": lastConsole,
		"owners": cfg.Owners, "defaultOwner": cfg.DefaultOwner, "conflictMode": cfg.ConflictMode})
}

func (s *service) gConflictResolve(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Winner string `json:"winner"`
		Owner  bool   `json:"owner"`
	}
	if err := pluginkit.ReadBody(r, &in, 1<<14); err != nil {
		s.fail(w, err)
		return
	}
	if in.Winner != "console" && in.Winner != "unity" {
		s.fail(w, garageBad("GARAGE_FIELD_INVALID", "winner", "", nil))
		return
	}
	id, _ := strconv.ParseInt(pluginkit.PathVar(r, "id"), 10, 64)
	cs, err := loadConflicts(r.Context(), s.db, `id=$1`, id)
	if err != nil {
		s.fail(w, err)
		return
	}
	if len(cs) == 0 {
		s.fail(w, garageMissing("GARAGE_CONFLICT_NOT_FOUND"))
		return
	}
	c := cs[0]
	if c.Status != "open" {
		s.fail(w, garageConflict("GARAGE_CONFLICT_CLOSED", map[string]any{"status": c.Status}))
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		changed, deleted := []string{}, []string{}
		e := idx.get(c.AssetID)
		switch {
		case e == nil:
		case c.Field == "*" && in.Winner == "unity":
			if err := deleteGEntry(r.Context(), tx, e.AssetID, actor, "resolve", c.CarID); err != nil {
				return nil, nil, nil, err
			}
			if _, err := tx.ExecContext(r.Context(), `DELETE FROM pp_garage_sync WHERE asset_id=$1`, e.AssetID); err != nil {
				return nil, nil, nil, err
			}
			deleted = append(deleted, e.AssetID)
		case c.Field == "*":
		case in.Winner == "unity":
			doc := cloneValue(e.Data).(map[string]any)
			if c.Unity == nil {
				deletePath(doc, c.Field)
			} else {
				setPath(doc, c.Field, cloneValue(c.Unity))
			}
			out, err := writeGEntry(r.Context(), tx, writeIn{AssetID: e.AssetID, Data: doc, Actor: actor, Side: "resolve", CarID: idx.carOf(e.AssetID)})
			if err != nil {
				return nil, nil, nil, err
			}
			if out.Action != "unchanged" {
				changed = append(changed, e.AssetID)
			}
		default:
			if err := logChange(r.Context(), tx, writeIn{AssetID: e.AssetID, CarID: idx.carOf(e.AssetID), Actor: actor}, e.Type, e.Name, c.Field, c.Unity, c.Console, "resolve", "updated", e.Version); err != nil {
				return nil, nil, nil, err
			}
		}
		if _, err := tx.ExecContext(r.Context(), `UPDATE pp_garage_conflict SET status=$2, resolved_by=$3, resolved_at=now() WHERE id=$1`, c.ID, in.Winner, actor); err != nil {
			return nil, nil, nil, err
		}
		return changed, deleted, map[string]any{"id": c.ID, "winner": in.Winner}, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	if in.Owner && c.Field != "*" {
		if err := s.setOwner(r.Context(), c.Type, c.Field, in.Winner, pluginkit.ConsoleUser(r)); err != nil {
			s.fail(w, err)
			return
		}
	}
	_ = cfg
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

type changeRow struct {
	ID         int64     `json:"id"`
	AssetID    string    `json:"assetId"`
	CarID      string    `json:"carId"`
	Type       string    `json:"type"`
	Short      string    `json:"short"`
	Name       string    `json:"name"`
	Field      string    `json:"field"`
	Old        any       `json:"old"`
	New        any       `json:"new"`
	Side       string    `json:"side"`
	Action     string    `json:"action"`
	Actor      string    `json:"actor"`
	Version    int       `json:"version"`
	RestoredOf *int64    `json:"restoredFrom,omitempty"`
	At         time.Time `json:"at"`
}

func (s *service) gHistory(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	where := []string{"true"}
	args := []any{}
	add := func(cond string, v any) {
		args = append(args, v)
		where = append(where, strings.ReplaceAll(cond, "?", "$"+strconv.Itoa(len(args))))
	}
	if car := q.Get("car"); car != "" {
		idx, _, err := s.gPrep(r)
		if err != nil {
			s.fail(w, err)
			return
		}
		args = append(args, car, idx.carAssets(car))
		where = append(where, "(car_id=$"+strconv.Itoa(len(args)-1)+" OR asset_id = ANY($"+strconv.Itoa(len(args))+"))")
	} else if f := q.Get("family"); f != "" {
		fam := familyByKey(f)
		if fam == nil {
			s.fail(w, garageBad("GARAGE_FIELD_INVALID", "family", "", nil))
			return
		}
		idx, _, err := s.gPrep(r)
		if err != nil {
			s.fail(w, err)
			return
		}
		owners, assets := []string{}, []string{}
		for _, c := range idx.cardsOf(fam) {
			owners = append(owners, c.AssetID)
		}
		for id := range idx.entries {
			if idx.inFamily(id, fam) {
				assets = append(assets, id)
			}
		}
		args = append(args, owners, assets, fam.Types)
		n := len(args)
		where = append(where, "(car_id = ANY($"+strconv.Itoa(n-2)+") OR asset_id = ANY($"+strconv.Itoa(n-1)+") OR type = ANY($"+strconv.Itoa(n)+"))")
	}
	if v := q.Get("asset"); v != "" {
		add("asset_id=?", v)
	}
	if v := q.Get("side"); v != "" {
		add("side=?", v)
	}
	if v := q.Get("field"); v != "" {
		add("field=?", v)
	}
	if v := q.Get("before"); v != "" {
		if n, err := strconv.ParseInt(v, 10, 64); err == nil {
			add("id<?", n)
		}
	}
	limit, _ := strconv.Atoi(q.Get("limit"))
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	rows, err := s.db.QueryContext(r.Context(), `SELECT id, asset_id, car_id, type, name, field, coalesce(old_value::text,'null'), coalesce(new_value::text,'null'), side, action, actor, version, restored_from, created_at
		FROM pp_garage_change WHERE `+strings.Join(where, " AND ")+` ORDER BY id DESC LIMIT `+strconv.Itoa(limit+1), args...)
	if err != nil {
		s.fail(w, err)
		return
	}
	defer rows.Close()
	out := []changeRow{}
	for rows.Next() {
		var c changeRow
		var o, n string
		var rf sql.NullInt64
		if err := rows.Scan(&c.ID, &c.AssetID, &c.CarID, &c.Type, &c.Name, &c.Field, &o, &n, &c.Side, &c.Action, &c.Actor, &c.Version, &rf, &c.At); err != nil {
			s.fail(w, err)
			return
		}
		c.Old, c.New, c.Short = decodeValue([]byte(o)), decodeValue([]byte(n)), garageTypes[c.Type].Short
		if rf.Valid {
			v := rf.Int64
			c.RestoredOf = &v
		}
		out = append(out, c)
	}
	more := len(out) > limit
	if more {
		out = out[:limit]
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"changes": out, "more": more})
}

func (s *service) gHistoryRestore(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(pluginkit.PathVar(r, "id"), 10, 64)
	var c changeRow
	var o, n string
	err := s.db.QueryRowContext(r.Context(), `SELECT id, asset_id, type, name, field, coalesce(old_value::text,'null'), coalesce(new_value::text,'null'), action FROM pp_garage_change WHERE id=$1`, id).
		Scan(&c.ID, &c.AssetID, &c.Type, &c.Name, &c.Field, &o, &n, &c.Action)
	if errors.Is(err, sql.ErrNoRows) {
		s.fail(w, garageMissing("GARAGE_CHANGE_NOT_FOUND"))
		return
	}
	if err != nil {
		s.fail(w, err)
		return
	}
	c.Old = decodeValue([]byte(o))
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		e := idx.get(c.AssetID)
		switch c.Action {
		case "updated":
			if e == nil {
				return nil, nil, nil, garageMissing("GARAGE_ENTRY_NOT_FOUND")
			}
			set, unset := map[string]any{}, []string{}
			if c.Old == nil {
				unset = append(unset, c.Field)
			} else {
				set[c.Field] = c.Old
			}
			out, err := s.writeFields(r.Context(), tx, idx, cfg, e, set, unset, nil, actor, "restore", &c.ID, false)
			if err != nil {
				return nil, nil, nil, err
			}
			return []string{e.AssetID}, nil, out, nil
		case "deleted":
			if e != nil {
				return nil, nil, nil, garageConflict("GARAGE_ENTRY_EXISTS", nil)
			}
			doc, ok := c.Old.(map[string]any)
			if !ok {
				return nil, nil, nil, garageBad("GARAGE_CHANGE_NOT_RESTORABLE", "id", "", nil)
			}
			var folder, name, guid string
			_ = tx.QueryRowContext(r.Context(), `SELECT folder, name, source_guid FROM assets_entry_history WHERE asset_id=$1 ORDER BY id DESC LIMIT 1`, c.AssetID).Scan(&folder, &name, &guid)
			out, err := writeGEntry(r.Context(), tx, writeIn{AssetID: c.AssetID, Type: c.Type, Folder: folder, Name: name, SourceGUID: &guid, Data: doc, Actor: actor, Side: "restore", RestoredOf: &c.ID})
			if err != nil {
				return nil, nil, nil, err
			}
			if _, err := tx.ExecContext(r.Context(), `UPDATE pp_garage_sync SET deleted=false WHERE asset_id=$1`, c.AssetID); err != nil {
				return nil, nil, nil, err
			}
			return []string{c.AssetID}, nil, out, nil
		case "created":
			if e == nil {
				return nil, nil, nil, garageMissing("GARAGE_ENTRY_NOT_FOUND")
			}
			if isVehicleCard(e.Type) {
				return nil, nil, nil, garageBad("GARAGE_CHANGE_NOT_RESTORABLE", "id", "delete a car from its page", nil)
			}
			changed, err := s.dropFromCollections(r.Context(), tx, idx, map[string]bool{e.AssetID: true}, actor)
			if err != nil {
				return nil, nil, nil, err
			}
			if err := deleteGEntry(r.Context(), tx, e.AssetID, actor, "restore", idx.carOf(e.AssetID)); err != nil {
				return nil, nil, nil, err
			}
			if err := markDeleted(r.Context(), tx, e); err != nil {
				return nil, nil, nil, err
			}
			return changed, []string{e.AssetID}, map[string]any{"deleted": e.AssetID}, nil
		}
		return nil, nil, nil, garageBad("GARAGE_CHANGE_NOT_RESTORABLE", "id", "", nil)
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}

func (s *service) gSlotCreate(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Car  string         `json:"car"`
		Name string         `json:"name"`
		Data map[string]any `json:"data"`
	}
	if err := pluginkit.ReadBody(r, &in, 1<<20); err != nil {
		s.fail(w, err)
		return
	}
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	car := idx.get(in.Car)
	if car == nil || !isVehicleCard(car.Type) {
		s.fail(w, garageMissing("GARAGE_CAR_NOT_FOUND"))
		return
	}
	fam := familyOfCard(car.Type)
	name := fileSafe(in.Name)
	if name == "" || !assetIDOK(strings.ReplaceAll(name, " ", "_")) {
		s.fail(w, garageBad("GARAGE_FIELD_INVALID", "name", "1-128 of A-Z a-z 0-9 _ . : -", nil))
		return
	}
	if cfg.ownerOf(fam.Short, fam.Slots) == "unity" {
		s.fail(w, garageConflict("GARAGE_FIELD_OWNED_BY_UNITY", map[string]any{"field": fam.Slots}))
		return
	}
	actor := consoleActor(r)
	res, err := s.inTx(r.Context(), actor, func(tx *sql.Tx) ([]string, []string, any, error) {
		gt := garageTypes[typeCollection]
		doc := schemaDefaults(gt)
		doc["category"] = idx.findCategory(fam.Category)
		if ferr := overlay(gt, doc, in.Data); ferr != nil {
			return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", ferr.Path, ferr.Reason, ferr.Meta)
		}
		id := newUUID()
		doc["id"] = id
		doc["items"] = []any{}
		if ferr := validateDoc(gt, doc, idx.lookup, nil); ferr != nil {
			return nil, nil, nil, garageBad("GARAGE_FIELD_INVALID", ferr.Path, ferr.Reason, ferr.Meta)
		}
		folder, file := cfg.placeFor(fam, "collection", map[string]string{"car": fileSafe(fam.idOf(car)), "slot": name})
		empty := ""
		if _, err := writeGEntry(r.Context(), tx, writeIn{AssetID: id, Type: typeCollection, Folder: folder, Name: file, SourceGUID: &empty, Data: doc, Actor: actor, Side: "console", CarID: car.AssetID}); err != nil {
			return nil, nil, nil, err
		}
		if _, err := tx.ExecContext(r.Context(), `INSERT INTO pp_garage_sync (asset_id, type, origin, waiting_unity) VALUES ($1,$2,'console',false) ON CONFLICT (asset_id) DO UPDATE SET origin='console', deleted=false, unity_hash='', unity_data=NULL`, id, typeCollection); err != nil {
			return nil, nil, nil, err
		}
		cd := cloneValue(car.Data).(map[string]any)
		cd[fam.Slots] = append(listOf(cd[fam.Slots]), assetRef(id))
		if _, err := writeGEntry(r.Context(), tx, writeIn{AssetID: car.AssetID, Data: cd, Actor: actor, Side: "console", CarID: car.AssetID}); err != nil {
			return nil, nil, nil, err
		}
		return []string{id, car.AssetID}, nil, map[string]any{"assetId": id, "car": car.AssetID}, nil
	})
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, res)
}
