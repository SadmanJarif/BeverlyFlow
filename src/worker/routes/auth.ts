import { eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AuthMeResponse, JobParams } from "../../shared/types";
import { getDb } from "../db";
import { jobs, users } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { createAuth } from "../lib/auth";
import {
  ensureDailyFreeRefill,
  ensureSignupBonus,
  getCreditBalance,
  isPaidUser,
} from "../lib/credits";
import { getClientIp } from "../lib/rate-limit";
import { deletePrivateFiles } from "../lib/storage";
import { verifyTurnstileToken } from "../lib/turnstile";

export const authRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * Custom bootstrap endpoint returning current session, credit balance, daily refill status,
 * admin flag, and public client config.
 */
authRoutes.get("/me", async (c) => {
  const user = c.get("user");
  const paymentsEnabled = c.env.PAYMENTS_ENABLED === "true";
  const creemEnabled = paymentsEnabled && Boolean(c.env.CREEM_API_KEY);
  const nowPaymentsEnabled = paymentsEnabled && Boolean(c.env.NOWPAYMENTS_API_KEY);
  const googleAuthEnabled = Boolean(c.env.GOOGLE_CLIENT_ID && c.env.GOOGLE_CLIENT_SECRET);
  const resendEnabled = Boolean(c.env.RESEND_API_KEY);
  const turnstileSiteKey = c.env.TURNSTILE_SECRET_KEY ? c.env.TURNSTILE_SITE_KEY || "" : "";

  if (!user) {
    const body: AuthMeResponse = {
      authenticated: false,
      user: null,
      credits: 0,
      dailyRefillGrantedToday: false,
      isPaidUser: false,
      isAdmin: false,
      paymentsEnabled,
      creemEnabled,
      nowPaymentsEnabled,
      turnstileSiteKey,
      googleAuthEnabled,
      resendEnabled,
    };
    return c.json(body);
  }

  const db = getDb(c.env.DB);
  // Only grant signup bonus (3 credits) once on first sign-up; daily refill is +1/day after signup day
  const grantedSignup = await ensureSignupBonus(db, user.id);
  const refill = grantedSignup
    ? { grantedNow: false, alreadyGrantedToday: false }
    : await ensureDailyFreeRefill(db, user.id);

  const [credits, paid] = await Promise.all([
    getCreditBalance(db, user.id),
    isPaidUser(db, user.id),
  ]);

  const adminEmail = (c.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const isAdmin = Boolean(adminEmail && user.email.toLowerCase() === adminEmail);

  const body: AuthMeResponse = {
    authenticated: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
    },
    credits,
    dailyRefillGrantedToday: refill.alreadyGrantedToday,
    isPaidUser: paid || isAdmin,
    isAdmin,
    paymentsEnabled,
    creemEnabled,
    nowPaymentsEnabled,
    turnstileSiteKey,
    googleAuthEnabled,
    resendEnabled,
  };

  return c.json(body);
});

/**
 * DELETE /api/auth/account
 * Permanently deletes the signed-in user's account, sessions, ledger, and stored files.
 */
authRoutes.delete("/account", async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const db = getDb(c.env.DB);
  const userJobs = await db.select().from(jobs).where(eq(jobs.userId, user.id));
  const keys: string[] = [];
  for (const j of userJobs) {
    if (j.inputKey) keys.push(j.inputKey);
    if (j.outputKey) keys.push(j.outputKey);
    try {
      const p = JSON.parse(j.params || "{}") as JobParams;
      if (p.outputKeyPng) keys.push(p.outputKeyPng);
      if (p.outputKeyJpg) keys.push(p.outputKeyJpg);
    } catch {
      // ignore
    }
  }
  if (keys.length > 0) {
    await deletePrivateFiles(c.env, keys).catch(() => {});
  }

  await db.delete(users).where(eq(users.id, user.id));
  return c.json({ deleted: true });
});

/**
 * Forward all Better Auth requests (/api/auth/*).
 * Enforces Cloudflare Turnstile verification only when TURNSTILE_SECRET_KEY is configured.
 */
authRoutes.on(["GET", "POST"], "/*", async (c) => {
  const path = new URL(c.req.url).pathname;

  if (
    c.req.method === "POST" &&
    (path.endsWith("/sign-in/magic-link") || path.endsWith("/sign-up/email"))
  ) {
    const turnstileToken = c.req.header("x-turnstile-token");
    const check = await verifyTurnstileToken(c.env, turnstileToken, getClientIp(c.req.raw));
    if (!check.ok) {
      return c.json({ error: check.error || "Bot verification failed" }, 400);
    }
  }

  const auth = createAuth(c.env, c.req.url);
  return auth.handler(c.req.raw);
});
