-- +migrate Up notransaction
CREATE TABLE IF NOT EXISTS publication_shad_settings (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    is_enabled BOOLEAN NOT NULL DEFAULT false,
    base_url TEXT NOT NULL DEFAULT 'https://sso-api.noyanet.com',
    username TEXT NOT NULL DEFAULT '',
    password TEXT NOT NULL DEFAULT '',
    password_hint TEXT NOT NULL DEFAULT '',
    password_set_at TIMESTAMPTZ,
    roles JSONB NOT NULL DEFAULT '["manager","teacher","student","user"]',
    link_ids JSONB NOT NULL DEFAULT '[]',
    identity TEXT NOT NULL DEFAULT 'uuid' CHECK (identity IN ('uuid','userHash')),
    name_every_login BOOLEAN NOT NULL DEFAULT false,
    timeout_seconds INT NOT NULL DEFAULT 10 CHECK (timeout_seconds BETWEEN 2 AND 60),
    updated_by TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS publication_shad_account (
    key TEXT PRIMARY KEY,
    uuid TEXT NOT NULL,
    user_hash TEXT NOT NULL,
    shad_identifier TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT '',
    first_name TEXT NOT NULL DEFAULT '',
    last_name TEXT NOT NULL DEFAULT '',
    link_id TEXT NOT NULL DEFAULT '',
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    login_key TEXT NOT NULL DEFAULT '',
    logins INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_login_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS publication_shad_account_user_idx ON publication_shad_account (user_id);
CREATE INDEX IF NOT EXISTS publication_shad_account_uuid_idx ON publication_shad_account (uuid);
CREATE INDEX IF NOT EXISTS publication_shad_account_hash_idx ON publication_shad_account (user_hash);
CREATE INDEX IF NOT EXISTS publication_shad_account_login_idx ON publication_shad_account (last_login_at DESC);

-- +migrate Down
-- +migrate StatementBegin
DO $$ BEGIN RAISE EXCEPTION 'Publication migration % holds Shad accounts and cannot be reverted automatically; restore from backup', '20270221000000-publication-shad-sso'; END $$;
-- +migrate StatementEnd
