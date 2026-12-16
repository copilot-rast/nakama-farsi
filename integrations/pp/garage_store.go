package main

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/heroiclabs/nakama/v3/integrations/assets/canon"
	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

type gq interface {
	QueryContext(ctx context.Context, query string, args ...any) (*sql.Rows, error)
	QueryRowContext(ctx context.Context, query string, args ...any) *sql.Row
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
}

type gEntry struct {
	AssetID    string         `json:"assetId"`
	SourceGUID string         `json:"sourceGuid"`
	Type       string         `json:"type"`
	Folder     string         `json:"folder"`
	Name       string         `json:"name"`
	Data       map[string]any `json:"data"`
	Hash       string         `json:"hash"`
	Version    int            `json:"version"`
	UpdatedBy  string         `json:"updatedBy"`
	UpdatedAt  time.Time      `json:"updatedAt"`
}

var allGarageTypes = func() []string {
	out := []string{}
	for t := range garageTypes {
		out = append(out, t)
	}
	sort.Strings(out)
	return out
}()

func scanGEntry(rows *sql.Rows) (*gEntry, error) {
	var e gEntry
	var raw string
	if err := rows.Scan(&e.AssetID, &e.SourceGUID, &e.Type, &e.Folder, &e.Name, &raw, &e.Hash, &e.Version, &e.UpdatedBy, &e.UpdatedAt); err != nil {
		return nil, err
	}
	d, err := decodeDoc([]byte(raw))
	if err != nil {
		return nil, err
	}
	e.Data = d
	return &e, nil
}

const gEntryCols = `asset_id, source_guid, type, folder, name, data::text, hash, version, updated_by, updated_at`

func loadGEntry(ctx context.Context, q gq, id string, lock bool) (*gEntry, error) {
	query := `SELECT ` + gEntryCols + ` FROM assets_entry WHERE asset_id=$1`
	if lock {
		query += ` FOR UPDATE`
	}
	rows, err := q.QueryContext(ctx, query, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	if !rows.Next() {
		return nil, rows.Err()
	}
	return scanGEntry(rows)
}

type gIndex struct {
	sig      string
	entries  map[string]*gEntry
	byType   map[string][]*gEntry
	carsOf   map[string][]string
	slotOf   map[string]*gEntry
	partCars map[string][]string
	guid     map[string]string
}

func (x *gIndex) get(id string) *gEntry { return x.entries[id] }

func (x *gIndex) ref(v any) *gEntry {
	if id := refID(v); id != "" {
		return x.entries[id]
	}
	if m, ok := v.(map[string]any); ok {
		if key, ok := m["$object"].(string); ok {
			g, _, _ := strings.Cut(key, ":")
			if id, ok := x.guid[g]; ok {
				return x.entries[id]
			}
		}
	}
	return nil
}

func (x *gIndex) lookup(id string) (string, bool) {
	if e := x.entries[id]; e != nil {
		return e.Type, true
	}
	return "", false
}

type indexCache struct {
	mu     sync.Mutex
	build  sync.Mutex
	idx    *gIndex
	builds int
}

func (c *indexCache) fresh(sig string) *gIndex {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.idx != nil && c.idx.sig == sig {
		return c.idx
	}
	return nil
}

var garageIndexCache = &indexCache{}

func (s *service) garageIndex(ctx context.Context, q gq) (*gIndex, error) {
	var n int
	var at sql.NullTime
	var vs sql.NullInt64
	if err := q.QueryRowContext(ctx, `SELECT count(*), max(updated_at), sum(version) FROM assets_entry WHERE type = ANY($1)`, allGarageTypes).Scan(&n, &at, &vs); err != nil {
		return nil, err
	}
	sig := strings.Join([]string{strconvI(n), at.Time.UTC().Format(time.RFC3339Nano), strconvI(int(vs.Int64))}, "|")
	if _, isTx := q.(*sql.Tx); !isTx {
		if idx := garageIndexCache.fresh(sig); idx != nil {
			return idx, nil
		}
		garageIndexCache.build.Lock()
		defer garageIndexCache.build.Unlock()
		if idx := garageIndexCache.fresh(sig); idx != nil {
			return idx, nil
		}
	}
	rows, err := q.QueryContext(ctx, `SELECT `+gEntryCols+` FROM assets_entry WHERE type = ANY($1) ORDER BY asset_id`, allGarageTypes)
	if err != nil {
		return nil, err
	}
	idx := &gIndex{sig: sig, entries: map[string]*gEntry{}, byType: map[string][]*gEntry{}, carsOf: map[string][]string{}, slotOf: map[string]*gEntry{}, partCars: map[string][]string{}, guid: map[string]string{}}
	for rows.Next() {
		e, err := scanGEntry(rows)
		if err != nil {
			rows.Close()
			return nil, err
		}
		idx.entries[e.AssetID] = e
		idx.byType[e.Type] = append(idx.byType[e.Type], e)
		if e.SourceGUID != "" {
			idx.guid[e.SourceGUID] = e.AssetID
		}
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}
	idx.link()
	if _, isTx := q.(*sql.Tx); !isTx {
		garageIndexCache.mu.Lock()
		garageIndexCache.idx = idx
		garageIndexCache.builds++
		garageIndexCache.mu.Unlock()
	}
	return idx, nil
}

func strconvI(i int) string { return strconv.Itoa(i) }

func (x *gIndex) addOwner(asset, car string) {
	if asset == "" {
		return
	}
	for _, c := range x.carsOf[asset] {
		if c == car {
			return
		}
	}
	x.carsOf[asset] = append(x.carsOf[asset], car)
}

func (x *gIndex) link() {
	for _, fam := range garageFamilies {
		x.linkFamily(fam)
	}
	x.linkStory()
	for asset, cars := range x.carsOf {
		if e := x.entries[asset]; e != nil && e.Type == typeAssetCard {
			x.partCars[asset] = cars
		}
	}
	x.linkPOI()
	x.linkDialogue()
	x.linkEnvironment()
	x.linkAI()
	x.linkShooting()
	x.linkEffects()
	x.linkUI()
	x.linkCore()
}

func (x *gIndex) linkFamily(fam *garageFamily) {
	for _, car := range x.byType[fam.Card] {
		id := car.AssetID
		x.addOwner(id, id)
		if st := x.ref(car.Data[fam.Settings]); st != nil {
			x.addOwner(st.AssetID, id)
			for _, sub := range fam.Subs {
				if p := x.ref(st.Data[sub.Field]); p != nil {
					x.addOwner(p.AssetID, id)
				}
			}
		}
		if fam.Service != "" {
			if sv := x.ref(car.Data[fam.Service]); sv != nil {
				x.addOwner(sv.AssetID, id)
			}
		}
		for _, f := range []string{fam.Active, fam.Bought} {
			if c := x.ref(car.Data[f]); c != nil {
				x.addOwner(c.AssetID, id)
			}
		}
		for _, cv := range listOf(car.Data[fam.Slots]) {
			coll := x.ref(cv)
			if coll == nil {
				continue
			}
			x.addOwner(coll.AssetID, id)
			for _, iv := range listOf(coll.Data["items"]) {
				if p := x.ref(iv); p != nil {
					x.addOwner(p.AssetID, id)
					if x.slotOf[p.AssetID] == nil {
						x.slotOf[p.AssetID] = coll
					}
				}
			}
		}
		if c := x.ref(car.Data[fam.Active]); c != nil {
			for _, iv := range listOf(c.Data["items"]) {
				if p := x.ref(iv); p != nil {
					x.addOwner(p.AssetID, id)
				}
			}
		}
	}
}

func (x *gIndex) carOf(asset string) string {
	if cs := x.carsOf[asset]; len(cs) == 1 {
		return cs[0]
	}
	return ""
}

func (x *gIndex) carAssets(car string) []string {
	out := []string{}
	for a, cs := range x.carsOf {
		for _, c := range cs {
			if c == car {
				out = append(out, a)
			}
		}
	}
	sort.Strings(out)
	return out
}

type writeIn struct {
	AssetID     string
	Type        string
	Folder      string
	Name        string
	SourceGUID  *string
	Data        map[string]any
	BaseVersion *int
	Actor       string
	Side        string
	CarID       string
	RestoredOf  *int64
}

type writeOut struct {
	Action  string        `json:"action"`
	Version int           `json:"version"`
	Hash    string        `json:"hash"`
	Changes []fieldChange `json:"changes"`
	prev    *gEntry
}

type fieldChange struct {
	Field string `json:"field"`
	Old   any    `json:"old"`
	New   any    `json:"new"`
}

func garageConflict(code string, meta map[string]any) error {
	return &pluginkit.ConsoleError{Status: http.StatusConflict, Code: code, Meta: meta}
}

func garageBad(code, field, msg string, meta map[string]any) error {
	return &pluginkit.ConsoleError{Status: http.StatusBadRequest, Code: code, Field: field, Message: msg, Meta: meta}
}

func garageMissing(code string) error {
	return &pluginkit.ConsoleError{Status: http.StatusNotFound, Code: code}
}

func writeGEntry(ctx context.Context, tx gq, in writeIn) (writeOut, error) {
	cur, err := loadGEntry(ctx, tx, in.AssetID, true)
	if err != nil {
		return writeOut{}, err
	}
	if cur != nil && in.BaseVersion != nil && *in.BaseVersion != cur.Version {
		return writeOut{}, garageConflict("GARAGE_VERSION_CHANGED", map[string]any{"assetId": in.AssetID, "version": cur.Version, "baseVersion": *in.BaseVersion})
	}
	if cur == nil && in.BaseVersion != nil && *in.BaseVersion > 0 {
		return writeOut{}, garageConflict("GARAGE_VERSION_CHANGED", map[string]any{"assetId": in.AssetID, "version": nil, "baseVersion": *in.BaseVersion})
	}
	raw := encodeJSON(in.Data)
	doc, err := canon.Parse(raw)
	if err != nil {
		return writeOut{}, garageBad("GARAGE_INVALID", "data", err.Error(), nil)
	}
	if len(doc.Compact) > 1<<20 {
		return writeOut{}, garageBad("GARAGE_TOO_LARGE", "data", "", map[string]any{"max": 1 << 20})
	}
	typ, folder, name, guid := in.Type, in.Folder, in.Name, ""
	if cur != nil {
		if typ == "" {
			typ = cur.Type
		}
		if folder == "" {
			folder = cur.Folder
		}
		if name == "" {
			name = cur.Name
		}
		guid = cur.SourceGUID
	}
	if in.SourceGUID != nil {
		guid = *in.SourceGUID
	}
	if name == "" {
		name = in.AssetID
	}
	out := writeOut{Hash: doc.Hash, Changes: []fieldChange{}, prev: cur}
	if cur != nil && cur.Hash == doc.Hash && cur.Folder == folder && cur.Name == name && cur.Type == typ && cur.SourceGUID == guid {
		out.Action, out.Version = "unchanged", cur.Version
		return out, nil
	}
	action := "updated"
	if in.RestoredOf != nil {
		action = "restored"
	}
	if cur != nil {
		out.Version = cur.Version + 1
		if _, err := tx.ExecContext(ctx, `UPDATE assets_entry SET source_guid=$2, type=$3, folder=$4, name=$5, data=$6, hash=$7, size_bytes=$8, version=$9, updated_by=$10, updated_at=now() WHERE asset_id=$1`,
			in.AssetID, guid, typ, folder, name, string(doc.Compact), doc.Hash, len(doc.Compact), out.Version, in.Actor); err != nil {
			return writeOut{}, err
		}
	} else {
		action = "created"
		if err := tx.QueryRowContext(ctx, `SELECT coalesce(max(version), 0) + 1 FROM assets_entry_history WHERE asset_id=$1`, in.AssetID).Scan(&out.Version); err != nil {
			return writeOut{}, err
		}
		if _, err := tx.ExecContext(ctx, `INSERT INTO assets_entry (asset_id, source_guid, type, folder, name, data, hash, size_bytes, version, updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
			in.AssetID, guid, typ, folder, name, string(doc.Compact), doc.Hash, len(doc.Compact), out.Version, in.Actor); err != nil {
			return writeOut{}, err
		}
	}
	out.Action = action
	if _, err := tx.ExecContext(ctx, `INSERT INTO assets_entry_history (asset_id, version, action, source_guid, type, folder, name, data, hash, size_bytes, restored_from, actor) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NULL,$11)`,
		in.AssetID, out.Version, action, guid, typ, folder, name, string(doc.Compact), doc.Hash, len(doc.Compact), in.Actor); err != nil {
		return writeOut{}, err
	}
	gt := garageTypes[typ]
	side := in.Side
	if side == "" {
		side = "console"
	}
	if cur == nil {
		if err := logChange(ctx, tx, in, typ, name, "*", nil, nil, side, "created", out.Version); err != nil {
			return writeOut{}, err
		}
		return out, nil
	}
	for _, d := range diffDocs(gt, cur.Data, in.Data) {
		out.Changes = append(out.Changes, fieldChange{Field: d.Path, Old: d.Old, New: d.New})
		if err := logChange(ctx, tx, in, typ, name, d.Path, d.Old, d.New, side, "updated", out.Version); err != nil {
			return writeOut{}, err
		}
	}
	return out, nil
}

func jsonOrNull(v any) any {
	if v == nil {
		return nil
	}
	return string(encodeJSON(v))
}

func logChange(ctx context.Context, tx gq, in writeIn, typ, name, field string, old, nw any, side, action string, version int) error {
	_, err := tx.ExecContext(ctx, `INSERT INTO pp_garage_change (asset_id, car_id, type, name, field, old_value, new_value, side, action, actor, version, restored_from) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11,$12)`,
		in.AssetID, in.CarID, typ, name, field, jsonOrNull(old), jsonOrNull(nw), side, action, in.Actor, version, in.RestoredOf)
	return err
}

func deleteGEntry(ctx context.Context, tx gq, id, actor, side, car string) error {
	cur, err := loadGEntry(ctx, tx, id, true)
	if err != nil {
		return err
	}
	if cur == nil {
		return nil
	}
	if _, err := tx.ExecContext(ctx, `WITH d AS (DELETE FROM assets_entry WHERE asset_id=$1 RETURNING *)
		INSERT INTO assets_entry_history (asset_id, version, action, source_guid, type, folder, name, data, hash, size_bytes, actor)
		SELECT asset_id, version, 'deleted', source_guid, type, folder, name, data, hash, size_bytes, $2 FROM d`, id, actor); err != nil {
		return err
	}
	if err := logChange(ctx, tx, writeIn{AssetID: id, CarID: car, Actor: actor}, cur.Type, cur.Name, "*", cur.Data, nil, side, "deleted", cur.Version); err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, `UPDATE pp_garage_sync SET deleted=true WHERE asset_id=$1`, id)
	return err
}

func (s *service) garageRoute(ctx context.Context, tx *sql.Tx, changed, deleted []string, actor string) (*itemkinds.RunOut, error) {
	if len(itemkinds.List()) == 0 || (len(changed) == 0 && len(deleted) == 0) {
		return nil, nil
	}
	res, err := itemkinds.Run(ctx, tx, itemkinds.Load(ctx, s.db), itemkinds.RunInput{Changed: changed, Deleted: deleted, Actor: actor, Source: "push"})
	var rej *itemkinds.RejectError
	if errors.As(err, &rej) {
		return nil, garageConflict(rej.Code, map[string]any{"detail": rej.Detail, "rows": rej.Rows})
	}
	if err != nil {
		return nil, err
	}
	if !res.Enabled {
		return nil, nil
	}
	return &res, nil
}

func (s *service) garageSaveRun(ctx context.Context, actor string, run *itemkinds.RunOut) {
	if run != nil {
		itemkinds.SaveRun(ctx, s.db, itemkinds.Load(ctx, s.db), "push", actor, run)
	}
}

type syncRow struct {
	AssetID      string
	UnityHash    string
	UnityData    map[string]any
	HasData      bool
	UnityVersion int
	UnityAt      *time.Time
	UnityActor   string
	PulledAt     *time.Time
	Origin       string
	Waiting      bool
	Deleted      bool
}

func loadSync(ctx context.Context, q gq, ids []string) (map[string]*syncRow, error) {
	out := map[string]*syncRow{}
	if len(ids) == 0 {
		return out, nil
	}
	rows, err := q.QueryContext(ctx, `SELECT asset_id, unity_hash, coalesce(unity_data::text,''), unity_version, unity_at, unity_actor, pulled_at, origin, waiting_unity, deleted FROM pp_garage_sync WHERE asset_id = ANY($1)`, ids)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var r syncRow
		var raw string
		var ua, pa sql.NullTime
		if err := rows.Scan(&r.AssetID, &r.UnityHash, &raw, &r.UnityVersion, &ua, &r.UnityActor, &pa, &r.Origin, &r.Waiting, &r.Deleted); err != nil {
			return nil, err
		}
		if raw != "" {
			if d, err := decodeDoc([]byte(raw)); err == nil {
				r.UnityData, r.HasData = d, true
			}
		}
		if ua.Valid {
			t := ua.Time
			r.UnityAt = &t
		}
		if pa.Valid {
			t := pa.Time
			r.PulledAt = &t
		}
		out[r.AssetID] = &r
	}
	return out, rows.Err()
}

func loadAllSync(ctx context.Context, q gq) (map[string]*syncRow, error) {
	rows, err := q.QueryContext(ctx, `SELECT asset_id FROM pp_garage_sync`)
	if err != nil {
		return nil, err
	}
	ids := []string{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return nil, err
		}
		ids = append(ids, id)
	}
	rows.Close()
	return loadSync(ctx, q, ids)
}

func setUnityState(ctx context.Context, tx gq, id, typ string, data map[string]any, version int, actor string, pulled bool) error {
	raw := encodeJSON(data)
	h, err := canon.Hash(raw)
	if err != nil {
		return err
	}
	pulledAt := "NULL"
	if pulled {
		pulledAt = "now()"
	}
	_, err = tx.ExecContext(ctx, `INSERT INTO pp_garage_sync (asset_id, type, unity_hash, unity_data, unity_version, unity_at, unity_actor, pulled_at) VALUES ($1,$2,$3,$4::jsonb,$5,now(),$6,`+pulledAt+`)
		ON CONFLICT (asset_id) DO UPDATE SET type=EXCLUDED.type, unity_hash=EXCLUDED.unity_hash, unity_data=EXCLUDED.unity_data, unity_version=EXCLUDED.unity_version,
		unity_at=CASE WHEN `+pulledAt+` IS NULL THEN now() ELSE pp_garage_sync.unity_at END, unity_actor=CASE WHEN `+pulledAt+` IS NULL THEN EXCLUDED.unity_actor ELSE pp_garage_sync.unity_actor END,
		pulled_at=coalesce(EXCLUDED.pulled_at, pp_garage_sync.pulled_at), deleted=false`, id, typ, h, string(raw), version, actor)
	return err
}

var garageTrim struct {
	sync.Mutex
	at time.Time
}

func (s *service) garageTrimHistory(ctx context.Context) {
	garageTrim.Lock()
	due := time.Since(garageTrim.at) > time.Hour
	if due {
		garageTrim.at = time.Now()
	}
	garageTrim.Unlock()
	if !due {
		return
	}
	days := s.garageSettings(ctx).HistoryKeepDays
	if days <= 0 {
		return
	}
	_, _ = s.db.ExecContext(ctx, `DELETE FROM pp_garage_change WHERE created_at < now() - make_interval(days => $1)`, days)
	_, _ = s.db.ExecContext(ctx, `DELETE FROM pp_garage_conflict WHERE status <> 'open' AND resolved_at < now() - make_interval(days => $1)`, days)
}

var garageReconcileMu sync.Mutex

func (s *service) garageReconcile(ctx context.Context) error {
	garageReconcileMu.Lock()
	defer garageReconcileMu.Unlock()
	return s.garageReconcileLocked(ctx)
}

func (s *service) garageReconcileIfIdle(ctx context.Context) error {
	if !garageReconcileMu.TryLock() {
		return nil
	}
	defer garageReconcileMu.Unlock()
	return s.garageReconcileLocked(ctx)
}

func (s *service) garageReconcileLocked(ctx context.Context) error {
	s.garageTrimHistory(ctx)
	rows, err := s.db.QueryContext(ctx, `SELECT e.asset_id FROM assets_entry e LEFT JOIN pp_garage_sync g ON g.asset_id=e.asset_id
		WHERE e.type = ANY($1) AND e.updated_by LIKE 'editor:%' AND (g.asset_id IS NULL OR g.unity_hash <> e.hash) LIMIT 5000`, allGarageTypes)
	if err != nil {
		return err
	}
	ids := []string{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return err
		}
		ids = append(ids, id)
	}
	rows.Close()
	if len(ids) == 0 {
		return nil
	}
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	syncs, err := loadSync(ctx, tx, ids)
	if err != nil {
		return err
	}
	idx, err := s.garageIndex(ctx, tx)
	if err != nil {
		return err
	}
	for _, id := range ids {
		e := idx.get(id)
		if e == nil {
			continue
		}
		if sr := syncs[id]; sr != nil && sr.HasData {
			gt := garageTypes[e.Type]
			for _, d := range diffDocs(gt, sr.UnityData, e.Data) {
				if err := logChange(ctx, tx, writeIn{AssetID: id, CarID: idx.carOf(id), Actor: e.UpdatedBy}, e.Type, e.Name, d.Path, d.Old, d.New, "unity", "updated", e.Version); err != nil {
					return err
				}
			}
		}
		if err := setUnityState(ctx, tx, id, e.Type, e.Data, e.Version, e.UpdatedBy, false); err != nil {
			return err
		}
		if err := s.clearWaiting(ctx, tx, idx, e); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (s *service) clearWaiting(ctx context.Context, tx gq, idx *gIndex, e *gEntry) error {
	if fam := familyOfCard(e.Type); fam != nil {
		need := s.garageSettings(ctx).ShowNeedsModel
		if need {
			st := idx.ref(e.Data[fam.Settings])
			if st == nil || st.Data[fam.Model] == nil {
				return nil
			}
		}
	}
	_, err := tx.ExecContext(ctx, `UPDATE pp_garage_sync SET waiting_unity=false WHERE asset_id=$1 AND waiting_unity`, e.AssetID)
	return err
}

func pendingPull(e *gEntry, sr *syncRow) bool {
	if sr == nil {
		return !strings.HasPrefix(e.UpdatedBy, "editor:")
	}
	if !sr.HasData {
		return true
	}
	return !sameDoc(garageTypes[e.Type], sr.UnityData, e.Data)
}
