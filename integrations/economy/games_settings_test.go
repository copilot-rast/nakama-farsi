package main

import (
	"encoding/json"
	"testing"

	"github.com/heroiclabs/nakama/v3/internal/gamecatalog"
)

func TestEffectiveSettingsFillDefaultsAndKeepStoredValues(t *testing.T) {
	def := gamecatalog.Definition{Schema: json.RawMessage(`{"type":"object","properties":{"matchmaking":{"type":"boolean","default":false},"friendRooms":{"type":"boolean","default":true},"guestsAllowed":{"type":"boolean","default":true},"duration":{"type":"integer","default":300}}}`)}
	got := effectiveSettings(def, true, map[string]any{"guestsAllowed": false, "extra": "x"})
	want := map[string]any{"matchmaking": false, "friendRooms": true, "guestsAllowed": false, "duration": float64(300), "extra": "x"}
	if len(got) != len(want) {
		t.Fatalf("got %v", got)
	}
	for k, v := range want {
		if got[k] != v {
			t.Fatalf("%s = %v want %v (all %v)", k, got[k], v, got)
		}
	}
	if s := effectiveSettings(gamecatalog.Definition{}, false, nil); len(s) != 0 || s == nil {
		t.Fatalf("unregistered %v", s)
	}
}
