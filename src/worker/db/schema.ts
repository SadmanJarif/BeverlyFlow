import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** Better Auth: users */
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // user | staff | admin | owner
  banned: integer("banned", { mode: "boolean" }).notNull().default(false),
  banReason: text("ban_reason"),
  bannedAt: integer("banned_at", { mode: "timestamp" }),
  lastActiveAt: integer("last_active_at", { mode: "timestamp" }),
  lastIp: text("last_ip"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

/** Better Auth: sessions */
export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)]
);

/** Better Auth: accounts */
export const accounts = sqliteTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
    scope: text("scope"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("accounts_user_id_idx").on(table.userId)]
);

/** Better Auth: verification (magic links & tokens) */
export const verification = sqliteTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }),
    updatedAt: integer("updated_at", { mode: "timestamp" }),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

/** Credits Ledger: append-only transaction history for every credit balance change */
export const creditsLedger = sqliteTable(
  "credits_ledger",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: text("reason").notNull(),
    ref: text("ref"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("credits_ledger_user_idx").on(table.userId, table.createdAt),
    uniqueIndex("credits_ledger_ref_unique").on(table.ref),
  ]
);

/** Processing Jobs: image & text jobs with R2 keys and 24h file expiry */
export const jobs = sqliteTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    type: text("type").notNull(), // metadata | logo_remove | deep_clean | text_rewrite
    status: text("status").notNull(), // queued | processing | completed | failed | deleted
    inputKey: text("input_key"),
    outputKey: text("output_key"),
    params: text("params").notNull().default("{}"), // JSON string
    cost: integer("cost").notNull().default(0),
    error: text("error"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("jobs_user_created_idx").on(table.userId, table.createdAt),
    index("jobs_expires_idx").on(table.expiresAt),
  ]
);

/** Daily Usage Counters: D1-backed per-IP and per-user rate limiting */
export const dailyUsage = sqliteTable(
  "daily_usage",
  {
    key: text("key").notNull(),
    date: text("date").notNull(), // YYYY-MM-DD (UTC)
    count: integer("count").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.key, table.date] })]
);

/** Waitlist: saved emails when PAYMENTS_ENABLED=false */
export const waitlist = sqliteTable("waitlist", {
  email: text("email").primaryKey(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

/** Payments: Creem and NOWPayments checkouts + webhook completions */
export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),
    provider: text("provider").notNull(), // creem | nowpayments
    providerRef: text("provider_ref").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(), // USD cents
    credits: integer("credits").notNull(),
    status: text("status").notNull(), // pending | completed | failed | refunded
    raw: text("raw").notNull().default("{}"), // JSON string
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    uniqueIndex("payments_provider_ref_unique").on(table.provider, table.providerRef),
    index("payments_user_idx").on(table.userId, table.createdAt),
  ]
);

/** Private file storage fallback when R2 is not yet activated on the Cloudflare account */
export const filesStore = sqliteTable(
  "files_store",
  {
    key: text("key").primaryKey(),
    contentType: text("content_type").notNull(),
    dataB64: text("data_b64").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("files_store_expires_idx").on(table.expiresAt)]
);

/** Personal API keys for /api/v1 and /api/mcp (SHA-256 hash + bf_ prefix only) */
export const apiKeys = sqliteTable(
  "api_keys",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    prefix: text("prefix").notNull(),
    keyHash: text("key_hash").notNull().unique(),
    scopes: text("scopes").notNull().default('["*"]'),
    requestCount: integer("request_count").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    lastUsedAt: integer("last_used_at", { mode: "timestamp" }),
    revokedAt: integer("revoked_at", { mode: "timestamp" }),
  },
  (table) => [index("api_keys_user_idx").on(table.userId)]
);

/** Active subscription/trial prepaid plan metadata per user */
export const userPlans = sqliteTable("user_plans", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  planId: text("plan_id").notNull(),
  billingInterval: text("billing_interval").notNull().default("monthly"),
  status: text("status").notNull().default("active"), // active | trialing | canceled | expired
  trialEndsAt: integer("trial_ends_at", { mode: "timestamp" }),
  currentPeriodStart: integer("current_period_start", { mode: "timestamp" }),
  currentPeriodEnd: integer("current_period_end", { mode: "timestamp" }),
  cancelAtPeriodEnd: integer("cancel_at_period_end", { mode: "boolean" }).notNull().default(false),
  cancelReason: text("cancel_reason"),
  scheduledPlanId: text("scheduled_plan_id"),
  scheduledInterval: text("scheduled_interval"),
  renewalRemindedAt: integer("renewal_reminded_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

/** Downloadable receipts / invoices linked 1:1 with completed payments */
export const invoices = sqliteTable(
  "invoices",
  {
    id: text("id").primaryKey(),
    paymentId: text("payment_id")
      .notNull()
      .unique()
      .references(() => payments.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    invoiceNumber: text("invoice_number").notNull().unique(),
    planId: text("plan_id"),
    billingInterval: text("billing_interval"),
    description: text("description").notNull(),
    amountCents: integer("amount_cents").notNull(),
    credits: integer("credits").notNull().default(0),
    currency: text("currency").notNull().default("USD"),
    status: text("status").notNull().default("paid"), // paid | refunded | partially_paid | failed | expired
    periodStart: integer("period_start", { mode: "timestamp" }),
    periodEnd: integer("period_end", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("invoices_user_created_idx").on(table.userId, table.createdAt)]
);

/** REST API v1 / MCP reserved uploads */
export const v1Uploads = sqliteTable(
  "v1_uploads",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    name: text("name"),
    storageKey: text("storage_key").notNull(),
    uploaded: integer("uploaded", { mode: "boolean" }).notNull().default(false),
    checkCount: integer("check_count").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("v1_uploads_user_created_idx").on(table.userId, table.createdAt)]
);

/** REST API v1 / MCP removal operations (7-day retention) */
export const v1Removals = sqliteTable(
  "v1_removals",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    uploadId: text("upload_id"),
    tool: text("tool").notNull().default("synthid-remover"),
    idempotencyKey: text("idempotency_key"),
    status: text("status").notNull(), // queued | running | succeeded | failed | expired
    fundingState: text("funding_state").notNull().default("reserved"), // reserved | charged | refunded
    credits: integer("credits").notNull().default(5),
    channel: text("channel").notNull().default("api"), // web | api | mcp
    filename: text("filename"),
    inputKey: text("input_key"),
    outputKey: text("output_key"),
    outputMime: text("output_mime"),
    errorCode: text("error_code"),
    errorMessage: text("error_message"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("v1_removals_user_created_idx").on(table.userId, table.createdAt)]
);

/** Discount & bonus-credit coupons */
export const coupons = sqliteTable("coupons", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: text("type").notNull(), // percent | fixed | credits
  value: integer("value").notNull(),
  maxUses: integer("max_uses"),
  perUserLimit: integer("per_user_limit").notNull().default(1),
  usedCount: integer("used_count").notNull().default(0),
  appliesToPlans: text("applies_to_plans").notNull().default("[]"),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdBy: text("created_by"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const couponRedemptions = sqliteTable(
  "coupon_redemptions",
  {
    id: text("id").primaryKey(),
    couponId: text("coupon_id")
      .notNull()
      .references(() => coupons.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    paymentId: text("payment_id"),
    discountCents: integer("discount_cents").notNull().default(0),
    creditsGranted: integer("credits_granted").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("coupon_redemptions_coupon_user_idx").on(table.couponId, table.userId)]
);

/** Public contact form submissions */
export const contactMessages = sqliteTable(
  "contact_messages",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    status: text("status").notNull().default("unread"), // unread | read | archived
    ipAddress: text("ip_address"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("contact_messages_status_created_idx").on(table.status, table.createdAt)]
);

/** Immutable admin audit & access log */
export const adminAuditLog = sqliteTable(
  "admin_audit_log",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id"),
    actorEmail: text("actor_email"),
    actorRole: text("actor_role"),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: text("target_id"),
    details: text("details").notNull().default("{}"),
    ipAddress: text("ip_address"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("admin_audit_log_created_idx").on(table.createdAt),
    index("admin_audit_log_action_idx").on(table.action, table.createdAt),
  ]
);

/** Runtime application settings */
export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedBy: text("updated_by"),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

/** Referral credits (Give 5, Get 5) */
export const referrals = sqliteTable(
  "referrals",
  {
    id: text("id").primaryKey(),
    referrerUserId: text("referrer_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    referredUserId: text("referred_user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    creditsGranted: integer("credits_granted").notNull().default(5),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    index("referrals_referrer_idx").on(table.referrerUserId, table.createdAt),
    index("referrals_code_idx").on(table.code),
  ]
);




