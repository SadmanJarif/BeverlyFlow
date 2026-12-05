-- BeverlyFlow Initial D1 Migration
-- Tables: users, sessions, accounts, verification, credits_ledger, jobs, daily_usage, waitlist, payments

CREATE TABLE IF NOT EXISTS `users` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `email` text NOT NULL,
  `email_verified` integer DEFAULT false NOT NULL,
  `image` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS `users_email_unique` ON `users` (`email`);

CREATE TABLE IF NOT EXISTS `sessions` (
  `id` text PRIMARY KEY NOT NULL,
  `expires_at` integer NOT NULL,
  `token` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `ip_address` text,
  `user_agent` text,
  `user_id` text NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE UNIQUE INDEX IF NOT EXISTS `sessions_token_unique` ON `sessions` (`token`);
CREATE INDEX IF NOT EXISTS `sessions_user_id_idx` ON `sessions` (`user_id`);

CREATE TABLE IF NOT EXISTS `accounts` (
  `id` text PRIMARY KEY NOT NULL,
  `account_id` text NOT NULL,
  `provider_id` text NOT NULL,
  `user_id` text NOT NULL,
  `access_token` text,
  `refresh_token` text,
  `id_token` text,
  `access_token_expires_at` integer,
  `refresh_token_expires_at` integer,
  `scope` text,
  `password` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE INDEX IF NOT EXISTS `accounts_user_id_idx` ON `accounts` (`user_id`);

CREATE TABLE IF NOT EXISTS `verification` (
  `id` text PRIMARY KEY NOT NULL,
  `identifier` text NOT NULL,
  `value` text NOT NULL,
  `expires_at` integer NOT NULL,
  `created_at` integer,
  `updated_at` integer
);
CREATE INDEX IF NOT EXISTS `verification_identifier_idx` ON `verification` (`identifier`);

CREATE TABLE IF NOT EXISTS `credits_ledger` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `delta` integer NOT NULL,
  `reason` text NOT NULL,
  `ref` text,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE INDEX IF NOT EXISTS `credits_ledger_user_idx` ON `credits_ledger` (`user_id`, `created_at`);
CREATE UNIQUE INDEX IF NOT EXISTS `credits_ledger_ref_unique` ON `credits_ledger` (`ref`);

CREATE TABLE IF NOT EXISTS `jobs` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text,
  `type` text NOT NULL,
  `status` text NOT NULL,
  `input_key` text,
  `output_key` text,
  `params` text DEFAULT '{}' NOT NULL,
  `cost` integer DEFAULT 0 NOT NULL,
  `error` text,
  `created_at` integer NOT NULL,
  `expires_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
CREATE INDEX IF NOT EXISTS `jobs_user_created_idx` ON `jobs` (`user_id`, `created_at`);
CREATE INDEX IF NOT EXISTS `jobs_expires_idx` ON `jobs` (`expires_at`);

CREATE TABLE IF NOT EXISTS `daily_usage` (
  `key` text NOT NULL,
  `date` text NOT NULL,
  `count` integer DEFAULT 0 NOT NULL,
  PRIMARY KEY (`key`, `date`)
);

CREATE TABLE IF NOT EXISTS `waitlist` (
  `email` text PRIMARY KEY NOT NULL,
  `created_at` integer NOT NULL
);

CREATE TABLE IF NOT EXISTS `payments` (
  `id` text PRIMARY KEY NOT NULL,
  `provider` text NOT NULL,
  `provider_ref` text NOT NULL,
  `user_id` text NOT NULL,
  `amount` integer NOT NULL,
  `credits` integer NOT NULL,
  `status` text NOT NULL,
  `raw` text DEFAULT '{}' NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE UNIQUE INDEX IF NOT EXISTS `payments_provider_ref_unique` ON `payments` (`provider`, `provider_ref`);
CREATE INDEX IF NOT EXISTS `payments_user_idx` ON `payments` (`user_id`, `created_at`);
