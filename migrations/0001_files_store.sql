-- Add files_store fallback table for private 24h file storage when R2 is not yet enabled on the Cloudflare account
CREATE TABLE IF NOT EXISTS `files_store` (
  `key` text PRIMARY KEY NOT NULL,
  `content_type` text NOT NULL,
  `data_b64` text NOT NULL,
  `expires_at` integer NOT NULL
);
CREATE INDEX IF NOT EXISTS `files_store_expires_idx` ON `files_store` (`expires_at`);
