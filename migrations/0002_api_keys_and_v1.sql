-- API keys (SHA-256 hash + bf_ prefix), user_plans, and REST API v1 / MCP uploads & removals

CREATE TABLE IF NOT EXISTS `api_keys` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `name` text NOT NULL,
  `prefix` text NOT NULL,
  `key_hash` text NOT NULL,
  `created_at` integer NOT NULL,
  `last_used_at` integer,
  `revoked_at` integer,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE UNIQUE INDEX IF NOT EXISTS `api_keys_hash_unique` ON `api_keys` (`key_hash`);
CREATE INDEX IF NOT EXISTS `api_keys_user_idx` ON `api_keys` (`user_id`);

CREATE TABLE IF NOT EXISTS `user_plans` (
  `user_id` text PRIMARY KEY NOT NULL,
  `plan_id` text NOT NULL,
  `billing_interval` text NOT NULL DEFAULT 'monthly',
  `status` text NOT NULL DEFAULT 'active',
  `trial_ends_at` integer,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS `v1_uploads` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `content_type` text NOT NULL,
  `size` integer NOT NULL,
  `name` text,
  `storage_key` text NOT NULL,
  `uploaded` integer DEFAULT 0 NOT NULL,
  `check_count` integer DEFAULT 0 NOT NULL,
  `created_at` integer NOT NULL,
  `expires_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE INDEX IF NOT EXISTS `v1_uploads_user_created_idx` ON `v1_uploads` (`user_id`, `created_at`);

CREATE TABLE IF NOT EXISTS `v1_removals` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `upload_id` text,
  `status` text NOT NULL,
  `funding_state` text NOT NULL DEFAULT 'reserved',
  `credits` integer NOT NULL DEFAULT 5,
  `channel` text NOT NULL DEFAULT 'api',
  `filename` text,
  `input_key` text,
  `output_key` text,
  `output_mime` text,
  `error_code` text,
  `error_message` text,
  `created_at` integer NOT NULL,
  `expires_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE INDEX IF NOT EXISTS `v1_removals_user_created_idx` ON `v1_removals` (`user_id`, `created_at`);
