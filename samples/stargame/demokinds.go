package main

import (
	"context"
	"database/sql"
	_ "embed"
	"encoding/json"
	"strings"
	"time"

	"github.com/heroiclabs/nakama-common/runtime"
	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
)

//go:embed demokinds.json
var demoKindsJSON []byte

type demoKind struct {
	Key           string              `json:"key"`
	ItemType      string              `json:"itemType"`
	Label         itemkinds.Text      `json:"label"`
	Icon          string              `json:"icon"`
	Order         int                 `json:"order"`
	SchemaVersion int                 `json:"schemaVersion"`
	Fields        []itemkinds.Field   `json:"fields"`
	Columns       []itemkinds.Column  `json:"columns"`
	Settings      []itemkinds.Field   `json:"settings"`
	Defaults      map[string]any      `json:"defaults"`
	Ownership     []itemkinds.Ownable `json:"ownership"`
	Routes        []itemkinds.Route   `json:"defaultRoutes"`
}

func demoKindsEnabled(env map[string]string) bool {
	return strings.EqualFold(strings.TrimSpace(env["STARGAME_DEMO_KINDS"]), "true")
}

func demoKinds() ([]itemkinds.Kind, error) {
	var list []demoKind
	if err := json.Unmarshal(demoKindsJSON, &list); err != nil {
		return nil, err
	}
	out := make([]itemkinds.Kind, 0, len(list))
	for _, d := range list {
		out = append(out, itemkinds.Kind{Key: d.Key, ItemType: d.ItemType, Label: d.Label, Icon: d.Icon, Order: d.Order, SchemaVersion: d.SchemaVersion,
			Fields: d.Fields, Columns: d.Columns, Settings: d.Settings, Defaults: d.Defaults, Ownership: d.Ownership, Routes: d.Routes})
	}
	return out, nil
}

func installDemoKinds(ctx context.Context, logger runtime.Logger, db *sql.DB) {
	list, err := demoKinds()
	if err != nil {
		logger.Error("Star Catcher demo kinds: %v", err)
		return
	}
	for _, k := range list {
		if err := itemkinds.Register(k); err != nil {
			logger.Error("Star Catcher demo kind %s: %v", k.Key, err)
		}
	}
	go func() {
		for try := 0; try < 20; try++ {
			failed := false
			for _, k := range list {
				if err := itemkinds.Install(context.Background(), db, k); err != nil {
					failed = true
					break
				}
			}
			if !failed {
				logger.Info("Star Catcher demo kinds installed: %d", len(list))
				return
			}
			time.Sleep(3 * time.Second)
		}
		logger.Error("Star Catcher demo kinds: install gave up")
	}()
}
