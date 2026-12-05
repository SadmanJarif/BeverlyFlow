import { Hono } from "hono";
import { LIMITS } from "../../shared/config";
import type { CreditsResponse } from "../../shared/types";
import { getDb } from "../db";
import type { AppVariables, WorkerEnv } from "../env";
import {
  ensureDailyFreeRefill,
  ensureSignupBonus,
  getCreditBalance,
  getRecentLedger,
  isPaidUser,
} from "../lib/credits";
import { getDailyCount } from "../lib/rate-limit";

export const creditsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * GET /api/credits
 * Returns current credit balance, claims daily +1 free refill once per UTC day,
 * daily usage counters, and recent ledger transactions.
 */
creditsRoutes.get("/", async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Sign in to view your credits." }, 401);
  }

  const db = getDb(c.env.DB);
  await ensureSignupBonus(db, user.id);
  const refill = await ensureDailyFreeRefill(db, user.id);

  const adminEmail = (c.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const isAdmin = Boolean(adminEmail && user.email.toLowerCase() === adminEmail);

  const [balance, paid, logoToday, deepToday, textToday, ledgerRows] = await Promise.all([
    getCreditBalance(db, user.id),
    isPaidUser(db, user.id),
    getDailyCount(db, `user:logo_remove:${user.id}`),
    getDailyCount(db, `user:deep_clean:${user.id}`),
    getDailyCount(db, `user:text_rewrite:${user.id}`),
    getRecentLedger(db, user.id, 40),
  ]);

  const effectivePaid = paid || isAdmin;

  const response: CreditsResponse = {
    balance,
    dailyRefillGrantedToday: refill.alreadyGrantedToday,
    isPaidUser: effectivePaid,
    usageToday: {
      logoRemove: logoToday,
      logoRemoveLimit: effectivePaid ? LIMITS.logoRemovePerDayPaid : LIMITS.logoRemovePerDayFree,
      deepClean: deepToday,
      textRewrite: textToday,
    },
    ledger: ledgerRows.map((entry) => ({
      id: entry.id,
      userId: entry.userId,
      delta: entry.delta,
      reason: entry.reason,
      ref: entry.ref,
      createdAt: entry.createdAt.toISOString(),
    })),
  };

  return c.json(response);
});
