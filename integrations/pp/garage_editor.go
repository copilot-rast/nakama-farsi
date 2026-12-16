package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"net/http"
	"sort"
	"strings"

	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/integrations/assets/canon"
	"github.com/heroiclabs/nakama/v3/integrations/devkit/apikey"
	"github.com/heroiclabs/nakama/v3/internal/pluginkit"
)

const (
	editorPrefix     = "/v2/pp/garage/editor"
	garageScopeRead  = "assets:read"
	garageScopeWrite = "assets:write"
)

func (s *service) registerGarageEditor(initializer runtime.Initializer) error {
	routes := []struct {
		path, method, scope string
		h                   func(http.ResponseWriter, *http.Request, *apikey.Key)
	}{
		{editorPrefix + "/schema", http.MethodGet, garageScopeRead, s.editorSchema},
		{editorPrefix + "/pull", http.MethodGet, garageScopeRead, s.editorPull},
		{editorPrefix + "/ack", http.MethodPost, garageScopeWrite, s.editorAck},
		{editorPrefix + "/push", http.MethodPost, garageScopeWrite, s.editorPushHTTP},
	}
	for _, r := range routes {
		if err := initializer.RegisterHttp(r.path, apikey.Require(s.db, r.scope, r.h), r.method); err != nil {
			return err
		}
	}
	return nil
}

func editorActor(key *apikey.Key) string {
	if key == nil {
		return "unity-sync"
	}
	return "unity-sync:" + key.Name
}

func (s *service) editorSchema(w http.ResponseWriter, r *http.Request, _ *apikey.Key) {
	cfg := s.garageSettings(r.Context())
	pluginkit.WriteJSON(w, http.StatusOK, map[string]any{"types": garageTypeList(), "owners": cfg.Owners, "defaultOwner": cfg.DefaultOwner, "conflictMode": cfg.ConflictMode})
}

func garageTypeList() []gType {
	out := []gType{}
	for _, t := range garageTypeOrder {
		out = append(out, garageTypes[t])
	}
	for _, t := range allGarageTypes {
		if garageTypes[t].ReadOnly {
			out = append(out, garageTypes[t])
		}
	}
	return out
}

type pullItem struct {
	AssetID    string         `json:"assetId"`
	SourceGUID string         `json:"sourceGuid"`
	Type       string         `json:"type"`
	Folder     string         `json:"folder"`
	Name       string         `json:"name"`
	Version    int            `json:"version"`
	Hash       string         `json:"hash"`
	Data       map[string]any `json:"data"`
	Hold       []string       `json:"hold"`
	Fields     []string       `json:"fields"`
	Create     bool           `json:"create"`
	Origin     string         `json:"origin"`
	Waiting    bool           `json:"waitingUnity"`
	Family     string         `json:"family,omitempty"`
}

type pullDelete struct {
	AssetID    string `json:"assetId"`
	SourceGUID string `json:"sourceGuid"`
	Type       string `json:"type"`
	Folder     string `json:"folder"`
	Name       string `json:"name"`
	Family     string `json:"family,omitempty"`
}

type conflictRow struct {
	ID           int64  `json:"id"`
	AssetID      string `json:"assetId"`
	CarID        string `json:"carId"`
	Type         string `json:"type"`
	Name         string `json:"name"`
	Field        string `json:"field"`
	Base         any    `json:"base"`
	Console      any    `json:"console"`
	Unity        any    `json:"unity"`
	ConsoleActor string `json:"consoleActor"`
	ConsoleAt    any    `json:"consoleAt"`
	UnityActor   string `json:"unityActor"`
	Status       string `json:"status"`
	ResolvedBy   string `json:"resolvedBy,omitempty"`
	ResolvedAt   any    `json:"resolvedAt,omitempty"`
	CreatedAt    any    `json:"createdAt"`
	Family       string `json:"family,omitempty"`
}

func loadConflicts(ctx context.Context, q gq, where string, args ...any) ([]conflictRow, error) {
	rows, err := q.QueryContext(ctx, `SELECT id, asset_id, car_id, type, name, field, coalesce(base_value::text,'null'), coalesce(console_value::text,'null'), coalesce(unity_value::text,'null'),
		console_actor, console_at, unity_actor, status, resolved_by, resolved_at, created_at FROM pp_garage_conflict WHERE `+where+` ORDER BY id DESC LIMIT 500`, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []conflictRow{}
	for rows.Next() {
		var c conflictRow
		var b, cv, uv string
		var ca, ra sql.NullTime
		var created sql.NullTime
		if err := rows.Scan(&c.ID, &c.AssetID, &c.CarID, &c.Type, &c.Name, &c.Field, &b, &cv, &uv, &c.ConsoleActor, &ca, &c.UnityActor, &c.Status, &c.ResolvedBy, &ra, &created); err != nil {
			return nil, err
		}
		c.Base, c.Console, c.Unity = decodeValue([]byte(b)), decodeValue([]byte(cv)), decodeValue([]byte(uv))
		if ca.Valid {
			c.ConsoleAt = ca.Time
		}
		if ra.Valid {
			c.ResolvedAt = ra.Time
		}
		if created.Valid {
			c.CreatedAt = created.Time
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

func holdMap(conflicts []conflictRow) map[string]map[string]bool {
	out := map[string]map[string]bool{}
	for _, c := range conflicts {
		if c.Status != "open" {
			continue
		}
		if out[c.AssetID] == nil {
			out[c.AssetID] = map[string]bool{}
		}
		out[c.AssetID][c.Field] = true
	}
	return out
}

func pendingFields(e *gEntry, sr *syncRow, hold map[string]bool) []string {
	gt := garageTypes[e.Type]
	out := []string{}
	if sr == nil || !sr.HasData {
		for _, p := range fieldPaths(gt, e.Data) {
			if _, ok := getPath(e.Data, p); ok && !hold[p] {
				out = append(out, p)
			}
		}
		return out
	}
	for _, d := range diffDocs(gt, sr.UnityData, e.Data) {
		if !hold[d.Path] && !hold[strings.SplitN(d.Path, ".", 2)[0]] {
			out = append(out, d.Path)
		}
	}
	return out
}

type pullOut struct {
	Items        []pullItem        `json:"items"`
	Deletes      []pullDelete      `json:"deletes"`
	Conflicts    []conflictRow     `json:"conflicts"`
	Owners       map[string]string `json:"owners"`
	DefaultOwner string            `json:"defaultOwner"`
	Unity        map[string]string `json:"unity"`
	Families     map[string]string `json:"families"`
	More         bool              `json:"more"`
}

func (s *service) garagePull(ctx context.Context, limit int) (pullOut, error) {
	if err := s.garageReconcile(ctx); err != nil {
		return pullOut{}, err
	}
	cfg := s.garageSettings(ctx)
	if limit <= 0 || limit > cfg.PullLimit {
		limit = cfg.PullLimit
	}
	idx, err := s.garageIndex(ctx, s.db)
	if err != nil {
		return pullOut{}, err
	}
	syncs, err := loadAllSync(ctx, s.db)
	if err != nil {
		return pullOut{}, err
	}
	conflicts, err := loadConflicts(ctx, s.db, `status='open'`)
	if err != nil {
		return pullOut{}, err
	}
	holds := holdMap(conflicts)
	for i := range conflicts {
		c := &conflicts[i]
		if e := idx.get(c.AssetID); e != nil {
			c.Family = idx.familyKey(e.AssetID, e.Type, e.Folder)
		} else if f := idx.famOf(c.CarID); f != nil {
			c.Family = f.Key
		}
	}
	out := pullOut{Items: []pullItem{}, Deletes: []pullDelete{}, Conflicts: conflicts, Owners: cfg.Owners, DefaultOwner: cfg.DefaultOwner, Unity: map[string]string{}, Families: map[string]string{}}
	ids := make([]string, 0, len(idx.entries))
	for id := range idx.entries {
		ids = append(ids, id)
	}
	sort.Strings(ids)
	for _, id := range ids {
		e := idx.entries[id]
		sr := syncs[id]
		if sr != nil {
			out.Unity[id] = sr.UnityHash
		}
		fk := idx.familyKey(id, e.Type, e.Folder)
		if fk != "" {
			out.Families[id] = fk
		}
		if !editableType(e.Type) {
			continue
		}
		if sr == nil && strings.HasPrefix(e.UpdatedBy, "editor:") {
			continue
		}
		fields := pendingFields(e, sr, holds[id])
		if len(fields) == 0 {
			continue
		}
		if len(out.Items) >= limit {
			out.More = true
			continue
		}
		hold := []string{}
		for f := range holds[id] {
			hold = append(hold, f)
		}
		sort.Strings(hold)
		it := pullItem{AssetID: e.AssetID, SourceGUID: e.SourceGUID, Type: e.Type, Folder: e.Folder, Name: e.Name, Version: e.Version, Hash: e.Hash, Data: e.Data, Hold: hold, Fields: fields, Create: sr == nil || sr.UnityHash == "", Origin: "unity", Family: fk}
		if sr != nil {
			it.Origin, it.Waiting = sr.Origin, sr.Waiting
		}
		out.Items = append(out.Items, it)
	}
	rows, err := s.db.QueryContext(ctx, `SELECT g.asset_id, coalesce(h.source_guid,''), coalesce(h.type, g.type), coalesce(h.folder,''), coalesce(h.name,'') FROM pp_garage_sync g
		LEFT JOIN LATERAL (SELECT source_guid, type, folder, name FROM assets_entry_history WHERE asset_id=g.asset_id ORDER BY id DESC LIMIT 1) h ON true
		WHERE g.deleted AND NOT EXISTS (SELECT 1 FROM assets_entry e WHERE e.asset_id=g.asset_id) ORDER BY g.asset_id LIMIT $1`, limit)
	if err != nil {
		return pullOut{}, err
	}
	defer rows.Close()
	for rows.Next() {
		var d pullDelete
		if err := rows.Scan(&d.AssetID, &d.SourceGUID, &d.Type, &d.Folder, &d.Name); err != nil {
			return pullOut{}, err
		}
		d.Family = idx.familyKey(d.AssetID, d.Type, d.Folder)
		out.Deletes = append(out.Deletes, d)
	}
	return out, rows.Err()
}

func (s *service) editorPull(w http.ResponseWriter, r *http.Request, _ *apikey.Key) {
	out, err := s.garagePull(r.Context(), 0)
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

type ackIn struct {
	Items []struct {
		AssetID    string          `json:"assetId"`
		Version    int             `json:"version"`
		SourceGUID string          `json:"sourceGuid"`
		Data       json.RawMessage `json:"data"`
	} `json:"items"`
	Deletes []string `json:"deletes"`
}

type ackOut struct {
	Acked   []string `json:"acked"`
	Stale   []string `json:"stale"`
	Missing []string `json:"missing"`
	Deleted []string `json:"deleted"`
}

func (s *service) garageAck(ctx context.Context, in ackIn, actor string) (ackOut, error) {
	out := ackOut{Acked: []string{}, Stale: []string{}, Missing: []string{}, Deleted: []string{}}
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return out, err
	}
	defer func() { _ = tx.Rollback() }()
	for _, it := range in.Items {
		e, err := loadGEntry(ctx, tx, it.AssetID, true)
		if err != nil {
			return out, err
		}
		if e == nil {
			out.Missing = append(out.Missing, it.AssetID)
			continue
		}
		if it.Version != e.Version {
			out.Stale = append(out.Stale, it.AssetID)
			continue
		}
		data := e.Data
		if len(it.Data) > 0 && string(it.Data) != "null" {
			d, err := decodeDoc(it.Data)
			if err != nil {
				return out, garageBad("GARAGE_INVALID", "items.data", err.Error(), map[string]any{"assetId": it.AssetID})
			}
			data = d
		}
		if g := strings.TrimSpace(it.SourceGUID); g != "" && e.SourceGUID == "" && len(g) <= 64 {
			if _, err := tx.ExecContext(ctx, `UPDATE assets_entry SET source_guid=$2 WHERE asset_id=$1 AND source_guid=''`, e.AssetID, g); err != nil {
				return out, err
			}
		}
		if err := setUnityState(ctx, tx, e.AssetID, e.Type, data, e.Version, actor, true); err != nil {
			return out, err
		}
		out.Acked = append(out.Acked, e.AssetID)
	}
	for _, id := range in.Deletes {
		res, err := tx.ExecContext(ctx, `DELETE FROM pp_garage_sync WHERE asset_id=$1 AND deleted AND NOT EXISTS (SELECT 1 FROM assets_entry WHERE asset_id=$1)`, id)
		if err != nil {
			return out, err
		}
		if n, _ := res.RowsAffected(); n > 0 {
			out.Deleted = append(out.Deleted, id)
		}
	}
	return out, tx.Commit()
}

func (s *service) editorAck(w http.ResponseWriter, r *http.Request, key *apikey.Key) {
	var in ackIn
	if err := pluginkit.ReadBody(r, &in, 64<<20); err != nil {
		s.fail(w, err)
		return
	}
	out, err := s.garageAck(r.Context(), in, editorActor(key))
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}

type pushItem struct {
	AssetID    string          `json:"assetId"`
	SourceGUID string          `json:"sourceGuid"`
	Type       string          `json:"type"`
	Folder     string          `json:"folder"`
	Name       string          `json:"name"`
	Data       json.RawMessage `json:"data"`
}

type garagePushIn struct {
	Items   []pushItem `json:"items"`
	Deletes []string   `json:"deletes"`
	DryRun  bool       `json:"dryRun"`
}

type pushResult struct {
	AssetID   string   `json:"assetId"`
	Action    string   `json:"action"`
	Version   int      `json:"version"`
	Taken     []string `json:"taken"`
	Skipped   []string `json:"skipped"`
	Conflicts []string `json:"conflicts"`
	NeedsPull bool     `json:"needsPull"`
}

type garagePushOut struct {
	DryRun  bool         `json:"dryRun"`
	Results []pushResult `json:"results"`
	Routing any          `json:"routing,omitempty"`
}

func baseFor(e *gEntry, sr *syncRow) (map[string]any, bool) {
	if sr != nil && sr.HasData {
		return sr.UnityData, true
	}
	if strings.HasPrefix(e.UpdatedBy, "editor:") || strings.HasPrefix(e.UpdatedBy, "unity-sync") {
		return e.Data, true
	}
	return nil, false
}

func upsertConflict(ctx context.Context, tx gq, e *gEntry, car, field string, base, console, unity any, unityActor string) error {
	var at sql.NullTime
	var actor string
	_ = tx.QueryRowContext(ctx, `SELECT actor, created_at FROM pp_garage_change WHERE asset_id=$1 AND (field=$2 OR field='*') AND side IN ('console','restore','resolve') ORDER BY id DESC LIMIT 1`, e.AssetID, field).Scan(&actor, &at)
	var catv any
	if at.Valid {
		catv = at.Time
	}
	_, err := tx.ExecContext(ctx, `INSERT INTO pp_garage_conflict (asset_id, car_id, type, name, field, base_value, console_value, unity_value, console_actor, console_at, unity_actor)
		VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,$11)
		ON CONFLICT (asset_id, field) WHERE status='open' DO UPDATE SET base_value=EXCLUDED.base_value, console_value=EXCLUDED.console_value, unity_value=EXCLUDED.unity_value,
		console_actor=EXCLUDED.console_actor, console_at=EXCLUDED.console_at, unity_actor=EXCLUDED.unity_actor, created_at=now()`,
		e.AssetID, car, e.Type, e.Name, field, jsonOrNull(base), jsonOrNull(console), jsonOrNull(unity), actor, catv, unityActor)
	return err
}

func (s *service) garagePush(ctx context.Context, in garagePushIn, actor string) (garagePushOut, error) {
	cfg := s.garageSettings(ctx)
	out := garagePushOut{DryRun: in.DryRun, Results: []pushResult{}}
	if len(in.Items)+len(in.Deletes) == 0 {
		return out, garageBad("GARAGE_PUSH_EMPTY", "items", "", nil)
	}
	if len(in.Items)+len(in.Deletes) > cfg.PushLimit {
		return out, garageBad("GARAGE_PUSH_TOO_MANY", "items", "", map[string]any{"max": cfg.PushLimit})
	}
	if err := s.garageReconcile(ctx); err != nil {
		return out, err
	}
	for i, it := range in.Items {
		if _, ok := garageTypes[it.Type]; !ok {
			return out, garageBad("GARAGE_TYPE_NOT_SYNCED", "items."+strconvI(i)+".type", "use Asset Sync for this type", map[string]any{"type": it.Type, "assetId": it.AssetID})
		}
		if !assetIDOK(it.AssetID) {
			return out, garageBad("GARAGE_INVALID", "items."+strconvI(i)+".assetId", "", nil)
		}
	}
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return out, err
	}
	defer func() { _ = tx.Rollback() }()
	idx, err := s.garageIndex(ctx, tx)
	if err != nil {
		return out, err
	}
	ids := []string{}
	for _, it := range in.Items {
		ids = append(ids, it.AssetID)
	}
	ids = append(ids, in.Deletes...)
	syncs, err := loadSync(ctx, tx, ids)
	if err != nil {
		return out, err
	}
	changed, deleted := []string{}, []string{}
	for _, it := range in.Items {
		raw := []byte(it.Data)
		if _, err := canon.Parse(raw); err != nil {
			return out, garageBad("GARAGE_INVALID", "data", err.Error(), map[string]any{"assetId": it.AssetID})
		}
		u, err := decodeDoc(raw)
		if err != nil {
			return out, garageBad("GARAGE_INVALID", "data", err.Error(), map[string]any{"assetId": it.AssetID})
		}
		gt := garageTypes[it.Type]
		res := pushResult{AssetID: it.AssetID, Taken: []string{}, Skipped: []string{}, Conflicts: []string{}}
		cur, err := loadGEntry(ctx, tx, it.AssetID, true)
		if err != nil {
			return out, err
		}
		guid := strings.TrimSpace(it.SourceGUID)
		car := idx.carOf(it.AssetID)
		if cur == nil {
			w, err := writeGEntry(ctx, tx, writeIn{AssetID: it.AssetID, Type: it.Type, Folder: it.Folder, Name: it.Name, SourceGUID: &guid, Data: u, Actor: actor, Side: "unity", CarID: car})
			if err != nil {
				return out, err
			}
			res.Action, res.Version = "created", w.Version
			if err := setUnityState(ctx, tx, it.AssetID, it.Type, u, w.Version, actor, false); err != nil {
				return out, err
			}
			changed = append(changed, it.AssetID)
			out.Results = append(out.Results, res)
			continue
		}
		base, hasBase := baseFor(cur, syncs[it.AssetID])
		merged := cloneValue(cur.Data).(map[string]any)
		for _, p := range fieldPaths(gt, base, cur.Data, u) {
			vb, hb := getPath(base, p)
			vc, hc := getPath(cur.Data, p)
			vu, hu := getPath(u, p)
			if hc == hu && sameValue(vc, vu) {
				continue
			}
			uChanged := !hasBase || hb != hu || !sameValue(vb, vu)
			if !uChanged {
				continue
			}
			cChanged := !hasBase || hb != hc || !sameValue(vb, vc)
			take := func() {
				if hu {
					setPath(merged, p, cloneValue(vu))
				} else {
					deletePath(merged, p)
				}
				res.Taken = append(res.Taken, p)
			}
			owner := cfg.ownerOf(gt.Short, p)
			switch {
			case owner == "console":
				res.Skipped = append(res.Skipped, p)
			case !cChanged || owner == "unity" || cfg.ConflictMode == "unity":
				take()
			case cfg.ConflictMode == "console":
				res.Skipped = append(res.Skipped, p)
			default:
				res.Conflicts = append(res.Conflicts, p)
				if err := upsertConflict(ctx, tx, cur, car, p, vb, vc, vu, actor); err != nil {
					return out, err
				}
			}
		}
		w, err := writeGEntry(ctx, tx, writeIn{AssetID: it.AssetID, Type: it.Type, Folder: firstNonEmpty(it.Folder, cur.Folder), Name: firstNonEmpty(it.Name, cur.Name), SourceGUID: &guid, Data: merged, Actor: actor, Side: "unity", CarID: car})
		if err != nil {
			return out, err
		}
		res.Action, res.Version = w.Action, w.Version
		if w.Action != "unchanged" {
			changed = append(changed, it.AssetID)
		}
		if len(res.Conflicts) > 0 {
			res.Action = "conflict"
		}
		res.NeedsPull = !sameDoc(gt, merged, u)
		if err := setUnityState(ctx, tx, it.AssetID, it.Type, u, w.Version, actor, false); err != nil {
			return out, err
		}
		out.Results = append(out.Results, res)
	}
	for _, id := range in.Deletes {
		cur, err := loadGEntry(ctx, tx, id, true)
		if err != nil {
			return out, err
		}
		res := pushResult{AssetID: id, Taken: []string{}, Skipped: []string{}, Conflicts: []string{}}
		switch {
		case cur == nil:
			res.Action = "missing"
		case !cfg.UnityDeletes:
			res.Action = "skipped"
		case pendingPull(cur, syncs[id]):
			res.Action = "conflict"
			res.Conflicts = append(res.Conflicts, "*")
			if err := upsertConflict(ctx, tx, cur, idx.carOf(id), "*", nil, cur.Data, nil, actor); err != nil {
				return out, err
			}
		default:
			if err := deleteGEntry(ctx, tx, id, actor, "unity", idx.carOf(id)); err != nil {
				return out, err
			}
			if _, err := tx.ExecContext(ctx, `DELETE FROM pp_garage_sync WHERE asset_id=$1`, id); err != nil {
				return out, err
			}
			res.Action = "deleted"
			deleted = append(deleted, id)
		}
		out.Results = append(out.Results, res)
	}
	run, err := s.garageRoute(ctx, tx, changed, deleted, actor)
	if err != nil {
		return out, err
	}
	if run != nil {
		out.Routing = run
	}
	if in.DryRun {
		return out, nil
	}
	idx2, err := s.garageIndex(ctx, tx)
	if err != nil {
		return out, err
	}
	for _, id := range changed {
		if e := idx2.get(id); e != nil {
			if err := s.clearWaiting(ctx, tx, idx2, e); err != nil {
				return out, err
			}
			if isSettingsType(e.Type) {
				for _, c := range idx2.carsOf[id] {
					if ce := idx2.get(c); ce != nil {
						if err := s.clearWaiting(ctx, tx, idx2, ce); err != nil {
							return out, err
						}
					}
				}
			}
		}
	}
	if err := tx.Commit(); err != nil {
		return out, err
	}
	s.garageSaveRun(ctx, actor, run)
	return out, nil
}

func firstNonEmpty(a, b string) string {
	if strings.TrimSpace(a) != "" {
		return a
	}
	return b
}

func assetIDOK(id string) bool {
	if id == "" || len(id) > 128 {
		return false
	}
	for _, r := range id {
		if !(r >= 'a' && r <= 'z' || r >= 'A' && r <= 'Z' || r >= '0' && r <= '9' || r == '_' || r == '.' || r == ':' || r == '-') {
			return false
		}
	}
	return true
}

func (s *service) editorPushHTTP(w http.ResponseWriter, r *http.Request, key *apikey.Key) {
	var in garagePushIn
	if err := pluginkit.ReadBody(r, &in, 256<<20); err != nil {
		s.fail(w, err)
		return
	}
	out, err := s.garagePush(r.Context(), in, editorActor(key))
	if err != nil {
		s.fail(w, err)
		return
	}
	pluginkit.WriteJSON(w, http.StatusOK, out)
}
