import { desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { BRAND, REFERRAL_REWARD_CREDITS } from "../../shared/config";
import { buildReferralCode, isValidReferralCode } from "../../shared/referrals";
import { getDb } from "../db";
import { referrals, users } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { appendLedgerEntry } from "../lib/credits";

export const referralsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * GET /api/referrals/me
 * Returns the authenticated user's referral link, invited count, earned credits, and whether they already claimed one.
 */
referralsRoutes.get("/me", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const code = buildReferralCode(user.id);
  const baseUrl = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");

  const [referredRows, claimedRow] = await Promise.all([
    db
      .select({
        id: referrals.id,
        creditsGranted: referrals.creditsGranted,
        createdAt: referrals.createdAt,
      })
      .from(referrals)
      .where(eq(referrals.referrerUserId, user.id))
      .orderBy(desc(referrals.createdAt))
      .limit(50),
    db
      .select({ id: referrals.id, code: referrals.code, creditsGranted: referrals.creditsGranted })
      .from(referrals)
      .where(eq(referrals.referredUserId, user.id))
      .get(),
  ]);

  const earnedCredits = referredRows.reduce((acc, r) => acc + Number(r.creditsGranted ?? 0), 0);

  return c.json({
    code,
    shareUrl: `${baseUrl}/signup?ref=${encodeURIComponent(code)}`,
    rewardCredits: REFERRAL_REWARD_CREDITS,
    invitedCount: referredRows.length,
    earnedCredits,
    hasClaimed: Boolean(claimedRow),
    claimedCode: claimedRow?.code ?? null,
  });
});

/**
 * POST /api/referrals/claim
 * Body: { code: "BF-XXXXXXXX" }
 * Grants +5 credits to both the referrer and the newly signed-up user (idempotent, once per account).
 */
referralsRoutes.post("/claim", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Sign in to claim a referral code." }, 401);

  const raw = await c.req.json().catch(() => null);
  const rawCode = typeof raw?.code === "string" ? raw.code.trim().toUpperCase() : "";
  if (!isValidReferralCode(rawCode)) {
    return c.json({ error: "Invalid referral code format." }, 400);
  }

  const ownCode = buildReferralCode(user.id);
  if (rawCode === ownCode) {
    return c.json({ error: "You cannot claim your own referral code." }, 400);
  }

  const db = getDb(c.env.DB);

  // Prevent double claim by the same user
  const existing = await db
    .select({ id: referrals.id })
    .from(referrals)
    .where(eq(referrals.referredUserId, user.id))
    .get();
  if (existing) {
    return c.json({ error: "You have already claimed a referral bonus." }, 409);
  }

  // Find referrer matching prefix
  const prefix = rawCode.slice(3);
  const candidateUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`UPPER(REPLACE(${users.id}, '-', '')) LIKE ${`${prefix}%`}`)
    .limit(5);

  const referrer = candidateUsers.find((u) => buildReferralCode(u.id) === rawCode);
  if (!referrer || referrer.id === user.id) {
    return c.json({ error: "Referral code not found." }, 404);
  }

  const refId = `ref_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
  const now = new Date();
  await db.insert(referrals).values({
    id: refId,
    referrerUserId: referrer.id,
    referredUserId: user.id,
    code: rawCode,
    creditsGranted: REFERRAL_REWARD_CREDITS,
    createdAt: now,
  });

  await Promise.all([
    appendLedgerEntry(db, {
      userId: referrer.id,
      delta: REFERRAL_REWARD_CREDITS,
      reason: "referral_bonus_referrer",
      ref: `referral_referrer:${refId}`,
    }),
    appendLedgerEntry(db, {
      userId: user.id,
      delta: REFERRAL_REWARD_CREDITS,
      reason: "referral_bonus_invitee",
      ref: `referral_invitee:${refId}`,
    }),
  ]);

  return c.json({
    ok: true,
    creditsGranted: REFERRAL_REWARD_CREDITS,
    code: rawCode,
  });
});
