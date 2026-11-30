package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/heroiclabs/nakama-common/runtime"
	content "github.com/heroiclabs/nakama/v3/docs/handoff"
)

func TestHandoffDefaultsServeEveryConsoleUser(t *testing.T) {
	s := &service{}
	rec := httptest.NewRecorder()
	s.handoffGet(rec, httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff", nil))
	var meta struct {
		Visible   bool             `json:"visible"`
		Changelog []map[string]any `json:"changelog"`
		Sections  []map[string]any `json:"sections"`
		FileName  string           `json:"fileName"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &meta); err != nil || !meta.Visible || len(meta.Changelog) == 0 || len(meta.Sections) == 0 || !strings.HasSuffix(meta.FileName, ".html") {
		t.Fatalf("meta %d %s", rec.Code, rec.Body.String())
	}
	req := httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff/download", nil)
	req.Host = "console.example:7351"
	req.Header.Set("X-Forwarded-Proto", "https")
	rec = httptest.NewRecorder()
	s.handoffDownload(rec, req)
	body := rec.Body.String()
	if rec.Code != http.StatusOK || !strings.Contains(rec.Header().Get("Content-Disposition"), "attachment") || !strings.Contains(body, `id="part-general"`) || !strings.Contains(body, "https://console.example:7351/#/system/sdk") {
		t.Fatalf("download %d %s", rec.Code, rec.Header())
	}
}

func TestRequestOriginRejectsOddHosts(t *testing.T) {
	r := httptest.NewRequest(http.MethodGet, "/", nil)
	r.Host = "a\"b"
	if requestOrigin(r) != "" {
		t.Fatal("odd host accepted")
	}
}

type handoffSocket struct{ key string }

func (s handoffSocket) GetServerKey() string { return s.key }
func (s handoffSocket) GetPort() int         { return 7350 }
func (s handoffSocket) GetAddress() string   { return "" }
func (s handoffSocket) GetProtocol() string  { return "tcp" }

type handoffConfig struct {
	runtime.Config
	key string
}

func (c handoffConfig) GetSocket() runtime.SocketConfig { return handoffSocket{c.key} }

func TestHandoffUsesLiveServerKey(t *testing.T) {
	key := "live-" + strings.Repeat("k", 20)
	s := &service{config: handoffConfig{key: key}, env: map[string]string{"HANDOFF_PUBLIC_HOST": "api.game.test"}}
	rec := httptest.NewRecorder()
	s.handoffDownload(rec, httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff/download", nil))
	body := rec.Body.String()
	if rec.Code != http.StatusOK || !strings.Contains(body, key) || !strings.Contains(body, "https://api.game.test") || strings.Contains(body, "{{SERVER_") {
		t.Fatalf("download %d without the live key", rec.Code)
	}
	rec = httptest.NewRecorder()
	s.handoffGet(rec, httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff", nil))
	var meta struct {
		Connection map[string]any `json:"connection"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &meta); err != nil || meta.Connection["serverKey"] != key || meta.Connection["host"] != "api.game.test" {
		t.Fatalf("meta %s", rec.Body.String())
	}
	rec = httptest.NewRecorder()
	s.connectionGet(rec, httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff/connection", nil))
	if !strings.Contains(rec.Body.String(), key) {
		t.Fatalf("connection %s", rec.Body.String())
	}
}

func TestHandoffListsEmbeddedFiles(t *testing.T) {
	s := &service{}
	rec := httptest.NewRecorder()
	s.handoffGet(rec, httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff", nil))
	var meta struct {
		Files []handoffFile `json:"files"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &meta); err != nil {
		t.Fatal(err)
	}
	names := map[string]handoffFile{}
	for _, f := range meta.Files {
		names[f.File] = f
	}
	sdk, ok := names["comms-sdk-0.3.0.tgz"]
	if !ok || sdk.Size <= 0 || sdk.Title == "" || sdk.TitleEn == "" || sdk.Summary == "" {
		t.Fatalf("files %+v", meta.Files)
	}
	if _, ok := names["comms-react-0.1.0.tgz"]; !ok {
		t.Fatalf("react tgz missing %+v", meta.Files)
	}
}

func handoffFileRequest(name string) *http.Request {
	r := httptest.NewRequest(http.MethodGet, "/v2/console/base/handoff/files/x", nil)
	r.SetPathValue("file", name)
	return r
}

func TestHandoffFileDownload(t *testing.T) {
	s := &service{}
	rec := httptest.NewRecorder()
	s.handoffFileGet(rec, handoffFileRequest("comms-sdk-0.3.0.tgz"))
	if rec.Code != http.StatusOK || rec.Header().Get("Content-Type") != "application/gzip" || rec.Header().Get("Content-Disposition") != `attachment; filename="comms-sdk-0.3.0.tgz"` || rec.Header().Get("X-Content-Type-Options") != "nosniff" || rec.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("download %d %v", rec.Code, rec.Header())
	}
	if b := rec.Body.Bytes(); len(b) < 2 || b[0] != 0x1f || b[1] != 0x8b {
		t.Fatal("not a gzip body")
	}
}

func TestHandoffFileRefusesUnknownNames(t *testing.T) {
	s := &service{}
	for _, name := range []string{"index.json", "../handoff.json", "general/handoff.json", "nope.tgz", ""} {
		rec := httptest.NewRecorder()
		s.handoffFileGet(rec, handoffFileRequest(name))
		if rec.Code != http.StatusNotFound {
			t.Fatalf("%q -> %d", name, rec.Code)
		}
	}
}

func TestHandoffFileRefusedAccess(t *testing.T) {
	s := &service{}
	for _, code := range []string{CodeHandoffOff, CodeHandoffAdminsOnly} {
		rec := httptest.NewRecorder()
		s.serveHandoffFile(rec, handoffFileRequest("comms-sdk-0.3.0.tgz"), content.FS, code)
		if rec.Code != http.StatusForbidden || !strings.Contains(rec.Body.String(), code) {
			t.Fatalf("%s -> %d %s", code, rec.Code, rec.Body.String())
		}
	}
}
