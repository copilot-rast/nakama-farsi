package main

import (
	"net/http"
	"testing"

	"github.com/gofrs/uuid/v5"
)

func TestPostgresQuestionCategories(t *testing.T) {
	f := newFixture(t)
	defined, loose, empty := f.prefix+"-def", f.prefix+"-loose", f.prefix+"-empty"
	t.Cleanup(func() { _, _ = f.db.Exec(`DELETE FROM quiz_category WHERE key LIKE $1`, f.prefix+"%") })
	for i, k := range []string{defined, empty} {
		if _, err := f.db.Exec(`INSERT INTO quiz_category (id, key, name, color, sort) VALUES ($1,$2,$3,'#22AA66',$4)`, uuid.Must(uuid.NewV4()).String(), k, `{"fa":"دسته"}`, -1000+i); err != nil {
			t.Fatal(err)
		}
	}
	f.question("", map[string]any{"category": defined, "isActive": true})
	f.question("", map[string]any{"category": defined, "isActive": false})
	f.question("", map[string]any{"category": loose, "isActive": true})

	code, out := f.console(f.s.questionCategories, http.MethodGet, "/", nil, nil)
	if code != 200 {
		t.Fatalf("categories: %d %v", code, out)
	}
	byKey := map[string]map[string]any{}
	order := []string{}
	for _, it := range out["items"].([]any) {
		m := it.(map[string]any)
		byKey[m["key"].(string)] = m
		order = append(order, m["key"].(string))
	}
	d := byKey[defined]
	if d == nil || d["questions"].(float64) != 2 || d["active"].(float64) != 1 || d["defined"] != true || d["name"].(map[string]any)["fa"] != "دسته" || d["color"] != "#22AA66" {
		t.Fatalf("defined: %v", d)
	}
	if e := byKey[empty]; e == nil || e["questions"].(float64) != 0 {
		t.Fatalf("empty defined category is listed: %v", e)
	}
	if l := byKey[loose]; l == nil || l["questions"].(float64) != 1 || l["defined"] != false {
		t.Fatalf("category used only on questions: %v", l)
	}
	if order[0] != defined || order[1] != empty {
		t.Fatalf("defined categories come first by sort: %v", order)
	}
	if _, ok := byKey[""]; ok && order[len(order)-1] != "" {
		t.Fatalf("uncategorized comes last: %v", order)
	}

	f.question("", map[string]any{"key": f.prefix + "-nocat"})
	code, out = f.console(f.s.questionList, http.MethodGet, "/?category=none&q="+f.prefix+"-nocat", nil, nil)
	if code != 200 || out["total"].(float64) != 1 {
		t.Fatalf("none filter: %d %v", code, out)
	}
	code, out = f.console(f.s.questionList, http.MethodGet, "/?category="+defined, nil, nil)
	if code != 200 || out["total"].(float64) != 2 {
		t.Fatalf("category filter: %d %v", code, out)
	}
}
