import { and, eq, sql } from "drizzle-orm";
import type { AppDb } from "../db";
import { dailyUsage } from "../db/schema";

/** Returns today's UTC date string YYYY-MM-DD */
export function getUtcDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Extract client IP reliably from Cloudflare headers with fallback */
export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "127.0.0.1";
}

export async function getDailyCount(
  db: AppDb,
  key: string,
  date: string = getUtcDateKey()
): Promise<number> {
  const row = await db
    .select({ count: dailyUsage.count })
    .from(dailyUsage)
    .where(and(eq(dailyUsage.key, key), eq(dailyUsage.date, date)))
    .get();
  return row?.count ?? 0;
}

export interface RateLimitCheck {
  allowed: boolean;
  count: number;
  limit: number;
  remaining: number;
}

/**
 * Atomically check and increment a daily counter in D1 (`daily_usage`).
 * Only increments when currently under `limit`.
 */
export async function consumeDailyQuota(
  db: AppDb,
  key: string,
  limit: number,
  amount: number = 1,
  date: string = getUtcDateKey()
): Promise<RateLimitCheck> {
  const current = await getDailyCount(db, key, date);
  if (current + amount > limit) {
    return {
      allowed: false,
      count: current,
      limit,
      remaining: Math.max(0, limit - current),
    };
  }

  await db
    .insert(dailyUsage)
    .values({ key, date, count: amount })
    .onConflictDoUpdate({
      target: [dailyUsage.key, dailyUsage.date],
      set: { count: sql`${dailyUsage.count} + ${amount}` },
    });

  const next = current + amount;
  return {
    allowed: true,
    count: next,
    limit,
    remaining: Math.max(0, limit - next),
  };
}
