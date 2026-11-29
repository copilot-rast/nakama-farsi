-- +migrate Up
CREATE TABLE IF NOT EXISTS base_login_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    value JSONB NOT NULL DEFAULT '{}',
    updated_by TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS base_email_code (
    id UUID PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('reset', 'verify')),
    email TEXT NOT NULL,
    user_id UUID REFERENCES users (id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL,
    sandbox BOOLEAN NOT NULL DEFAULT false,
    lang TEXT NOT NULL DEFAULT '',
    client_ip TEXT NOT NULL DEFAULT '',
    send_status TEXT NOT NULL DEFAULT '',
    error TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS base_email_code_lookup_idx ON base_email_code (kind, email, created_at DESC);
CREATE INDEX IF NOT EXISTS base_email_code_created_idx ON base_email_code (created_at);

CREATE TABLE IF NOT EXISTS base_email_verified (
    user_id UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    method TEXT NOT NULL DEFAULT '',
    verified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- +migrate Down
DROP TABLE IF EXISTS base_email_verified;
DROP TABLE IF EXISTS base_email_code;
DROP TABLE IF EXISTS base_login_settings;
