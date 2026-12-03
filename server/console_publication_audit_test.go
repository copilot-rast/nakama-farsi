package server

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestPublicationAuditMasksShadPassword(t *testing.T) {
	for _, pattern := range []string{"/v2/console/publication/shad/settings", "/v2/console/publication/shad/test"} {
		var body any
		_ = json.Unmarshal([]byte(`{"username":"rakhtkan","password":"merchant-secret"}`), &body)
		raw, _ := json.Marshal(publicationAudit.mask(pattern, body))
		if strings.Contains(string(raw), "merchant-secret") || !strings.Contains(string(raw), "rakhtkan") {
			t.Fatalf("%s audit body = %s", pattern, raw)
		}
	}
	var empty any
	_ = json.Unmarshal([]byte(`{"password":""}`), &empty)
	if raw, _ := json.Marshal(publicationAudit.mask("/v2/console/publication/shad/settings", empty)); string(raw) != `{"password":""}` {
		t.Fatalf("an empty password stays empty: %s", raw)
	}
}
