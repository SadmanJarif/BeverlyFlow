export interface WorkerEnv {
  DB: D1Database;
  /** Optional R2 bucket; when R2 is not yet enabled on the Cloudflare account, storage falls back to D1 files_store */
  FILES?: R2Bucket;
  AI: Ai;
  ASSETS: Fetcher;
  EMAIL?: {
    send(message: {
      from: string | { email: string; name?: string };
      to: string | string[];
      subject: string;
      html?: string;
      text?: string;
    }): Promise<unknown>;
  };

  // Config vars
  APP_URL: string;
  BETTER_AUTH_URL?: string;
  PAYMENTS_ENABLED: string;
  ADMIN_EMAIL: string;
  TURNSTILE_SITE_KEY?: string;
  CREEM_API_BASE?: string;
  NOWPAYMENTS_API_BASE?: string;
  AI_LOCAL_MOCK?: string;
  AI_IMG2IMG_MODEL?: string;
  AI_INPAINT_MODEL?: string;
  OPENROUTER_TEXT_MODEL?: string;
  WORKERS_AI_TEXT_MODEL?: string;

  // Secrets (from .dev.vars locally or `wrangler secret put` in production)
  BETTER_AUTH_SECRET: string;
  FILE_SIGNING_SECRET?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  OPENROUTER_API_KEY?: string;
  CREEM_API_KEY?: string;
  CREEM_WEBHOOK_SECRET?: string;
  CREEM_PRODUCT_STARTER?: string;
  CREEM_PRODUCT_PRO?: string;
  CREEM_PRODUCT_STUDIO?: string;
  CREEM_PRODUCT_MONTHLY?: string;
  NOWPAYMENTS_API_KEY?: string;
  NOWPAYMENTS_IPN_SECRET?: string;
  NOWPAYMENTS_PUBLIC_KEY?: string;
}

import type { UserRole } from "../shared/rbac";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  banned: boolean;
  banReason?: string | null;
}

export interface AppVariables {
  user: SessionUser | null;
  sessionId: string | null;
}
