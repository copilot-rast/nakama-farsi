package main

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const typeDialogue = "Missions.MissionDialogueCard"

var dialogueFamily = garageFamily{Key: "dialogue", Short: "MissionDialogueCard", Label: txt("گفت‌وگو", "Dialogue"), Types: []string{typeDialogue}}

var dialogueTypes = []string{"Scheduled", "Intro", "Triggered", "SeenState", "FirstTimeSeenState", "EscapeState", "MissionComplete", "MissionFailed", "Gethit", "DoHit",
	"TimeAlmostUp", "FreeRideOffered", "FreeRideStarted", "DoShoot", "GetShot", "EscortUnderAttack", "EscortHostilesClose", "EscortTooFar", "GunReload", "POI", "WeatherFreeRide", "WeatherMission"}
var dialogueTypeValues = []int64{0, 8, 7, 1, 16, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 17, 15, 18, 19, 20, 21}
var dialogueCharacters = []string{"Arash", "Farhad", "Shahin", "Sepehr", "Omid", "Comander", "Dispatcher", "other"}
var weatherTypes = []string{"Clear", "Rain", "Snow", "Mist", "Cloudy", "Storm", "Dust"}
var weatherTypeValues = []int64{0, 10, 20, 30, 40, 50, 60}

var dialogueLines = backingName("Lines")
var dialogueLineText = backingName("Decription")
var dialogueLineWho = backingName("CharactorName")
var dialogueLineClip = backingName("Clip")
var dialogueLinePic = backingName("SpriteImage")
var dialogueLineClipRef = backingName("ClipRef")
var dialogueLineImageRef = backingName("ImageRef")

func dialogueCardType() gType {
	return gType{Type: typeDialogue, Short: "MissionDialogueCard", Label: txt("کارت گفت‌وگو", "Dialogue card"),
		Sections: []gSection{{"when", txt("نوع گفت‌وگو", "Dialogue type")}, {"lines", txt("جمله‌ها", "Lines")}, {"schedule", txt("زمان پخش", "Play time")}, {"timeup", txt("هشدار پایان وقت", "Time warning")},
			{"trigger", txt("نقطهٔ شروع", "Trigger point")}, {"poi", txt("مکان ویژه", "Point of interest")}, {"weather", txt("آب‌وهوا", "Weather")}, {"repeat", txt("تکرار", "Repeat")}},
		Fields: []gField{
			fld(backingName("Type"), "enum", "پخش در", "Plays on", fsec("when"), fopts(dialogueTypes...), fvals(dialogueTypeValues...), funity("MissionDialogueType"), fdef("Scheduled")),
			fld("time", "float", "زمان پخش (ثانیه از شروع)", "Plays at (s from start)", fsec("schedule"), fmin(0), fdef(0.0)),
			fld("remainingTimeShare", "float", "سهم زمان باقی‌مانده", "Remaining time share", fsec("timeup"), frange(0.01, 0.5), fdef(0.1), fhint("مثلاً ۰٫۱ یعنی ده درصد آخر وقت", "0.1 means the last tenth of the time")),
			fld(dialogueLines, "list", "جمله‌ها", "Lines", fsec("lines"), funity("DialogueLineCard[]"), fof(fld("", "struct", "جمله", "Line", funity("DialogueLineCard"), ffields(
				fld(dialogueLineWho, "enum", "گوینده", "Speaker", fopts(dialogueCharacters...), funity("Characters"), fdef("Arash")),
				fld(dialogueLineText, "text", "متن", "Text"),
				fld(dialogueLineClipRef, "address", "صدا", "Audio", funity("AssetReferenceT<AudioClip>"), fasset("AudioClip")),
				fld(dialogueLineImageRef, "address", "تصویر", "Picture", funity("AssetReferenceTexture2D"), fasset("Texture2D")),
				fld(dialogueLineClip, "object", "صدای قدیمی", "Old audio", funity("AudioClip")),
				fld(dialogueLinePic, "object", "تصویر قدیمی", "Old picture", funity("Texture2D")),
				fld("duaration", "float", "مدت بدون صدا (ثانیه)", "Duration without audio (s)", fmin(0), fdef(3.0)),
			)))),
			sceneRef("triggerLocationRef", "نقطهٔ شروع در صحنه", "Trigger point in the scene", "trigger"),
			fld("triggerDistance", "float", "فاصلهٔ شروع (متر)", "Trigger distance (m)", fsec("trigger"), fmin(0), fdef(20.0)),
			fld("repeatAfterMin", "float", "کمترین مکث تا تکرار (ثانیه)", "Shortest wait to repeat (s)", fsec("repeat"), fmin(0), fdef(0.0), fhint("هر دو صفر یعنی یک بار در هر تلاش", "Both zero plays once per attempt")),
			fld("repeatAfterMax", "float", "بیشترین مکث تا تکرار (ثانیه)", "Longest wait to repeat (s)", fsec("repeat"), fmin(0), fdef(0.0)),
			fld("poiType", "enum", "نوع مکان ویژه", "POI type", fsec("poi"), fopts(poiTypes...), funity("POIType"), fdef("PoliceStation"), fhint("وقتی بازیکن در گشت آزاد به مکانی از این نوع برسد", "When the player reaches a place of this type in free ride")),
			fld("weatherType", "enum", "آب‌وهوا", "Weather", fsec("weather"), fopts(weatherTypes...), fvals(weatherTypeValues...), funity("WeatherType"), fdef("Clear"), fhint("تا وقتی این آب‌وهوا روی صفحه است", "While this weather is on screen")),
		}}
}

func (x *gIndex) linkDialogue() {
	for _, d := range x.byType[typeDialogue] {
		x.addOwner(d.AssetID, d.AssetID)
	}
}

type dialogueMedia struct {
	Platform string `json:"platform"`
	PackID   string `json:"packId"`
	Version  string `json:"version"`
	Count    int    `json:"addresses"`
	address  map[string]bool
	guid     map[string]bool
}

func (s *service) dialogueMediaPack(ctx context.Context) (*dialogueMedia, error) {
	m := &dialogueMedia{address: map[string]bool{}, guid: map[string]bool{}}
	err := s.db.QueryRowContext(ctx, `SELECT id::text, platform, version FROM assets_pack WHERE active AND status='ready'
		ORDER BY (platform='Android') DESC, platform, activated_at DESC NULLS LAST, created_at DESC LIMIT 1`).Scan(&m.PackID, &m.Platform, &m.Version)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	rows, err := s.db.QueryContext(ctx, `SELECT address, guid FROM assets_pack_address WHERE pack_id=$1`, m.PackID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var a, g string
		if err := rows.Scan(&a, &g); err != nil {
			return nil, err
		}
		m.address[a] = true
		if g != "" {
			m.guid[g] = true
		}
		m.Count++
	}
	return m, rows.Err()
}

func (m *dialogueMedia) has(ref map[string]any) bool {
	if a := strOf(ref["address"]); a != "" {
		return m.address[a]
	}
	return m.guid[strings.ToLower(strOf(ref["guid"]))]
}

func addressRef(v any) map[string]any {
	m := mapOf(v)
	if m == nil || (strOf(m["address"]) == "" && strOf(m["guid"]) == "" && strOf(m["m_AssetGUID"]) == "") {
		return nil
	}
	return m
}

func lineVoiced(m map[string]any) bool {
	return addressRef(m[dialogueLineClipRef]) != nil || mapOf(m[dialogueLineClip]) != nil
}

func dialogueProblems(d *gEntry, media *dialogueMedia) []string {
	out := []string{}
	t := strOf(d.Data[backingName("Type")])
	lines := listOf(d.Data[dialogueLines])
	if len(lines) == 0 {
		out = append(out, "noLines")
	}
	empty, refs, missing := false, false, false
	for _, l := range lines {
		m := mapOf(l)
		if strings.TrimSpace(strOf(m[dialogueLineText])) == "" && !lineVoiced(m) {
			empty = true
		}
		for _, k := range []string{dialogueLineClipRef, dialogueLineImageRef} {
			if r := addressRef(m[k]); r != nil {
				refs = true
				if media != nil && !media.has(r) {
					missing = true
				}
			}
		}
	}
	if empty {
		out = append(out, "emptyLine")
	}
	if refs && media == nil {
		out = append(out, "noPack")
	}
	if missing {
		out = append(out, "missingAddress")
	}
	if t == "Triggered" && sceneID(d.Data["triggerLocationRef"]) == "" {
		out = append(out, "trigger")
	}
	lo, _ := numberOf(d.Data["repeatAfterMin"])
	hi, _ := numberOf(d.Data["repeatAfterMax"])
	if lo > hi {
		out = append(out, "repeat")
	}
	return out
}

func (s *service) stateFn(ctx context.Context, idx *gIndex) (func([]string) storyState, error) {
	syncs, err := loadAllSync(ctx, s.db)
	if err != nil {
		return nil, err
	}
	conflicts, err := loadConflicts(ctx, s.db, `status='open'`)
	if err != nil {
		return nil, err
	}
	holds := holdMap(conflicts)
	confBy := map[string]int{}
	for _, c := range conflicts {
		confBy[c.AssetID]++
	}
	return func(ids []string) storyState {
		st := storyState{State: "synced"}
		for _, a := range ids {
			e := idx.get(a)
			if e == nil {
				continue
			}
			st.Conflicts += confBy[a]
			if sr := syncs[a]; !(sr == nil && strings.HasPrefix(e.UpdatedBy, "editor:")) && len(pendingFields(e, sr, holds[a])) > 0 {
				st.Pending++
			}
		}
		if st.Conflicts > 0 {
			st.State = "conflict"
		} else if st.Pending > 0 {
			st.State = "pending"
		}
		return st
	}, nil
}

type dialogueUse struct {
	AssetID   string `json:"assetId"`
	Name      string `json:"name"`
	Level     string `json:"level"`
	LevelName string `json:"levelName"`
}

func dialogueUses(idx *gIndex) map[string][]dialogueUse {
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
		u := dialogueUse{AssetID: m.AssetID, Name: firstOf(strings.TrimSpace(strOf(m.Data["MissionId"])), m.Name)}
		if l := levelOf[m.AssetID]; l != nil {
			u.Level, u.LevelName = l.AssetID, firstOf(strings.TrimSpace(strOf(l.Data["displayName"])), strOf(l.Data["id"]))
		}
		seen := map[string]bool{}
		for _, v := range listOf(m.Data["Dialogues"]) {
			if d := idx.ref(v); d != nil && d.Type == typeDialogue && !seen[d.AssetID] {
				seen[d.AssetID] = true
				out[d.AssetID] = append(out[d.AssetID], u)
			}
		}
	}
	return out
}

type dialogueItem struct {
	AssetID    string        `json:"assetId"`
	Name       string        `json:"name"`
	Folder     string        `json:"folder"`
	Type       string        `json:"type"`
	Lines      int           `json:"lines"`
	Voiced     int           `json:"voiced"`
	First      string        `json:"first"`
	FirstBy    string        `json:"firstBy"`
	Characters []string      `json:"characters"`
	Uses       []dialogueUse `json:"uses"`
	Problems   []string      `json:"problems"`
	storyState
}

func (s *service) gDialogues(w http.ResponseWriter, r *http.Request) {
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
	media, err := s.dialogueMediaPack(r.Context())
	if err != nil {
		s.fail(w, err)
		return
	}
	uses := dialogueUses(idx)
	items := []dialogueItem{}
	types := map[string]int{}
	stats := map[string]int{"dialogues": 0, "lines": 0, "voiced": 0, "unused": 0, "problems": 0, "pending": 0, "conflicts": 0}
	for _, d := range idx.byType[typeDialogue] {
		it := dialogueItem{AssetID: d.AssetID, Name: d.Name, Folder: d.Folder, Type: firstOf(strOf(d.Data[backingName("Type")]), "Scheduled"), Characters: []string{},
			Uses: uses[d.AssetID], Problems: dialogueProblems(d, media), storyState: stateOf([]string{d.AssetID})}
		if it.Uses == nil {
			it.Uses = []dialogueUse{}
		}
		who := map[string]bool{}
		for _, l := range listOf(d.Data[dialogueLines]) {
			m := mapOf(l)
			it.Lines++
			if lineVoiced(m) {
				it.Voiced++
			}
			c := strOf(m[dialogueLineWho])
			if c != "" && !who[c] {
				who[c] = true
				it.Characters = append(it.Characters, c)
			}
			if it.First == "" {
				it.First, it.FirstBy = strings.TrimSpace(strOf(m[dialogueLineText])), c
			}
		}
		types[it.Type]++
		stats["dialogues"]++
		stats["lines"] += it.Lines
		stats["voiced"] += it.Voiced
		if len(it.Uses) == 0 {
			stats["unused"]++
		}
		if len(it.Problems) > 0 {
			stats["problems"]++
		}
		stats["pending"] += it.Pending
		stats["conflicts"] += it.Conflicts
		items = append(items, it)
	}
	sort.SliceStable(items, func(i, j int) bool {
		if items[i].Folder != items[j].Folder {
			return naturalLess(items[i].Folder, items[j].Folder)
		}
		return naturalLess(items[i].Name, items[j].Name)
	})
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"dialogues": items, "types": types, "allTypes": dialogueTypes, "characters": dialogueCharacters, "stats": stats, "media": media})
}

func naturalLess(a, b string) bool {
	i, j := 0, 0
	for i < len(a) && j < len(b) {
		ca, cb := a[i], b[j]
		if ca >= '0' && ca <= '9' && cb >= '0' && cb <= '9' {
			si, sj := i, j
			for i < len(a) && a[i] >= '0' && a[i] <= '9' {
				i++
			}
			for j < len(b) && b[j] >= '0' && b[j] <= '9' {
				j++
			}
			na, nb := strings.TrimLeft(a[si:i], "0"), strings.TrimLeft(b[sj:j], "0")
			if len(na) != len(nb) {
				return len(na) < len(nb)
			}
			if na != nb {
				return na < nb
			}
			continue
		}
		if ca != cb {
			return ca < cb
		}
		i++
		j++
	}
	return len(a)-i < len(b)-j
}

func (s *service) gDialogue(w http.ResponseWriter, r *http.Request) {
	idx, cfg, err := s.gPrep(r)
	if err != nil {
		s.fail(w, err)
		return
	}
	d := idx.get(pluginkit.PathVar(r, "id"))
	if d == nil || d.Type != typeDialogue {
		s.fail(w, garageMissing("GARAGE_ENTRY_NOT_FOUND"))
		return
	}
	ids := []string{d.AssetID}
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
	media, err := s.dialogueMediaPack(r.Context())
	if err != nil {
		s.fail(w, err)
		return
	}
	uses := dialogueUses(idx)[d.AssetID]
	if uses == nil {
		uses = []dialogueUse{}
	}
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"family": dialogueFamily.Key, "card": s.viewOf(d, syncs[d.AssetID], conf, cfg), "uses": uses,
		"problems": dialogueProblems(d, media), "conflicts": conf, "media": media})
}
