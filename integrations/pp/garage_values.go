package main

import (
	"bytes"
	"encoding/json"
	"math"
	"sort"
	"strconv"
	"strings"
)

func decodeDoc(raw []byte) (map[string]any, error) {
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.UseNumber()
	var out map[string]any
	if err := dec.Decode(&out); err != nil {
		return nil, err
	}
	if out == nil {
		out = map[string]any{}
	}
	return out, nil
}

func decodeValue(raw []byte) any {
	if len(raw) == 0 {
		return nil
	}
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.UseNumber()
	var v any
	if dec.Decode(&v) != nil {
		return nil
	}
	return v
}

func encodeJSON(v any) []byte {
	var b bytes.Buffer
	enc := json.NewEncoder(&b)
	enc.SetEscapeHTML(false)
	_ = enc.Encode(v)
	return bytes.TrimRight(b.Bytes(), "\n")
}

func cloneValue(v any) any {
	switch t := v.(type) {
	case map[string]any:
		out := make(map[string]any, len(t))
		for k, x := range t {
			out[k] = cloneValue(x)
		}
		return out
	case []any:
		out := make([]any, len(t))
		for i, x := range t {
			out[i] = cloneValue(x)
		}
		return out
	}
	return v
}

func numberOf(v any) (float64, bool) {
	switch t := v.(type) {
	case json.Number:
		f, err := strconv.ParseFloat(string(t), 64)
		return f, err == nil
	case float64:
		return t, true
	case float32:
		return float64(t), true
	case int:
		return float64(t), true
	case int64:
		return float64(t), true
	}
	return 0, false
}

func sameNumber(a, b float64) bool {
	if a == b {
		return true
	}
	d := math.Abs(a - b)
	m := math.Max(math.Abs(a), math.Abs(b))
	return d <= 1e-6*math.Max(1, m) && float64(float32(a)) == float64(float32(b))
}

func sameValue(a, b any) bool {
	if fa, ok := numberOf(a); ok {
		fb, ok := numberOf(b)
		return ok && sameNumber(fa, fb)
	}
	switch x := a.(type) {
	case nil:
		return b == nil
	case string:
		y, ok := b.(string)
		return ok && x == y
	case bool:
		y, ok := b.(bool)
		return ok && x == y
	case []any:
		y, ok := b.([]any)
		if !ok || len(x) != len(y) {
			return false
		}
		for i := range x {
			if !sameValue(x[i], y[i]) {
				return false
			}
		}
		return true
	case map[string]any:
		y, ok := b.(map[string]any)
		if !ok || len(x) != len(y) {
			return false
		}
		for k, v := range x {
			w, ok := y[k]
			if !ok || !sameValue(v, w) {
				return false
			}
		}
		return true
	}
	return false
}

func isRefValue(v any) bool {
	m, ok := v.(map[string]any)
	if !ok {
		return false
	}
	_, a := m["$asset"]
	_, o := m["$object"]
	return a || o
}

type leaf struct {
	Path  string
	Field *gField
}

func leavesOf(t gType) []leaf {
	out := []leaf{}
	var walk func(prefix string, fs []gField)
	walk = func(prefix string, fs []gField) {
		for i := range fs {
			f := &fs[i]
			p := prefix + f.Name
			if f.Type == "struct" && len(f.Fields) > 0 && f.Unity != "WheelColliderLayerOverrides" {
				walk(p+".", f.Fields)
				continue
			}
			out = append(out, leaf{Path: p, Field: f})
		}
	}
	walk("", t.Fields)
	return out
}

func getPath(doc map[string]any, path string) (any, bool) {
	parts := strings.Split(path, ".")
	var cur any = doc
	for _, p := range parts {
		m, ok := cur.(map[string]any)
		if !ok {
			return nil, false
		}
		cur, ok = m[p]
		if !ok {
			return nil, false
		}
	}
	return cur, true
}

func setPath(doc map[string]any, path string, v any) {
	parts := strings.Split(path, ".")
	cur := doc
	for _, p := range parts[:len(parts)-1] {
		next, ok := cur[p].(map[string]any)
		if !ok {
			next = map[string]any{}
			cur[p] = next
		}
		cur = next
	}
	cur[parts[len(parts)-1]] = v
}

func deletePath(doc map[string]any, path string) {
	parts := strings.Split(path, ".")
	cur := doc
	for _, p := range parts[:len(parts)-1] {
		next, ok := cur[p].(map[string]any)
		if !ok {
			return
		}
		cur = next
	}
	delete(cur, parts[len(parts)-1])
}

func fieldPaths(t gType, docs ...map[string]any) []string {
	seen := map[string]bool{}
	out := []string{}
	for _, l := range leavesOf(t) {
		seen[l.Path] = true
		seen[strings.SplitN(l.Path, ".", 2)[0]] = true
		out = append(out, l.Path)
	}
	extra := []string{}
	for _, d := range docs {
		for k := range d {
			if !seen[k] && !strings.HasPrefix(k, "m_") {
				seen[k] = true
				extra = append(extra, k)
			}
		}
	}
	sort.Strings(extra)
	return append(out, extra...)
}

type fieldDiff struct {
	Path string
	Old  any
	New  any
	Had  bool
	Has  bool
}

func diffDocs(t gType, a, b map[string]any) []fieldDiff {
	out := []fieldDiff{}
	for _, p := range fieldPaths(t, a, b) {
		va, ha := getPath(a, p)
		vb, hb := getPath(b, p)
		if ha == hb && sameValue(va, vb) {
			continue
		}
		if !ha && !hb {
			continue
		}
		if !ha || !hb {
			if l := leafField(t, p); l != nil && l.Default != nil {
				if !ha && sameValue(l.Default, vb) {
					continue
				}
				if !hb && sameValue(va, l.Default) {
					continue
				}
			}
		}
		out = append(out, fieldDiff{Path: p, Old: va, New: vb, Had: ha, Has: hb})
	}
	return out
}

func leafField(t gType, path string) *gField {
	for _, l := range leavesOf(t) {
		if l.Path == path {
			return l.Field
		}
	}
	return nil
}

func sameDoc(t gType, a, b map[string]any) bool { return len(diffDocs(t, a, b)) == 0 }

func refID(v any) string {
	if m, ok := v.(map[string]any); ok {
		if s, ok := m["$asset"].(string); ok {
			return s
		}
	}
	return ""
}

func assetRef(id string) map[string]any { return map[string]any{"$asset": id} }

func strOf(v any) string {
	switch t := v.(type) {
	case string:
		return t
	case json.Number:
		return string(t)
	case nil:
		return ""
	}
	return ""
}
