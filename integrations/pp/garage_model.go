package main

import (
	"regexp"
	"sort"
	"strconv"
	"strings"

	"github.com/gofrs/uuid/v5"
)

type slotView struct {
	AssetID   string     `json:"assetId"`
	Name      string     `json:"name"`
	Title     string     `json:"title"`
	Group     string     `json:"group"`
	Selection string     `json:"selection"`
	Empty     string     `json:"empty"`
	Tags      []string   `json:"tags"`
	Items     []string   `json:"items"`
	Fitted    []string   `json:"fitted"`
	Version   int        `json:"version"`
	Folder    string     `json:"folder"`
	FileName  string     `json:"fileName"`
	Parts     []partView `json:"parts,omitempty"`
}

type partView struct {
	AssetID   string             `json:"assetId"`
	Title     string             `json:"title"`
	Key       string             `json:"key"`
	Level     int                `json:"level"`
	Price     int64              `json:"price"`
	Currency  string             `json:"currency"`
	Priced    bool               `json:"priced"`
	Params    map[string]float64 `json:"params"`
	Prereqs   []string           `json:"prereqs"`
	Conflicts int                `json:"incompatible"`
	Tags      []string           `json:"tags"`
	Car       string             `json:"car"`
	Cars      []string           `json:"cars"`
	Slot      string             `json:"slot"`
	SlotTitle string             `json:"slotTitle"`
	SlotID    string             `json:"slotId"`
	Group     string             `json:"group"`
	Fitted    bool               `json:"fitted"`
	Folder    string             `json:"folder"`
	FileName  string             `json:"fileName"`
	Version   int                `json:"version"`
	Cover     string             `json:"cover"`
	Contents  int                `json:"contents"`
	Pending   bool               `json:"pendingPull"`
	Waiting   bool               `json:"waitingUnity"`
	Conflict  bool               `json:"conflict"`
	Origin    string             `json:"origin"`
}

func (x *gIndex) keyOf(v any) string {
	e := x.ref(v)
	if e == nil {
		return ""
	}
	if k := strOf(e.Data["key"]); k != "" {
		return k
	}
	return e.Name
}

func (x *gIndex) slotInfo(coll *gEntry, groups []string) slotView {
	s := slotView{AssetID: coll.AssetID, Title: strOf(coll.Data["title"]), Selection: strOf(coll.Data["selectionType"]), Empty: strOf(coll.Data["emptySupport"]), Tags: []string{}, Items: []string{}, Fitted: []string{}, Version: coll.Version, Folder: coll.Folder, FileName: coll.Name}
	if s.Selection == "" {
		s.Selection = enumName(coll.Data["selectionType"], selections)
	}
	if s.Empty == "" {
		s.Empty = enumName(coll.Data["emptySupport"], emptyTypes)
	}
	for _, tv := range listOf(coll.Data["tags"]) {
		k := x.keyOf(tv)
		if k == "" {
			continue
		}
		s.Tags = append(s.Tags, k)
		if containsFold(groups, k) {
			if s.Group == "" {
				s.Group = k
			}
			continue
		}
		if s.Name == "" {
			s.Name = k
		}
	}
	if s.Name == "" {
		name := strings.TrimSpace(coll.Name)
		if i := strings.LastIndex(name, "_"); i >= 0 {
			name = name[i+1:]
		}
		s.Name = strings.TrimFunc(name, func(r rune) bool { return r < 'A' || (r > 'Z' && r < 'a') || r > 'z' })
	}
	for _, iv := range listOf(coll.Data["items"]) {
		if id := refID(iv); id != "" {
			s.Items = append(s.Items, id)
		}
	}
	return s
}

func levelOf(re *regexp.Regexp, title string, pos int) int {
	if re != nil {
		if m := re.FindStringSubmatch(title); len(m) > 1 {
			if n, err := strconv.Atoi(m[1]); err == nil && n > 0 {
				return n
			}
		}
	}
	if pos > 0 {
		return pos
	}
	return 1
}

func (x *gIndex) partInfo(e *gEntry, re *regexp.Regexp, groups []string) partView {
	p := partView{AssetID: e.AssetID, Title: strOf(e.Data["title"]), Key: strOf(e.Data["key"]), Params: map[string]float64{}, Prereqs: []string{}, Tags: []string{}, Cars: x.partCars[e.AssetID], Folder: e.Folder, FileName: e.Name, Version: e.Version}
	if p.Cars == nil {
		p.Cars = []string{}
	}
	if p.Title == "" {
		p.Title = e.Name
	}
	pos := 0
	if coll := x.slotOf[e.AssetID]; coll != nil {
		s := x.slotInfo(coll, groups)
		p.Slot, p.SlotTitle, p.SlotID, p.Group = s.Name, s.Title, coll.AssetID, s.Group
		for i, it := range s.Items {
			if it == e.AssetID {
				pos = i + 1
			}
		}
		for _, c := range x.carsOf[coll.AssetID] {
			p.Car = c
			break
		}
	}
	if p.Car == "" && len(p.Cars) > 0 {
		p.Car = p.Cars[0]
	}
	p.Level = levelOf(re, p.Title, pos)
	for _, pv := range listOf(e.Data["prices"]) {
		pr := mapOf(pv)
		n, _ := numberOf(pr["amount"])
		p.Price, p.Currency, p.Priced = int64(n), x.keyOfCurrency(pr["currency"]), n > 0
		break
	}
	for _, pv := range listOf(e.Data["parameters"]) {
		pr := mapOf(pv)
		k := x.keyOf(pr["parameter"])
		if k == "" {
			continue
		}
		n, _ := numberOf(pr["value"])
		p.Params[k] += n
	}
	for _, dv := range listOf(e.Data["dependencyUses"]) {
		d := mapOf(dv)
		other := x.ref(d["otherAsset"])
		if enumName(d["type"], depTypes) == "Incompatible" {
			p.Conflicts++
			continue
		}
		if other != nil {
			t := strOf(other.Data["title"])
			if t == "" {
				t = other.Name
			}
			p.Prereqs = append(p.Prereqs, t)
		} else if id := refID(d["otherAsset"]); id != "" {
			p.Prereqs = append(p.Prereqs, id)
		}
	}
	for _, tv := range listOf(e.Data["tags"]) {
		if k := x.keyOf(tv); k != "" {
			p.Tags = append(p.Tags, k)
		}
	}
	for _, cv := range listOf(e.Data["contents"]) {
		c := mapOf(cv)
		p.Contents++
		if p.Cover == "" && (strOf(c["type"]) == "Cover" || strOf(c["type"]) == "Icon") {
			if f := mapOf(c["file"]); f != nil {
				p.Cover = strOf(f["path"])
			}
			if p.Cover == "" {
				p.Cover = strOf(c["url"])
			}
		}
	}
	return p
}

func (x *gIndex) keyOfCurrency(v any) string {
	e := x.ref(v)
	if e == nil {
		return ""
	}
	if k := strOf(e.Data["key"]); k != "" {
		return k
	}
	n := e.Name
	if i := strings.LastIndex(n, "_"); i >= 0 {
		n = n[i+1:]
	}
	return strings.ToLower(n)
}

func (x *gIndex) carSlots(car *gEntry, groups []string) []slotView {
	out := []slotView{}
	fitted := map[string]bool{}
	if a := x.ref(car.Data["activeItems"]); a != nil {
		for _, iv := range listOf(a.Data["items"]) {
			if id := refID(iv); id != "" {
				fitted[id] = true
			}
		}
	}
	for _, cv := range listOf(car.Data["categoryUpgradeCustomizeItems"]) {
		coll := x.ref(cv)
		if coll == nil {
			continue
		}
		s := x.slotInfo(coll, groups)
		for _, it := range s.Items {
			if fitted[it] {
				s.Fitted = append(s.Fitted, it)
			}
		}
		out = append(out, s)
	}
	return out
}

func newUUID() string {
	u, _ := uuid.NewV4()
	return u.String()
}

func newGUID() string {
	return strings.ReplaceAll(newUUID(), "-", "")
}

func sortedKeys(m map[string]bool) []string {
	out := make([]string, 0, len(m))
	for k := range m {
		out = append(out, k)
	}
	sort.Strings(out)
	return out
}

func fileSafe(s string) string {
	b := strings.Builder{}
	for _, r := range strings.TrimSpace(s) {
		if r == '/' || r == '\\' || r == ':' || r == '*' || r == '?' || r == '"' || r == '<' || r == '>' || r == '|' {
			r = '-'
		}
		b.WriteRune(r)
	}
	return b.String()
}
