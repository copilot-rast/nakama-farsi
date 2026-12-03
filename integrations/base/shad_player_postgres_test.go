package main

import "testing"

func TestPlayerViewShowsShadLink(t *testing.T) {
	h := newHarness(t)
	a, b := h.user("fa"), h.user("fa")
	if _, err := h.s.db.Exec(`DELETE FROM publication_shad_account WHERE user_id IN ($1,$2)`, a, b); err != nil {
		t.Fatal(err)
	}
	if _, err := h.s.db.Exec(`INSERT INTO publication_shad_account (key, uuid, user_hash, role, first_name, last_name, user_id) VALUES ('uuid:pv-'||$1::text, 'pv-'||$1::text, 'rm_pv', 'student', 'سارا', 'محمدی', $1::uuid)`, a); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = h.s.db.Exec(`DELETE FROM publication_shad_account WHERE user_id=$1`, a) })
	got := h.mustAPI(200, "GET", "/players/"+a, nil)
	shad, _ := got["shad"].(map[string]any)
	if shad == nil || shad["role"] != "student" || shad["firstName"] != "سارا" || shad["lastLoginAt"] == nil || shad["userHash"] != nil {
		t.Fatalf("shad = %v", got["shad"])
	}
	if other := h.mustAPI(200, "GET", "/players/"+b, nil); other["shad"] != nil {
		t.Fatalf("no link = %v", other["shad"])
	}
}
