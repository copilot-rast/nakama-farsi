package main

import (
	"net/http"
	"strings"
	"testing"
	"time"
)

type renewalFixture struct {
	h       *harness
	fake    *fakeStoreReply
	product string
	vip     string
	user    string
}

func newRenewalFixture(t *testing.T, sandbox bool) *renewalFixture {
	h, _ := newStoreHarness(t)
	if _, err := h.s.db.ExecContext(h.ctx, `TRUNCATE economy_subscription_check, economy_subscription_renewal_pass`); err != nil {
		t.Fatal(err)
	}
	if _, err := h.s.db.ExecContext(h.ctx, `INSERT INTO economy_event_type (id, key, name, is_system, value_min, rate_limit) VALUES (gen_random_uuid(), 'purchase_completed', '{"fa":"خرید"}', true, 0, 1000) ON CONFLICT DO NOTHING`); err != nil {
		t.Fatal(err)
	}
	fake, srv := newFakeStoreReply(t)
	swap(t, &bazaarBase, srv.URL)
	h.mustAPI(200, http.MethodPut, "/payment-methods/bazaar", map[string]any{"isActive": true, "config": map[string]any{"sandbox": sandbox, "packageName": "ir.rk.app", "apiSecret": "BAZAAR-SECRET"}})
	vip := h.taxonomy("base_tag", "user", "vip", map[string]string{"fa": "ویژه"})["id"].(string)
	prize := h.mustAPI(201, http.MethodPost, "/prizes", map[string]any{"key": "vip30", "name": map[string]string{"fa": "ویژه"}, "isRepeatable": true,
		"items": []map[string]any{{"type": "tag", "key": "vip", "action": "give", "value": 30}}})["id"].(string)
	product := h.appProduct("vip_sub", "bazaar", map[string]any{"prizeId": prize, "sku": map[string]string{"bazaar": "vip_sub"}, "isSubscription": true})
	return &renewalFixture{h: h, fake: fake, product: product, vip: vip, user: h.user()}
}

func (f *renewalFixture) buy(token string, until int64) string {
	f.h.t.Helper()
	pay := f.h.startPay(f.user, f.product, "bazaar")
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(until)+`,"autoRenewing":true}`)
	if _, err := f.h.rpc(f.user, "economy_purchase_submit", map[string]any{"paymentId": pay, "token": token}); err != nil {
		f.h.t.Fatalf("subscription purchase: %v", err)
	}
	return pay
}

func (f *renewalFixture) pass() renewalSummary {
	f.h.t.Helper()
	sum, err := f.h.s.renewSubscriptions(f.h.ctx, defaultPaymentSettings())
	if err != nil {
		f.h.t.Fatal(err)
	}
	return sum
}

func (f *renewalFixture) calls() int {
	f.fake.mu.Lock()
	defer f.fake.mu.Unlock()
	return len(f.fake.paths)
}

func (f *renewalFixture) payments() int {
	return f.h.count(`SELECT count(*) FROM economy_payment WHERE user_id=$1 AND status='success'`, f.user)
}

func (f *renewalFixture) grants() int {
	return f.h.count(`SELECT count(*) FROM economy_user_prize WHERE user_id=$1 AND source_type='payment' AND claimed`, f.user)
}

func (f *renewalFixture) checkResult() string {
	var r string
	_ = f.h.s.db.QueryRowContext(f.h.ctx, `SELECT result FROM economy_subscription_check WHERE user_id=$1`, f.user).Scan(&r)
	return r
}

func (f *renewalFixture) vipUntil() time.Time {
	f.h.t.Helper()
	ok, exp := f.h.tagExpiry(f.user, f.vip)
	if !ok || exp == nil {
		f.h.t.Fatal("vip tag missing")
	}
	return *exp
}

func TestSubscriptionRenewalRenewsOnceAndAppReviewIsANoOp(t *testing.T) {
	f := newRenewalFixture(t, false)
	h := f.h
	now := time.Now()
	first := now.Add(12 * time.Hour).UnixMilli()
	pay := f.buy("bz-sub-1", first)
	if p := h.payment(pay); p.StoreToken.String != "bz-sub-1#"+jsonInt(first) || !p.RewardGranted {
		t.Fatalf("first period = %+v", p)
	}
	var checkToken string
	_ = h.s.db.QueryRow(`SELECT COALESCE(store_check_token,'') FROM economy_payment WHERE id=$1`, pay).Scan(&checkToken)
	if checkToken != "bz-sub-1" {
		t.Fatalf("store_check_token = %q", checkToken)
	}
	vipBefore := f.vipUntil()

	second := now.Add(30*24*time.Hour + 12*time.Hour).UnixMilli()
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(second)+`,"autoRenewing":true,"linkedSubscriptionToken":""}`)
	before := f.calls()
	sum := f.pass()
	if sum.Checked != 1 || sum.Results[renewalRenewed] != 1 {
		t.Fatalf("pass = %+v", sum)
	}
	f.fake.mu.Lock()
	last, key := f.fake.paths[len(f.fake.paths)-1], f.fake.keys[len(f.fake.keys)-1]
	f.fake.mu.Unlock()
	if f.calls() != before+1 || !strings.HasSuffix(last, "/api/applications/ir.rk.app/subscriptions/vip_sub/purchases/bz-sub-1") || key != "BAZAAR-SECRET" {
		t.Fatalf("bazaar call %s key %s", last, key)
	}
	var renewed, renewalOf string
	if err := h.s.db.QueryRow(`SELECT id::text, renewal_of::text FROM economy_payment WHERE store_token=$1`, "bz-sub-1#"+jsonInt(second)).Scan(&renewed, &renewalOf); err != nil {
		t.Fatal(err)
	}
	if renewalOf != pay {
		t.Fatalf("renewal_of = %s want %s", renewalOf, pay)
	}
	if p := h.payment(renewed); p.Status != "success" || !p.RewardGranted || p.Method != "bazaar" || p.ProductID != f.product {
		t.Fatalf("renewal payment = %+v", p)
	}
	if f.grants() != 2 {
		t.Fatalf("grants = %d", f.grants())
	}
	if d := f.vipUntil().Sub(vipBefore); d < 30*24*time.Hour-time.Minute || d > 30*24*time.Hour+time.Minute {
		t.Fatalf("vip extended by %v", d)
	}
	if n := h.count(`SELECT count(*) FROM base_activity WHERE user_id=$1 AND kind='purchase' AND action='completed' AND ref_id=$2`, f.user, renewed); n != 1 {
		t.Fatalf("activity rows = %d", n)
	}
	if n := h.count(`SELECT count(*) FROM economy_player_event e JOIN economy_event_type t ON t.id=e.type_id WHERE t.key='purchase_completed' AND e.user_id=$1 AND e.metadata->>'paymentId'=$2`, f.user, renewed); n != 1 {
		t.Fatalf("purchase_completed events = %d", n)
	}
	if n := h.count(`SELECT count(*) FROM economy_payment_log WHERE payment_id=$1 AND action='store_validate'`, renewed); n != 1 {
		t.Fatalf("renewal log rows = %d", n)
	}
	if f.checkResult() != renewalRenewed {
		t.Fatalf("check result = %s", f.checkResult())
	}
	detail := h.mustAPI(200, http.MethodGet, "/payments/"+renewed, nil)
	if detail["renewalOf"] != pay {
		t.Fatalf("detail renewalOf = %v", detail["renewalOf"])
	}
	if sc, _ := detail["subscriptionCheck"].(map[string]any); sc == nil || sc["result"] != renewalRenewed {
		t.Fatalf("detail subscriptionCheck = %v", detail["subscriptionCheck"])
	}

	vipAfter := f.vipUntil()
	out := h.mustRPC(f.user, "economy_purchase_review", map[string]any{"method": "bazaar", "sku": "vip_sub", "token": "bz-sub-1"})
	if out["paymentId"] != renewed || out["status"] != "success" {
		t.Fatalf("review = %v", out)
	}
	again := h.startPay(f.user, f.product, "bazaar")
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(second)+`,"autoRenewing":true}`)
	if app, _ := h.rpcFailure(f.user, "economy_purchase_submit", map[string]any{"paymentId": again, "token": "bz-sub-1"}); app.Code != "TOKEN_ALREADY_USED" {
		t.Fatalf("submit of the same period = %s", app.Code)
	}
	if f.grants() != 2 || f.payments() != 2 || !f.vipUntil().Equal(vipAfter) {
		t.Fatalf("app review granted again: grants %d payments %d", f.grants(), f.payments())
	}

	if got := h.s.renewOne(h.ctx, mustMethod(h, "bazaar"), renewalCandidate{PaymentID: pay, UserID: f.user, ProductID: f.product, Method: "bazaar", Base: "bz-sub-1", UntilMs: first, CheckToken: "bz-sub-1"}); got != renewalAlready {
		t.Fatalf("second renewal of the same period = %s", got)
	}
	if f.grants() != 2 || f.payments() != 2 {
		t.Fatalf("double grant: grants %d payments %d", f.grants(), f.payments())
	}

	before = f.calls()
	if sum := f.pass(); sum.Checked != 0 {
		t.Fatalf("renewed period is not due yet, pass = %+v", sum)
	}
	if f.calls() != before {
		t.Fatal("bazaar called for a subscription that is not due")
	}
}

func mustMethod(h *harness, method string) paymentMethod {
	h.t.Helper()
	pm, err := h.s.loadMethod(h.ctx, h.s.db, method)
	if err != nil {
		h.t.Fatal(err)
	}
	return pm
}

func TestSubscriptionRenewalLeavesUnrenewedSubscriptionsAlone(t *testing.T) {
	f := newRenewalFixture(t, false)
	h := f.h
	first := time.Now().Add(12 * time.Hour).UnixMilli()
	f.buy("bz-sub-2", first)
	vip := f.vipUntil()
	still := func(label string) {
		t.Helper()
		if f.payments() != 1 || f.grants() != 1 || !f.vipUntil().Equal(vip) {
			t.Fatalf("%s: payments %d grants %d", label, f.payments(), f.grants())
		}
	}

	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(first)+`,"autoRenewing":true}`)
	if sum := f.pass(); sum.Results[renewalUnchanged] != 1 {
		t.Fatalf("unchanged pass = %+v", sum)
	}
	still("unchanged")

	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(first)+`,"autoRenewing":false}`)
	if sum := f.pass(); sum.Results[renewalCancelled] != 1 || f.checkResult() != renewalCancelled {
		t.Fatalf("cancelled pass = %+v", sum)
	}
	still("cancelled")

	f.fake.set(404, `{"error":"not_found","error_description":"The requested purchase is not found!"}`)
	if sum := f.pass(); sum.Results[renewalInvalid] != 1 || f.checkResult() != renewalInvalid {
		t.Fatalf("invalid pass = %+v", sum)
	}
	still("invalid")

	f.fake.set(503, `{"error":"server_error"}`)
	if sum := f.pass(); sum.Results[renewalUnavailable] != 1 || f.checkResult() != renewalUnavailable {
		t.Fatalf("5xx pass = %+v", sum)
	}
	still("5xx")
	if n := h.count(`SELECT count(*) FROM economy_payment WHERE user_id=$1 AND status<>'success'`, f.user); n != 0 {
		t.Fatalf("failed rows after 5xx = %d", n)
	}

	h.s.now = func() time.Time { return time.Now().Add(36 * time.Hour) }
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(first)+`,"autoRenewing":false}`)
	if sum := f.pass(); sum.Results[renewalExpired] != 1 {
		t.Fatalf("expired pass = %+v", sum)
	}
	still("expired")
	h.s.now = time.Now

	second := time.Now().Add(30 * 24 * time.Hour).UnixMilli()
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(second)+`,"autoRenewing":true}`)
	if sum := f.pass(); sum.Results[renewalRenewed] != 1 {
		t.Fatalf("retry after 5xx pass = %+v", sum)
	}
	if f.payments() != 2 || f.grants() != 2 {
		t.Fatalf("after retry: payments %d grants %d", f.payments(), f.grants())
	}

	h.s.now = func() time.Time { return time.Now().Add(40 * 24 * time.Hour) }
	before := f.calls()
	if sum := f.pass(); sum.Checked != 0 || f.calls() != before {
		t.Fatalf("subscription past the grace days was checked: %+v", sum)
	}
	h.s.now = time.Now
}

func TestSubscriptionRenewalSandbox(t *testing.T) {
	f := newRenewalFixture(t, false)
	h := f.h
	f.buy("bz-live", time.Now().Add(12*time.Hour).UnixMilli())
	h.mustAPI(200, http.MethodPut, "/payment-methods/bazaar", map[string]any{"isActive": true, "config": map[string]any{"sandbox": true, "packageName": "ir.rk.app", "apiSecret": "BAZAAR-SECRET"}})
	before := f.calls()
	if sum := f.pass(); sum.Checked != 0 || f.calls() != before {
		t.Fatalf("live subscription checked in test mode: %+v", sum)
	}

	pay := h.startPay(f.user, f.product, "bazaar")
	token := "sandbox-" + pay + "-1"
	if _, err := h.rpc(f.user, "economy_purchase_submit", map[string]any{"paymentId": pay, "token": token}); err != nil {
		t.Fatalf("sandbox purchase: %v", err)
	}
	p := h.payment(pay)
	if !p.Sandbox || p.Status != "success" {
		t.Fatalf("sandbox payment = %+v", p)
	}
	if sum := f.pass(); sum.Checked != 0 {
		t.Fatalf("fresh sandbox period checked: %+v", sum)
	}
	h.s.now = func() time.Time { return time.Now().Add(29*24*time.Hour + 12*time.Hour) }
	defer func() { h.s.now = time.Now }()
	sum := f.pass()
	if sum.Checked != 1 || sum.Results[renewalRenewed] != 1 || f.calls() != before {
		t.Fatalf("sandbox renewal pass = %+v calls %d", sum, f.calls()-before)
	}
	var renewalSandbox bool
	if err := h.s.db.QueryRow(`SELECT sandbox FROM economy_payment WHERE renewal_of=$1`, pay).Scan(&renewalSandbox); err != nil || !renewalSandbox {
		t.Fatalf("sandbox renewal row: %v %v", renewalSandbox, err)
	}

	h.mustAPI(200, http.MethodPut, "/payment-methods/bazaar", map[string]any{"isActive": true, "config": map[string]any{"sandbox": false, "packageName": "ir.rk.app", "apiSecret": "BAZAAR-SECRET"}})
	h.s.now = func() time.Time { return time.Now().Add(59*24*time.Hour + 12*time.Hour) }
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(time.Now().Add(90*24*time.Hour).UnixMilli())+`,"autoRenewing":true}`)
	if sum := f.pass(); sum.Results[renewalRenewed] != 0 {
		t.Fatalf("sandbox subscription renewed in live mode: %+v", sum)
	}
}

func TestSubscriptionRenewalSettingsAndPassLock(t *testing.T) {
	f := newRenewalFixture(t, false)
	h := f.h
	st := h.mustAPI(200, http.MethodGet, "/payment-settings", nil)["settings"].(map[string]any)
	if st["renewalCheck"] != true || st["renewalIntervalMinutes"] != float64(360) || st["renewalLookAheadHours"] != float64(24) || st["renewalGraceDays"] != float64(3) || st["renewalMaxPerPass"] != float64(200) {
		t.Fatalf("defaults = %v", st)
	}
	for field, v := range map[string]int{"renewalIntervalMinutes": 5, "renewalLookAheadHours": 0, "renewalGraceDays": 61, "renewalMaxPerPass": 0} {
		code, out := h.api(http.MethodPut, "/payment-settings", map[string]any{field: v})
		if code != 400 || out["field"] != field {
			t.Fatalf("%s=%d accepted: %d %v", field, v, code, out)
		}
	}

	won, err := h.s.claimRenewalPass(h.ctx, 360)
	if err != nil || !won {
		t.Fatalf("first claim = %v %v", won, err)
	}
	if won, _ := h.s.claimRenewalPass(h.ctx, 360); won {
		t.Fatal("second node claimed the same pass")
	}
	if _, err := h.s.db.Exec(`UPDATE economy_subscription_renewal_pass SET last_pass_at=now() - interval '361 minutes'`); err != nil {
		t.Fatal(err)
	}
	if won, _ := h.s.claimRenewalPass(h.ctx, 360); !won {
		t.Fatal("pass not claimed after the interval")
	}

	f.buy("bz-sub-3", time.Now().Add(6*time.Hour).UnixMilli())
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(time.Now().Add(30*24*time.Hour).UnixMilli())+`,"autoRenewing":true}`)
	h.paySettingsPut(map[string]any{"renewalCheck": false})
	if _, err := h.s.db.Exec(`TRUNCATE economy_subscription_renewal_pass`); err != nil {
		t.Fatal(err)
	}
	before := f.calls()
	h.s.subscriptionRenewalTick(h.ctx)
	if f.calls() != before || f.payments() != 1 {
		t.Fatal("renewal ran while switched off")
	}
	h.paySettingsPut(map[string]any{"renewalCheck": true})
	h.s.subscriptionRenewalTick(h.ctx)
	if f.payments() != 2 || f.grants() != 2 {
		t.Fatalf("tick did not renew: payments %d grants %d", f.payments(), f.grants())
	}
	var summary string
	_ = h.s.db.QueryRow(`SELECT summary::text FROM economy_subscription_renewal_pass`).Scan(&summary)
	if !strings.Contains(summary, `"renewed": 1`) {
		t.Fatalf("summary = %s", summary)
	}
	f.fake.set(200, `{"validUntilTimestampMsec":`+jsonInt(time.Now().Add(60*24*time.Hour).UnixMilli())+`,"autoRenewing":true}`)
	before = f.calls()
	h.s.subscriptionRenewalTick(h.ctx)
	if f.calls() != before {
		t.Fatal("a second tick inside the interval ran a pass")
	}
}
