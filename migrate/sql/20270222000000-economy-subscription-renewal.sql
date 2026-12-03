-- +migrate Up
ALTER TABLE economy_payment ADD COLUMN IF NOT EXISTS store_check_token TEXT;
ALTER TABLE economy_payment ADD COLUMN IF NOT EXISTS renewal_of UUID;
CREATE INDEX IF NOT EXISTS economy_payment_subscription_idx ON economy_payment (method, verified_at) WHERE status = 'success' AND store_token ~ '#[0-9]+$';

CREATE TABLE IF NOT EXISTS economy_subscription_check (
    method TEXT NOT NULL,
    base_token TEXT NOT NULL,
    user_id UUID NOT NULL,
    product_id UUID NOT NULL,
    payment_id UUID NOT NULL,
    valid_until_ms BIGINT,
    store_valid_until_ms BIGINT,
    result TEXT NOT NULL,
    detail TEXT,
    renewed_payment_id UUID,
    checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (method, base_token)
);

CREATE TABLE IF NOT EXISTS economy_subscription_renewal_pass (
    id INT PRIMARY KEY CHECK (id = 1),
    last_pass_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    summary JSONB NOT NULL DEFAULT '{}'
);

-- +migrate Down
-- +migrate StatementBegin
DO $$ BEGIN RAISE EXCEPTION 'Economy migration % holds subscription renewal history and cannot be reverted automatically; restore from backup', '20270222000000-economy-subscription-renewal'; END $$;
-- +migrate StatementEnd
