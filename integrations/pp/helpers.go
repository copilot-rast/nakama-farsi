package main

import (
	"strings"

	"github.com/heroiclabs/nakama/v3/internal/itemkinds"
)

const (
	typeVehicleCard  = "GameData.VehicleCard"
	typeSettings     = "Vehicles.Config.VehicleSettings"
	typePerformance  = "VehiclePerformance"
	typeService      = "Vehicles.Service.VehicleServiceCard"
	typeAssetCard    = "AssetData.Cards.AssetCard"
	typeCollection   = "AssetData.Cards.AssetCollectionCard"
	typeCategory     = "AssetData.Cards.CategoryCard"
	typeTag          = "AssetData.Cards.TagCard"
	typeCurrency     = "AssetData.Cards.CurrencyCard"
	typeParameterKey = "AssetData.Cards.AssetParameterKeyCard"
)

var (
	carClasses = []string{"SUV", "Pickup", "Sedan", "Van", "Truck", "Classic"}
	selections = []string{"Single", "Multiple"}
)

func txt(fa, en string) itemkinds.Text { return itemkinds.Text{"fa": fa, "en": en} }

func enumName(v any, names []string) string {
	if s, ok := v.(string); ok {
		return s
	}
	if n, ok := itemkinds.Int(v); ok && n >= 0 && int(n) < len(names) {
		return names[n]
	}
	return itemkinds.Str(v)
}

func listOf(v any) []any {
	l, _ := v.([]any)
	return l
}

func mapOf(v any) map[string]any {
	m, _ := v.(map[string]any)
	return m
}

func containsFold(list []string, v string) bool {
	for _, x := range list {
		if strings.EqualFold(x, v) {
			return true
		}
	}
	return false
}
