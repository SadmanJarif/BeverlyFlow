-- API key scopes and usage counter + tool job idempotency
ALTER TABLE api_keys ADD COLUMN scopes TEXT NOT NULL DEFAULT '["*"]';
ALTER TABLE api_keys ADD COLUMN request_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE v1_removals ADD COLUMN tool TEXT NOT NULL DEFAULT 'synthid-remover';
ALTER TABLE v1_removals ADD COLUMN idempotency_key TEXT;
CREATE INDEX IF NOT EXISTS v1_removals_idempotency_idx ON v1_removals (user_id, idempotency_key);
