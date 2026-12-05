import { desc, eq, sql } from "drizzle-orm";
import { CREDITS_POLICY } from "../../shared/config";
import type { AppDb } from "../db";
import { creditsLedger, payments } from "../db/schema";
import { getUtcDateKey } from "./rate-limit";

/** Compute a user's current credit balance directly from the append-only ledger */
export async function getCreditBalance(db: AppDb, userId: string): Promise<number> {
  const row = await db
    .select({
      total: sql<number>`COALESCE(SUM(${creditsLedger.delta}), 0)`,
    })
    .from(creditsLedger)
    .where(eq(creditsLedger.userId, userId))
    .get();
  return Number(row?.total ?? 0);
}

/** Check whether user has any completed purchase/subscription (unlocks paid tier & batch upload) */
export async function isPaidUser(db: AppDb, userId: string): Promise<boolean> {
  const row = await db
    .select({ id: payments.id })
    .from(payments)
    .where(sql`${payments.userId} = ${userId} AND ${payments.status} = 'completed'`)
    .limit(1)
    .get();
  return Boolean(row);
}

/**
 * Append a ledger entry with optional unique idempotency `ref`.
 * Returns `true` if inserted, `false` if duplicate `ref` was already applied.
 */
export async function appendLedgerEntry(
  db: AppDb,
  params: {
    userId: string;
    delta: number;
    reason: string;
    ref?: string | null;
  }
): Promise<boolean> {
  if (params.ref) {
    const existing = await db
      .select({ id: creditsLedger.id })
      .from(creditsLedger)
      .where(eq(creditsLedger.ref, params.ref))
      .get();
    if (existing) return false;
  }

  try {
    await db
      .insert(creditsLedger)
      .values({
        id: crypto.randomUUID(),
        userId: params.userId,
        delta: params.delta,
        reason: params.reason,
        ref: params.ref ?? null,
        createdAt: new Date(),
      })
      .onConflictDoNothing({ target: creditsLedger.ref });
    return true;
  } catch (err) {
    const causeMsg =
      err instanceof Error && err.cause instanceof Error ? err.cause.message : "";
    const msg = `${err instanceof Error ? err.message : String(err)} ${causeMsg}`;
    if (params.ref && (msg.includes("UNIQUE") || msg.includes("constraint"))) {
      return false;
    }
    throw err;
  }
}

/** Grant initial 5 free credits to a newly registered user (idempotent) */
export async function ensureSignupBonus(db: AppDb, userId: string): Promise<boolean> {
  return appendLedgerEntry(db, {
    userId,
    delta: CREDITS_POLICY.signupBonus,
    reason: "signup_bonus",
    ref: `signup_bonus:${userId}`,
  });
}

/**
 * Ensure user receives their free daily +1 credit refill once per UTC day.
 * Idempotent via unique `ref = daily_refill:<userId>:<YYYY-MM-DD>`.
 */
export async function ensureDailyFreeRefill(
  db: AppDb,
  userId: string
): Promise<{ grantedNow: boolean; alreadyGrantedToday: boolean }> {
  const today = getUtcDateKey();

  // Do not grant daily refill on the same UTC day the user received their 3-credit signup bonus
  const signupRow = await db
    .select({ createdAt: creditsLedger.createdAt })
    .from(creditsLedger)
    .where(eq(creditsLedger.ref, `signup_bonus:${userId}`))
    .get();
  if (signupRow && getUtcDateKey(signupRow.createdAt) === today) {
    return { grantedNow: false, alreadyGrantedToday: false };
  }

  const ref = `daily_refill:${userId}:${today}`;

  const existing = await db
    .select({ id: creditsLedger.id })
    .from(creditsLedger)
    .where(eq(creditsLedger.ref, ref))
    .get();

  if (existing) {
    return { grantedNow: false, alreadyGrantedToday: true };
  }

  const inserted = await appendLedgerEntry(db, {
    userId,
    delta: CREDITS_POLICY.dailyFreeRefill,
    reason: "daily_refill",
    ref,
  });

  return { grantedNow: inserted, alreadyGrantedToday: true };
}

/** Charge credits for a job if balance is sufficient */
export async function chargeCredits(
  db: AppDb,
  params: {
    userId: string;
    cost: number;
    reason: string;
    ref: string;
  }
): Promise<{ ok: true; balance: number } | { ok: false; balance: number }> {
  if (params.cost <= 0) {
    const balance = await getCreditBalance(db, params.userId);
    return { ok: true, balance };
  }

  const current = await getCreditBalance(db, params.userId);
  if (current < params.cost) {
    return { ok: false, balance: current };
  }

  await appendLedgerEntry(db, {
    userId: params.userId,
    delta: -Math.abs(params.cost),
    reason: params.reason,
    ref: params.ref,
  });

  return { ok: true, balance: current - params.cost };
}

/** Refund credits if an AI operation fails after charging */
export async function refundCredits(
  db: AppDb,
  params: {
    userId: string;
    cost: number;
    jobId: string;
  }
): Promise<void> {
  if (params.cost <= 0) return;
  await appendLedgerEntry(db, {
    userId: params.userId,
    delta: Math.abs(params.cost),
    reason: "job_refund",
    ref: `job_refund:${params.jobId}`,
  });
}

export async function getRecentLedger(db: AppDb, userId: string, limit: number = 40) {
  return db
    .select()
    .from(creditsLedger)
    .where(eq(creditsLedger.userId, userId))
    .orderBy(desc(creditsLedger.createdAt))
    .limit(limit);
}
