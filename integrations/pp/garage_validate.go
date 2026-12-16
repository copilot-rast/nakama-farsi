package main

import (
	"encoding/json"
	"fmt"
	"math"
	"regexp"
	"strconv"
	"strings"
)

type fieldError struct {
	Path   string
	Reason string
	Meta   map[string]any
}

func (e *fieldError) Error() string { return e.Path + ": " + e.Reason }

type refLookup func(id string) (string, bool)

func badField(path, reason string, meta map[string]any) *fieldError {
	return &fieldError{Path: path, Reason: reason, Meta: meta}
}

func intLimits(f *gField) (float64, float64) {
	if f.Type == "long" {
		return -9007199254740991, 9007199254740991
	}
	return math.MinInt32, math.MaxInt32
}

func checkRange(path string, f *gField, n float64) *fieldError {
	if f.Min != nil && n < *f.Min-1e-9 {
		return badField(path, "below the Unity minimum", map[string]any{"min": *f.Min, "max": f.Max, "value": n})
	}
	if f.Max != nil && n > *f.Max+1e-9 {
		return badField(path, "above the Unity maximum", map[string]any{"min": f.Min, "max": *f.Max, "value": n})
	}
	return nil
}

func normalizeValue(path string, f *gField, v any, lookup refLookup) (any, *fieldError) {
	switch f.Type {
	case "string", "text":
		if v == nil {
			if f.Required {
				return nil, badField(path, "required", nil)
			}
			return nil, nil
		}
		s, ok := v.(string)
		if !ok {
			return nil, badField(path, "must be text", nil)
		}
		if f.Required && strings.TrimSpace(s) == "" {
			return nil, badField(path, "required", nil)
		}
		if len(s) > 16384 {
			return nil, badField(path, "too long", map[string]any{"max": 16384})
		}
		return s, nil
	case "int", "long":
		n, ok := numberOf(v)
		if !ok {
			if s, isStr := v.(string); isStr {
				if p, err := strconv.ParseFloat(strings.TrimSpace(s), 64); err == nil {
					n, ok = p, true
				}
			}
		}
		if !ok || n != math.Trunc(n) {
			return nil, badField(path, "must be a whole number", nil)
		}
		lo, hi := intLimits(f)
		if n < lo || n > hi {
			return nil, badField(path, "out of the "+f.Type+" range", map[string]any{"min": lo, "max": hi})
		}
		if e := checkRange(path, f, n); e != nil {
			return nil, e
		}
		if num, isNum := v.(json.Number); isNum && !strings.ContainsAny(string(num), ".eE") {
			return num, nil
		}
		return json.Number(strconv.FormatInt(int64(n), 10)), nil
	case "float", "double":
		n, ok := numberOf(v)
		if !ok {
			if s, isStr := v.(string); isStr {
				if p, err := strconv.ParseFloat(strings.TrimSpace(s), 64); err == nil {
					n, ok = p, true
				}
			}
		}
		if !ok || math.IsNaN(n) || math.IsInf(n, 0) {
			return nil, badField(path, "must be a number", nil)
		}
		if f.Type == "float" && math.Abs(n) > math.MaxFloat32 {
			return nil, badField(path, "out of the float range", nil)
		}
		if e := checkRange(path, f, n); e != nil {
			return nil, e
		}
		if num, isNum := v.(json.Number); isNum {
			return num, nil
		}
		return json.Number(strconv.FormatFloat(n, 'g', -1, 64)), nil
	case "bool":
		switch t := v.(type) {
		case bool:
			return t, nil
		case json.Number:
			return string(t) != "0", nil
		}
		return nil, badField(path, "must be true or false", nil)
	case "enum":
		if s, ok := v.(string); ok {
			for _, o := range f.Options {
				if o == s {
					return s, nil
				}
			}
			return nil, badField(path, "not one of the Unity enum names", map[string]any{"options": f.Options})
		}
		if n, ok := numberOf(v); ok && n == math.Trunc(n) && n >= 0 && int(n) < len(f.Options) {
			return f.Options[int(n)], nil
		}
		return nil, badField(path, "not one of the Unity enum names", map[string]any{"options": f.Options})
	case "enumraw":
		if s, ok := v.(string); ok && strings.TrimSpace(s) != "" {
			if _, err := strconv.ParseInt(s, 10, 64); err == nil {
				return json.Number(s), nil
			}
			return s, nil
		}
		if n, ok := numberOf(v); ok && n == math.Trunc(n) {
			return json.Number(strconv.FormatInt(int64(n), 10)), nil
		}
		return nil, badField(path, "must be an enum name or number", nil)
	case "flags":
		if s, ok := v.(string); ok {
			for _, b := range f.Bits {
				if b.Name == s {
					return s, nil
				}
			}
			if s == "None" || s == "Everything" {
				return s, nil
			}
			return nil, badField(path, "unknown flag name", nil)
		}
		n, ok := numberOf(v)
		if !ok || n != math.Trunc(n) || n < math.MinInt32 || n > math.MaxInt32 {
			return nil, badField(path, "must be a flags number", nil)
		}
		for _, b := range f.Bits {
			if int64(n) == b.Value {
				return b.Name, nil
			}
		}
		if n == 0 {
			return "None", nil
		}
		return json.Number(strconv.FormatInt(int64(n), 10)), nil
	case "layermask":
		n, ok := numberOf(v)
		if !ok || n != math.Trunc(n) || n < math.MinInt32 || n > math.MaxUint32 {
			return nil, badField(path, "must be a layer mask number", nil)
		}
		return json.Number(strconv.FormatInt(int64(int32(uint32(int64(n)))), 10)), nil
	case "ref", "object":
		if v == nil {
			return nil, nil
		}
		m, ok := v.(map[string]any)
		if !ok {
			return nil, badField(path, "must be a reference", nil)
		}
		if id, ok := m["$asset"].(string); ok {
			if lookup != nil && len(f.Ref) > 0 {
				typ, found := lookup(id)
				if !found {
					return nil, badField(path, "the referenced card is not on the server", map[string]any{"assetId": id})
				}
				match := false
				for _, r := range f.Ref {
					if r == typ {
						match = true
					}
				}
				if !match {
					return nil, badField(path, "the referenced card has the wrong type", map[string]any{"assetId": id, "type": typ, "want": f.Ref})
				}
			}
			return map[string]any{"$asset": id}, nil
		}
		if key, ok := m["$object"].(string); ok && key != "" {
			out := map[string]any{"$object": key}
			if p, ok := m["path"].(string); ok {
				out["path"] = p
			}
			return out, nil
		}
		return nil, badField(path, "must be a reference", nil)
	case "address":
		return normalizeAddress(path, f, v)
	case "list":
		if v == nil {
			return []any{}, nil
		}
		list, ok := v.([]any)
		if !ok {
			return nil, badField(path, "must be a list", nil)
		}
		if len(list) > 5000 {
			return nil, badField(path, "too many items", map[string]any{"max": 5000})
		}
		out := make([]any, len(list))
		for i, x := range list {
			nv, err := normalizeValue(fmt.Sprintf("%s[%d]", path, i), f.Of, x, lookup)
			if err != nil {
				return nil, err
			}
			out[i] = nv
		}
		return out, nil
	case "struct":
		m, ok := v.(map[string]any)
		if !ok {
			if v == nil {
				return nil, nil
			}
			return nil, badField(path, "must be an object", nil)
		}
		out := map[string]any{}
		for k, x := range m {
			out[k] = x
		}
		for i := range f.Fields {
			sf := &f.Fields[i]
			x, has := m[sf.Name]
			if !has {
				continue
			}
			nv, err := normalizeValue(path+"."+sf.Name, sf, x, lookup)
			if err != nil {
				return nil, err
			}
			out[sf.Name] = nv
		}
		return out, nil
	case "vector2", "vector3", "color":
		m, ok := v.(map[string]any)
		if !ok {
			return nil, badField(path, "must be a vector", nil)
		}
		axes := []string{"x", "y"}
		if f.Type == "vector3" {
			axes = append(axes, "z")
		}
		if f.Type == "color" {
			axes = []string{"r", "g", "b", "a"}
		}
		out := map[string]any{}
		for _, a := range axes {
			n, ok := numberOf(m[a])
			if !ok {
				return nil, badField(path+"."+a, "must be a number", nil)
			}
			if num, isNum := m[a].(json.Number); isNum {
				out[a] = num
			} else {
				out[a] = json.Number(strconv.FormatFloat(n, 'g', -1, 64))
			}
		}
		return out, nil
	case "curve":
		m, ok := v.(map[string]any)
		if !ok {
			return nil, badField(path, "must be an AnimationCurve", nil)
		}
		keys, ok := m["keys"].([]any)
		if !ok {
			return nil, badField(path+".keys", "must be a list of keyframes", nil)
		}
		for i, k := range keys {
			km, ok := k.(map[string]any)
			if !ok {
				return nil, badField(fmt.Sprintf("%s.keys[%d]", path, i), "must be a keyframe", nil)
			}
			for _, name := range []string{"time", "value"} {
				if _, ok := numberOf(km[name]); !ok {
					return nil, badField(fmt.Sprintf("%s.keys[%d].%s", path, i, name), "must be a number", nil)
				}
			}
		}
		return m, nil
	case "gradient":
		return checkGradient(path, v)
	}
	return v, nil
}

func checkGradient(path string, v any) (any, *fieldError) {
	m, ok := v.(map[string]any)
	if !ok {
		return nil, badField(path, "must be a Gradient", nil)
	}
	if mode, ok := numberOf(m["mode"]); m["mode"] != nil && (!ok || mode != math.Trunc(mode) || mode < 0 || mode > 2) {
		return nil, badField(path+".mode", "must be 0, 1 or 2", nil)
	}
	unit := func(p string, x any) *fieldError {
		n, ok := numberOf(x)
		if !ok || n < 0 || n > 1 {
			return badField(p, "must be a number from 0 to 1", nil)
		}
		return nil
	}
	for _, list := range []string{"colorKeys", "alphaKeys"} {
		keys, ok := m[list].([]any)
		if !ok || len(keys) < 1 || len(keys) > 8 {
			return nil, badField(path+"."+list, "must hold 1 to 8 keys", nil)
		}
		for i, k := range keys {
			p := fmt.Sprintf("%s.%s[%d]", path, list, i)
			km, ok := k.(map[string]any)
			if !ok {
				return nil, badField(p, "must be a key", nil)
			}
			if err := unit(p+".time", km["time"]); err != nil {
				return nil, err
			}
			if list == "alphaKeys" {
				if err := unit(p+".alpha", km["alpha"]); err != nil {
					return nil, err
				}
				continue
			}
			c, ok := km["color"].(map[string]any)
			if !ok {
				return nil, badField(p+".color", "must be a colour", nil)
			}
			for _, a := range []string{"r", "g", "b", "a"} {
				if n, ok := numberOf(c[a]); !ok || n < 0 {
					return nil, badField(p+".color."+a, "must be a number", nil)
				}
			}
		}
	}
	return m, nil
}

func validateDoc(t gType, doc map[string]any, lookup refLookup, only map[string]bool) *fieldError {
	for i := range t.Fields {
		f := &t.Fields[i]
		v, has := doc[f.Name]
		if !has {
			if f.Required {
				return badField(f.Name, "required", nil)
			}
			continue
		}
		if only != nil && !only[f.Name] {
			continue
		}
		nv, err := normalizeValue(f.Name, f, v, lookup)
		if err != nil {
			return err
		}
		doc[f.Name] = nv
	}
	return nil
}

var addressGUID = regexp.MustCompile(`^[0-9a-f]{32}$`)

func normalizeAddress(path string, f *gField, v any) (any, *fieldError) {
	if v == nil {
		return nil, nil
	}
	m, ok := v.(map[string]any)
	if !ok {
		return nil, badField(path, "must be an Addressables reference", nil)
	}
	text := func(k string) (string, bool) {
		x, has := m[k]
		if !has || x == nil {
			return "", true
		}
		s, ok := x.(string)
		return strings.TrimSpace(s), ok
	}
	addr, ok1 := text("address")
	guid, ok2 := text("guid")
	typ, ok3 := text("type")
	if _, legacy := m["m_AssetGUID"]; legacy && guid == "" {
		guid, ok2 = text("m_AssetGUID")
	}
	if !ok1 || !ok2 || !ok3 {
		return nil, badField(path, "must be an Addressables reference", nil)
	}
	guid = strings.ToLower(guid)
	switch {
	case len(addr) > 512 || strings.ContainsAny(addr, "\x00\n\r\t"):
		return nil, badField(path+".address", "not a valid address", nil)
	case guid != "" && !addressGUID.MatchString(guid):
		return nil, badField(path+".guid", "not a Unity GUID", nil)
	case len(typ) > 128:
		return nil, badField(path+".type", "too long", nil)
	}
	if addr == "" && guid == "" {
		return nil, nil
	}
	if typ == "" {
		typ = f.Asset
	}
	return map[string]any{"address": addr, "guid": guid, "type": typ}, nil
}
