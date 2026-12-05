-- Billing prepaid periods, cancel/resume, scheduled downgrades, and downloadable invoices
ALTER TABLE `user_plans` ADD COLUMN `current_period_start` integer;
ALTER TABLE `user_plans` ADD COLUMN `current_period_end` integer;
ALTER TABLE `user_plans` ADD COLUMN `cancel_at_period_end` integer NOT NULL DEFAULT 0;
ALTER TABLE `user_plans` ADD COLUMN `cancel_reason` text;
ALTER TABLE `user_plans` ADD COLUMN `scheduled_plan_id` text;
ALTER TABLE `user_plans` ADD COLUMN `scheduled_interval` text;
ALTER TABLE `user_plans` ADD COLUMN `renewal_reminded_at` integer;

CREATE TABLE IF NOT EXISTS `invoices` (
  `id` text PRIMARY KEY NOT NULL,
  `payment_id` text NOT NULL UNIQUE REFERENCES `payments`(`id`) ON DELETE CASCADE,
  `user_id` text NOT NULL REFERENCES `users`(`id`) ON DELETE CASCADE,
  `invoice_number` text NOT NULL UNIQUE,
  `plan_id` text,
  `billing_interval` text,
  `description` text NOT NULL,
  `amount_cents` integer NOT NULL,
  `credits` integer NOT NULL DEFAULT 0,
  `currency` text NOT NULL DEFAULT 'USD',
  `status` text NOT NULL DEFAULT 'paid',
  `period_start` integer,
  `period_end` integer,
  `created_at` integer NOT NULL
);

CREATE INDEX IF NOT EXISTS `invoices_user_created_idx` ON `invoices` (`user_id`, `created_at`);
CREATE INDEX IF NOT EXISTS `user_plans_period_end_idx` ON `user_plans` (`current_period_end`);
