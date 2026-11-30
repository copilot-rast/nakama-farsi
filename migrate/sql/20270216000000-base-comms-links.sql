-- +migrate Up notransaction
ALTER TABLE base_voice_settings ADD COLUMN IF NOT EXISTS comms_links TEXT NOT NULL DEFAULT 'friends' CHECK (comms_links IN ('friends', 'everyone', 'off'));
CREATE TABLE IF NOT EXISTS base_comms_link (
    user_a UUID NOT NULL,
    user_b UUID NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('linked', 'unlinked')),
    space TEXT NOT NULL DEFAULT '',
    conversation_id TEXT NOT NULL DEFAULT '',
    error TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_a, user_b),
    CHECK (user_a < user_b)
);
CREATE INDEX IF NOT EXISTS base_comms_link_b_idx ON base_comms_link (user_b);
CREATE TABLE IF NOT EXISTS base_comms_member (
    user_id UUID NOT NULL,
    space TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, space)
);

-- +migrate Down
-- +migrate StatementBegin
DO $$ BEGIN RAISE EXCEPTION 'Base migration % holds the comms friend links and cannot be reverted automatically; restore from backup', '20270216000000-base-comms-links'; END $$;
-- +migrate StatementEnd
