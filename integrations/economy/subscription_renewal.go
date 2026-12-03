package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/gofrs/uuid/v5"
)

const (
	renewalRenewed     = "renewed"
	renewalAlready     = "already_recorded"
	renewalUnchanged   = "unchanged"
	renewalCancelled   = "cancelled"
	renewalExpired     = "expired"
	renewalInvalid     = "invalid"
	renewalUnavailable = "unavailable"
	renewalOtherUser   = "other_user"
	renewalNoSKU       = "no_sku"
)

var renewalMethods = []string{"bazaar"}

type renewalCandidate struct {
	PaymentID  string
	UserID     string
	ProductID  string
	Method     string
	Sandbox    bool
	Base       string
	UntilMs    int64
	CheckToken string
}

type renewalSummary struct {
	Checked int            `json:"checked"`
	Results map[string]int `json:"results"`
}

func (s *service) subscriptionRenewalTick(ctx context.Context) {
	st, err := loadPaymentSettings(ctx, s.db)
	if err != nil || !st.RenewalCheck {
		return
	}
	won, err := s.claimRenewalPass(ctx, st.RenewalIntervalMinutes)
	if err != nil {
		s.logger.Warn("Economy subscription renewal pass not claimed: %v", err)
		return
	}
	if !won {
		return
	}
	sum, err := s.renewSubscriptions(ctx, st)
	if err != nil {
		s.logger.Warn("Economy subscription renewal pass failed: %v", err)
	}
	raw, _ := json.Marshal(sum)
	if _, err := s.db.ExecContext(ctx, `UPDATE economy_subscription_renewal_pass SET summary=$1::jsonb WHERE id=1`, string(raw)); err != nil {
		s.logger.Warn("Economy subscription renewal summary not saved: %v", err)
	}
	if sum.Checked > 0 {
		s.logger.Info("Economy subscription renewal checked %d subscriptions: %v", sum.Checked, sum.Results)
	}
}

func (s *service) claimRenewalPass(ctx context.Context, intervalMinutes int) (bool, error) {
	var id int
	err := s.db.QueryRowContext(ctx, `INSERT INTO economy_subscription_renewal_pass (id, last_pass_at) VALUES (1, now())
		ON CONFLICT (id) DO UPDATE SET last_pass_at=now()
		WHERE economy_subscription_renewal_pass.last_pass_at <= now() - make_interval(mins => $1::int)
		RETURNING id`, intervalMinutes).Scan(&id)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	return err == nil, err
}

func (s *service) renewSubscriptions(ctx context.Context, st paymentSettings) (renewalSummary, error) {
	sum := renewalSummary{Results: map[string]int{}}
	left := st.RenewalMaxPerPass
	for _, method := range renewalMethods {
		if left <= 0 {
			break
		}
		pm, err := s.loadMethod(ctx, s.db, method)
		if err != nil {
			return sum, err
		}
		sandbox := pm.Config.flag("sandbox")
		if !methodConfigured(method, pm.Config) && !(sandbox && fakeSandbox(method)) {
			continue
		}
		list, err := s.renewalCandidates(ctx, method, sandbox, st, left)
		if err != nil {
			return sum, err
		}
		for _, c := range list {
			if ctx.Err() != nil {
				return sum, ctx.Err()
			}
			result := s.renewOne(ctx, pm, c)
			sum.Checked++
			sum.Results[result]++
			left--
		}
	}
	return sum, nil
}

func (s *service) renewalCandidates(ctx context.Context, method string, sandbox bool, st paymentSettings, limit int) ([]renewalCandidate, error) {
	now := s.now()
	lo := now.Add(-time.Duration(st.RenewalGraceDays) * 24 * time.Hour).UnixMilli()
	hi := now.Add(time.Duration(st.RenewalLookAheadHours) * time.Hour).UnixMilli()
	rows, err := s.db.QueryContext(ctx, `WITH subs AS (
			SELECT p.id, p.user_id, p.product_id, p.sandbox, p.store_check_token,
				regexp_replace(p.store_token, '#[0-9]+$', '') AS base,
				substring(p.store_token from '#([0-9]+)$')::bigint AS until_ms
			FROM economy_payment p JOIN economy_product pr ON pr.id = p.product_id
			WHERE p.method = $1 AND p.status = 'success' AND p.store_token ~ '#[0-9]+$' AND pr.is_subscription
		), latest AS (
			SELECT DISTINCT ON (user_id, product_id, base) * FROM subs WHERE until_ms >= $3
			ORDER BY user_id, product_id, base, until_ms DESC
		)
		SELECT l.id::text, l.user_id::text, l.product_id::text, l.sandbox, l.base, l.until_ms, COALESCE(l.store_check_token, '')
		FROM latest l LEFT JOIN economy_subscription_check c ON c.method = $1 AND c.base_token = l.base
		WHERE l.until_ms <= $4 AND l.sandbox = $2
		ORDER BY c.checked_at NULLS FIRST, l.until_ms LIMIT $5`, method, sandbox, lo, hi, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []renewalCandidate
	for rows.Next() {
		c := renewalCandidate{Method: method}
		if err := rows.Scan(&c.PaymentID, &c.UserID, &c.ProductID, &c.Sandbox, &c.Base, &c.UntilMs, &c.CheckToken); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

func (s *service) renewalToken(ctx context.Context, c renewalCandidate) string {
	if c.CheckToken != "" {
		return c.CheckToken
	}
	if t := s.lastStoreToken(ctx, c.PaymentID); t != "" {
		return t
	}
	return c.Base
}

func replyBool(m map[string]any, name string) (bool, bool) {
	if m == nil {
		return false, false
	}
	v, ok := m[name].(bool)
	return v, ok
}

func (s *service) renewOne(ctx context.Context, pm paymentMethod, c renewalCandidate) string {
	product, err := s.loadProduct(ctx, s.db, c.ProductID)
	if err != nil {
		s.noteRenewal(ctx, c, renewalUnavailable, nil, err.Error(), "")
		return renewalUnavailable
	}
	sku := product.SKU[c.Method]
	if sku == "" {
		s.noteRenewal(ctx, c, renewalNoSKU, nil, "", "")
		return renewalNoSKU
	}
	token := s.renewalToken(ctx, c)
	cfg := methodConfig{}
	for k, v := range pm.Config {
		cfg[k] = v
	}
	cfg["sandbox"] = c.Sandbox
	check, err := s.validateStore(ctx, c.Method, cfg, sku, token, true)
	if err != nil {
		s.noteRenewal(ctx, c, renewalUnavailable, nil, err.Error(), "")
		return renewalUnavailable
	}
	s.noteStoreCheck(ctx, c.Method, check, "renewal")
	switch check.Class {
	case storeUnavailable, storeConfigRejected:
		s.noteRenewal(ctx, c, renewalUnavailable, nil, check.Reason, "")
		return renewalUnavailable
	case storeRejected:
		s.noteRenewal(ctx, c, renewalInvalid, nil, check.Reason, "")
		return renewalInvalid
	}
	if check.ValidUntil == nil {
		s.noteRenewal(ctx, c, renewalInvalid, nil, "no validUntil", "")
		return renewalInvalid
	}
	if *check.ValidUntil <= c.UntilMs || !check.Valid {
		result := renewalUnchanged
		reply, _ := check.Exchange.Response.(map[string]any)
		if auto, ok := replyBool(reply, "autoRenewing"); ok && !auto {
			result = renewalCancelled
		}
		if !check.Valid {
			result = renewalExpired
		}
		s.noteRenewal(ctx, c, result, check.ValidUntil, check.State, "")
		return result
	}
	base := token
	if check.LinkedToken != "" {
		base = check.LinkedToken
	}
	var other bool
	if err := s.db.QueryRowContext(ctx, `SELECT EXISTS (SELECT 1 FROM economy_payment WHERE method=$1 AND store_token LIKE $2 AND user_id<>$3)`, c.Method, likePrefix(base)+"#%", c.UserID).Scan(&other); err != nil {
		s.noteRenewal(ctx, c, renewalUnavailable, check.ValidUntil, err.Error(), "")
		return renewalUnavailable
	}
	if other {
		s.noteRenewal(ctx, c, renewalOtherUser, check.ValidUntil, "", "")
		return renewalOtherUser
	}
	key := base + "#" + jsonInt(*check.ValidUntil)
	checkToken := ""
	if len(token) <= 4096 {
		checkToken = token
	}
	id := uuid.Must(uuid.NewV4()).String()
	var created string
	err = s.db.QueryRowContext(ctx, `INSERT INTO economy_payment (id, user_id, product_id, method, sandbox, status, original_toman, final_toman, amount_rial, discount_percent, currency, amount_minor,
			store_token, store_check_token, outcome, verified_at, renewal_of)
		SELECT $1, p.user_id, p.product_id, p.method, p.sandbox, 'success', p.original_toman, p.final_toman, p.amount_rial, p.discount_percent, p.currency, p.amount_minor,
			$3, NULLIF($4,''), 'paid', now(), p.id
		FROM economy_payment p WHERE p.id=$2
		ON CONFLICT (method, store_token) WHERE store_token IS NOT NULL DO NOTHING
		RETURNING id::text`, id, c.PaymentID, key, checkToken).Scan(&created)
	if errors.Is(err, sql.ErrNoRows) {
		s.noteRenewal(ctx, c, renewalAlready, check.ValidUntil, "", "")
		return renewalAlready
	}
	if err != nil {
		s.noteRenewal(ctx, c, renewalUnavailable, check.ValidUntil, err.Error(), "")
		return renewalUnavailable
	}
	s.logExchange(ctx, created, "store_validate", check.Exchange)
	if _, err := s.grantPayment(ctx, created); err != nil {
		s.logger.Warn("Economy subscription renewal %s recorded, reward pending: %v", created, err)
	}
	s.noteRenewal(ctx, c, renewalRenewed, check.ValidUntil, "", created)
	s.logger.Info("Economy subscription renewed by the server: payment %s after %s", created, c.PaymentID)
	return renewalRenewed
}

func (s *service) noteRenewal(ctx context.Context, c renewalCandidate, result string, storeUntil *int64, detail, renewedID string) {
	if _, err := s.db.ExecContext(ctx, `INSERT INTO economy_subscription_check (method, base_token, user_id, product_id, payment_id, valid_until_ms, store_valid_until_ms, result, detail, renewed_payment_id, checked_at)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NULLIF($9,''),NULLIF($10,'')::uuid,now())
		ON CONFLICT (method, base_token) DO UPDATE SET user_id=EXCLUDED.user_id, product_id=EXCLUDED.product_id, payment_id=EXCLUDED.payment_id,
			valid_until_ms=EXCLUDED.valid_until_ms, store_valid_until_ms=EXCLUDED.store_valid_until_ms, result=EXCLUDED.result, detail=EXCLUDED.detail,
			renewed_payment_id=COALESCE(EXCLUDED.renewed_payment_id, economy_subscription_check.renewed_payment_id), checked_at=now()`,
		c.Method, c.Base, c.UserID, c.ProductID, c.PaymentID, c.UntilMs, storeUntil, result, truncate(strings.TrimSpace(detail), 500), renewedID); err != nil {
		s.logger.Warn("Economy subscription check not recorded: %v", err)
	}
}

func (s *service) subscriptionCheckFor(ctx context.Context, paymentID string) any {
	var raw string
	err := s.db.QueryRowContext(ctx, `SELECT jsonb_build_object('result',c.result,'detail',c.detail,'checkedAt',c.checked_at,'validUntilMs',c.valid_until_ms,'storeValidUntilMs',c.store_valid_until_ms,'renewedPaymentId',c.renewed_payment_id)::text
		FROM economy_subscription_check c JOIN economy_payment p ON p.method=c.method AND regexp_replace(p.store_token, '#[0-9]+$', '')=c.base_token
		WHERE p.id=$1 AND p.store_token ~ '#[0-9]+$'`, paymentID).Scan(&raw)
	if err != nil {
		return nil
	}
	return json.RawMessage(raw)
}

func (s *service) renewalLoop(ctx context.Context) {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			s.subscriptionRenewalTick(ctx)
		}
	}
}
