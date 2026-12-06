import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { getPlanById } from "../../shared/config";
import { isAdminPanelRole, isOwnerEmail } from "../../shared/rbac";
import type { AuthMeResponse, JobParams } from "../../shared/types";
import { getDb } from "../db";
import { jobs, userPlans, users } from "../db/schema";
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
      plan: {
        id: "free",
        name: "Free",
        billingInterval: "monthly",
        status: "active",
        trialEndsAt: null,
      },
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
  const grantedSignup = await ensureSignupBonus(db, user.id);
  const refill = grantedSignup
    ? { grantedNow: false, alreadyGrantedToday: false }
    : await ensureDailyFreeRefill(db, user.id);

  const [credits, paid, dbUser, planRow] = await Promise.all([
    getCreditBalance(db, user.id),
    isPaidUser(db, user.id),
    db.select({ createdAt: users.createdAt }).from(users).where(eq(users.id, user.id)).get(),
    db.select().from(userPlans).where(eq(userPlans.userId, user.id)).get(),
  ]);

  const isAdmin = isAdminPanelRole(user.role);

  const planMeta = planRow ? getPlanById(planRow.planId) : undefined;
  const effectiveEnd = planRow?.currentPeriodEnd ?? planRow?.trialEndsAt ?? null;
  const isExpired = Boolean(effectiveEnd && effectiveEnd.getTime() < Date.now());
  const effectiveStatus = !planMeta || !planRow
    ? "active"
    : planRow.status === "canceled" || isExpired
      ? "expired"
      : planRow.cancelAtPeriodEnd
        ? "canceled_at_period_end"
        : planRow.status;

  const plan: AuthMeResponse["plan"] =
    planMeta && planRow
      ? {
          id: planMeta.id,
          name: planMeta.name,
          billingInterval: planRow.billingInterval === "yearly" ? "yearly" : "monthly",
          status: effectiveStatus,
          trialEndsAt: planRow.trialEndsAt ? planRow.trialEndsAt.toISOString() : null,
          currentPeriodEnd: effectiveEnd ? effectiveEnd.toISOString() : null,
          cancelAtPeriodEnd: Boolean(planRow.cancelAtPeriodEnd),
          scheduledPlanId: (planRow.scheduledPlanId as AuthMeResponse["plan"]["scheduledPlanId"]) ?? null,
        }
      : {
          id: "free",
          name: "Free",
          billingInterval: "monthly",
          status: "active",
          trialEndsAt: null,
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false,
          scheduledPlanId: null,
        };

  const body: AuthMeResponse = {
    authenticated: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      createdAt: (dbUser?.createdAt ?? new Date()).toISOString(),
    },
    plan,
    credits,
    dailyRefillGrantedToday: refill.alreadyGrantedToday,
    isPaidUser: paid || isAdmin || plan.id !== "free",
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

authRoutes.delete("/account", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  if (user.role === "owner" || isOwnerEmail(user.email)) {
    return c.json({ error: "The owner account cannot be deleted." }, 403);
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

authRoutes.on(["GET", "POST"], "/*", async (c) => {
  const path = new URL(c.req.url).pathname;

  if (
    c.req.method === "POST" &&
    (path.endsWith("/sign-in/magic-link") ||
      path.endsWith("/email-otp/send-verification-otp") ||
      path.endsWith("/request-password-reset") ||
      path.endsWith("/forget-password")) &&
    !c.env.RESEND_API_KEY
  ) {
    return c.json(
      { error: "Email delivery is not configured; use password sign-in." },
      503
    );
  }

  if (
    c.req.method === "POST" &&
    (path.endsWith("/sign-in/magic-link") ||
      path.endsWith("/sign-up/email") ||
      path.endsWith("/email-otp/send-verification-otp") ||
      path.endsWith("/request-password-reset") ||
      path.endsWith("/forget-password"))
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
