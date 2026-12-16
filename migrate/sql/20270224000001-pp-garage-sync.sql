-- +migrate Up
CREATE TABLE IF NOT EXISTS pp_garage_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    value JSONB NOT NULL DEFAULT '{}',
    updated_by TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pp_garage_sync (
    asset_id TEXT PRIMARY KEY,
    type TEXT NOT NULL DEFAULT '',
    unity_hash TEXT NOT NULL DEFAULT '',
    unity_data JSONB,
    unity_version INT NOT NULL DEFAULT 0,
    unity_at TIMESTAMPTZ,
    unity_actor TEXT NOT NULL DEFAULT '',
    pulled_at TIMESTAMPTZ,
    origin TEXT NOT NULL DEFAULT 'unity' CHECK (origin IN ('unity', 'console')),
    waiting_unity BOOLEAN NOT NULL DEFAULT false,
    deleted BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pp_garage_sync_waiting_idx ON pp_garage_sync (waiting_unity) WHERE waiting_unity;

CREATE TABLE IF NOT EXISTS pp_garage_change (
    id BIGSERIAL PRIMARY KEY,
    asset_id TEXT NOT NULL,
    car_id TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL DEFAULT '',
    field TEXT NOT NULL,
    old_value JSONB,
    new_value JSONB,
    side TEXT NOT NULL CHECK (side IN ('console', 'unity', 'restore', 'resolve')),
    action TEXT NOT NULL DEFAULT 'updated' CHECK (action IN ('created', 'updated', 'deleted')),
    actor TEXT NOT NULL DEFAULT '',
    version INT NOT NULL DEFAULT 0,
    restored_from BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pp_garage_change_car_idx ON pp_garage_change (car_id, id DESC);
CREATE INDEX IF NOT EXISTS pp_garage_change_asset_idx ON pp_garage_change (asset_id, id DESC);
CREATE INDEX IF NOT EXISTS pp_garage_change_time_idx ON pp_garage_change (created_at);

CREATE TABLE IF NOT EXISTS pp_garage_conflict (
    id BIGSERIAL PRIMARY KEY,
    asset_id TEXT NOT NULL,
    car_id TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL DEFAULT '',
    field TEXT NOT NULL,
    base_value JSONB,
    console_value JSONB,
    unity_value JSONB,
    console_actor TEXT NOT NULL DEFAULT '',
    console_at TIMESTAMPTZ,
    unity_actor TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'console', 'unity', 'dropped')),
    resolved_by TEXT NOT NULL DEFAULT '',
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS pp_garage_conflict_open_idx ON pp_garage_conflict (asset_id, field) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS pp_garage_conflict_car_idx ON pp_garage_conflict (car_id, id DESC);

-- +migrate Down
DROP TABLE IF EXISTS pp_garage_conflict;
DROP TABLE IF EXISTS pp_garage_change;
DROP TABLE IF EXISTS pp_garage_sync;
DROP TABLE IF EXISTS pp_garage_settings;
