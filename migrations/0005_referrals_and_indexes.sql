-- Migration 0005: Referrals (Give 5, Get 5) + D1 performance indexes for dashboard history & admin KPIs

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY NOT NULL,
  referrer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referred_user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  credits_granted INTEGER NOT NULL DEFAULT 5,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS referrals_referrer_idx ON referrals(referrer_user_id, created_at);
CREATE INDEX IF NOT EXISTS referrals_code_idx ON referrals(code);

-- D1 query performance indexes for Admin PeakChart KPIs & history
CREATE INDEX IF NOT EXISTS users_created_idx ON users(created_at);
CREATE INDEX IF NOT EXISTS payments_provider_status_created_idx ON payments(provider, status, created_at);
CREATE INDEX IF NOT EXISTS jobs_created_idx ON jobs(created_at);
CREATE INDEX IF NOT EXISTS v1_removals_created_idx ON v1_removals(created_at);
