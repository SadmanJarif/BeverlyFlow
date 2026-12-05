import { Hono } from "hono";
import type { AuthMeResponse } from "../../shared/types";
import { getDb } from "../db";
import type { AppVariables, WorkerEnv } from "../env";
import { createAuth } from "../lib/auth";
import {
  ensureDailyFreeRefill,
  ensureSignupBonus,
  getCreditBalance,
  isPaidUser,
} from "../lib/credits";
import { getClientIp } from "../lib/rate-limit";
import { verifyTurnstileToken } from "../lib/turnstile";

export const authRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * Custom bootstrap endpoint returning current session, credit balance, daily refill status,
 * admin flag, and public client config (Turnstile site key, payments enabled toggle).
 */
authRoutes.get("/me", async (c) => {
  const user = c.get("user");
  const paymentsEnabled = c.env.PAYMENTS_ENABLED === "true";
  const googleAuthEnabled = Boolean(c.env.GOOGLE_CLIENT_ID && c.env.GOOGLE_CLIENT_SECRET);
  const resendEnabled = Boolean(c.env.RESEND_API_KEY);
  const turnstileSiteKey = c.env.TURNSTILE_SITE_KEY || "";

  if (!user) {
    const body: AuthMeResponse = {
      authenticated: false,
      user: null,
      credits: 0,
      dailyRefillGrantedToday: false,
      isPaidUser: false,
      isAdmin: false,
      paymentsEnabled,
      turnstileSiteKey,
      googleAuthEnabled,
      resendEnabled,
    };
    return c.json(body);
  }

  const db = getDb(c.env.DB);
  await ensureSignupBonus(db, user.id);
  const refill = await ensureDailyFreeRefill(db, user.id);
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
    turnstileSiteKey,
    googleAuthEnabled,
    resendEnabled,
  };

  return c.json(body);
});

/**
 * Forward all Better Auth requests (/api/auth/*).
 * Enforces Cloudflare Turnstile verification on magic-link sign-up / sign-in requests.
 */
authRoutes.on(["GET", "POST"], "/*", async (c) => {
  const path = new URL(c.req.url).pathname;

  if (c.req.method === "POST" && path.endsWith("/sign-in/magic-link")) {
    const turnstileToken = c.req.header("x-turnstile-token");
    const check = await verifyTurnstileToken(c.env, turnstileToken, getClientIp(c.req.raw));
    if (!check.ok) {
      return c.json({ error: check.error || "Bot verification failed" }, 400);
    }
  }

  const auth = createAuth(c.env, c.req.url);
  return auth.handler(c.req.raw);
});
