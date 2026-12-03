package main

import (
	"net/http"
	"strings"
	"testing"
	"time"
)

func TestSubscriptionOnBazaarIsConsumableOnMyket(t *testing.T) {
	h, _ := newStoreHarness(t)
	fake, srv := newFakeStoreReply(t)
	swap(t, &bazaarBase, srv.URL)
	swap(t, &myketBase, srv.URL)
	h.mustAPI(200, http.MethodPut, "/payment-methods/bazaar", map[string]any{"isActive": true, "config": map[string]any{"sandbox": false, "packageName": "ir.rk.app", "apiSecret": "BAZAAR-SECRET"}})
	h.mustAPI(200, http.MethodPut, "/payment-methods/myket", map[string]any{"isActive": true, "config": map[string]any{"sandbox": false, "packageName": "ir.rk.app", "accessToken": "MYKET-TOKEN"}})
	product := h.appProduct("vip_mix", "bazaar", map[string]any{"paymentMethods": []string{"bazaar", "myket"}, "sku": map[string]string{"bazaar": "vip_mix", "myket": "vip_mix"}, "isSubscription": true})
	bob := h.user()

	cat, err := h.rpc(bob, "economy_catalog", map[string]any{})
	if err != nil {
		t.Fatal(err)
	}
	found := false
	for _, p := range cat["products"].([]any) {
		m := p.(map[string]any)
		if m["key"] != "vip_mix" {
			continue
		}
		found = true
		subs, _ := m["subscriptionMethods"].([]any)
		if m["isSubscription"] != true || len(subs) != 1 || subs[0] != "bazaar" {
			t.Fatalf("catalog = %v", m)
		}
	}
	if !found {
		t.Fatal("product missing from catalog")
	}

	for i := 0; i < 2; i++ {
		pay := h.startPay(bob, product, "myket")
		fake.set(200, `{"purchaseState":0,"developerPayload":"`+pay+`","purchaseTime":1}`)
		if _, err := h.rpc(bob, "economy_purchase_submit", map[string]any{"paymentId": pay, "token": "myket-token-" + string(rune('a'+i))}); err != nil {
			t.Fatalf("myket purchase %d: %v", i, err)
		}
		if p := h.payment(pay); p.Status != "success" {
			t.Fatalf("myket payment %d = %+v", i, p)
		}
		fake.mu.Lock()
		last := fake.paths[len(fake.paths)-1]
		fake.mu.Unlock()
		if !strings.Contains(last, "/purchases/products/vip_mix/verify") {
			t.Fatalf("myket checked at %s", last)
		}
	}

	pay := h.startPay(bob, product, "bazaar")
	until := time.Now().Add(30 * 24 * time.Hour).UnixMilli()
	fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(until)+`,"linkedSubscriptionToken":""}`)
	if _, err := h.rpc(bob, "economy_purchase_submit", map[string]any{"paymentId": pay, "token": "bazaar-sub-token"}); err != nil {
		t.Fatalf("bazaar subscription: %v", err)
	}
	if p := h.payment(pay); p.Status != "success" || !strings.Contains(p.StoreToken.String, "#") {
		t.Fatalf("bazaar payment = %+v", p)
	}
	fake.mu.Lock()
	last := fake.paths[len(fake.paths)-1]
	fake.mu.Unlock()
	if !strings.Contains(last, "/subscriptions/vip_mix/purchases/") {
		t.Fatalf("bazaar checked at %s", last)
	}
}
