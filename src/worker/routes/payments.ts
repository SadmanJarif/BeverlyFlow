import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import {
  BRAND,
  CREDIT_PACKS,
  getCreditPackById,
  getPlanById,
  getPlanPriceUsd,
  PLANS,
  type BillingInterval,
  type PlanId,
} from "../../shared/config";
import type {
  BillingOverviewResponse,
  CheckoutResponse,
  InvoiceRecord,
  PaymentRecord,
} from "../../shared/types";
import { getDb } from "../db";
import {
  couponRedemptions,
  coupons,
  creditsLedger,
  invoices,
  jobs,
  payments,
  userPlans,
  v1Removals,
  waitlist,
} from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { getCreditBalance } from "../lib/credits";
import { consumeDailyQuota, getClientIp } from "../lib/rate-limit";

export const paymentsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

const PLAN_TIER_RANK: Record<PlanId, number> = {
  starter: 1,
  grow: 2,
  scale: 3,
  pro: 4,
};

const DAY_MS = 24 * 60 * 60 * 1000;
const REFUND_POLICY_DAYS = 7;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const waitlistSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(255),
});

const checkoutSchema = z.object({
  planId: z.enum(["starter", "grow", "scale", "pro"]).optional(),
  packId: z.string().optional(),
  topupPackId: z.enum(["pack_50", "pack_150", "pack_400"]).optional(),
  interval: z.enum(["monthly", "yearly"]).default("monthly"),
  trial: z.boolean().default(true),
});

paymentsRoutes.get("/pricing/status", (c) => {
  return c.json({
    paymentsEnabled: c.env.PAYMENTS_ENABLED === "true",
    creemConfigured: Boolean(c.env.CREEM_API_KEY),
    nowPaymentsConfigured: Boolean(c.env.NOWPAYMENTS_API_KEY),
    plans: PLANS,
    creditPacks: CREDIT_PACKS,
  });
});

paymentsRoutes.get("/payments", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const rows = await db
    .select()
    .from(payments)
    .where(eq(payments.userId, user.id))
    .orderBy(desc(payments.createdAt))
    .limit(50);

  const list: PaymentRecord[] = rows.map((r) => ({
    id: r.id,
    provider: r.provider,
    providerRef: r.providerRef,
    userId: r.userId,
    amount: r.amount,
    credits: r.credits,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  return c.json({ payments: list });
});

paymentsRoutes.post("/waitlist", async (c) => {
  const db = getDb(c.env.DB);
  const ip = getClientIp(c.req.raw);

  const quota = await consumeDailyQuota(db, `ip:waitlist:${ip}`, 10);
  if (!quota.allowed) {
    return c.json({ error: "Too many waitlist requests today." }, 429);
  }

  const raw = await c.req.json().catch(() => null);
  const parsed = waitlistSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid email address." }, 400);
  }

  const normalized = parsed.data.email.toLowerCase();
  await db
    .insert(waitlist)
    .values({ email: normalized, createdAt: new Date() })
    .onConflictDoNothing({ target: waitlist.email });

  return c.json({ joined: true, email: normalized });
});

/**
 * POST /api/pay/nowpayments
 * Supports all 4 plans (Starter, Grow, Scale, Pro) with Monthly/Yearly and $1 one-day trial invoices,
 * plus one-time Credit Pack top-ups (`topupPackId`: pack_50 | pack_150 | pack_400).
 * Preserves live NOWPayments invoice creation + order_id = paymentId + IPN webhook verification.
 */
paymentsRoutes.post("/pay/nowpayments", async (c) => {
  if (c.env.PAYMENTS_ENABLED !== "true") {
    return c.json({ enabled: false, error: "Payments are currently paused." }, 503);
  }

  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Please sign in before starting a plan or top-up." }, 401);
  }

  const raw = await c.req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: "Invalid plan or credit pack selection." }, 400);
  }

  const apiKey = c.env.NOWPAYMENTS_API_KEY?.trim();
  if (!apiKey) {
    return c.json({ error: "NOWPayments API key is not configured." }, 503);
  }

  const db = getDb(c.env.DB);
  const paymentId = crypto.randomUUID();
  const appUrl = (c.env.APP_URL || "https://beverlyflow.xyz").replace(/\/$/, "");
  const apiBase = (c.env.NOWPAYMENTS_API_BASE || "https://api.nowpayments.io").replace(/\/$/, "");

  // One-time credit pack top-up branch (does not alter userPlans on webhook)
  if (parsed.data.topupPackId) {
    const topup = getCreditPackById(parsed.data.topupPackId);
    if (!topup) return c.json({ error: "Unknown credit pack." }, 404);

    const amountCents = Math.round(topup.priceUsd * 100);
    const res = await fetch(`${apiBase}/v1/invoice`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        price_amount: topup.priceUsd,
        price_currency: "usd",
        order_id: paymentId,
        order_description: `BeverlyFlow Top-Up ${topup.name} (${topup.credits} credits)`,
        ipn_callback_url: `${appUrl}/api/webhooks/nowpayments`,
        success_url: `${appUrl}/dashboard?checkout=success&pack=${topup.id}#subscription`,
        cancel_url: `${appUrl}/dashboard?checkout=cancelled#subscription`,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string | number;
      invoice_url?: string;
      message?: string;
    };
    if (!res.ok || !data.invoice_url) {
      console.error("[NOWPayments] Top-up invoice failed:", res.status, data);
      return c.json(
        { error: data.message || "Could not create NOWPayments top-up invoice." },
        502
      );
    }

    await db.insert(payments).values({
      id: paymentId,
      provider: "nowpayments",
      providerRef: String(data.id ?? paymentId),
      userId: user.id,
      amount: amountCents,
      credits: topup.credits,
      status: "pending",
      raw: JSON.stringify({
        topupPackId: topup.id,
        isTrial: false,
        invoiceId: data.id,
        invoiceUrl: data.invoice_url,
      }),
      createdAt: new Date(),
    });

    const body: CheckoutResponse = {
      checkoutUrl: data.invoice_url,
      provider: "nowpayments",
      paymentId,
    };
    return c.json(body);
  }

  // Subscription / $1 trial branch
  const rawId = parsed.data.planId ?? parsed.data.packId ?? "grow";
  const mappedId: PlanId =
    rawId === "starter" || rawId === "grow" || rawId === "scale" || rawId === "pro"
      ? rawId
      : rawId === "plus"
        ? "grow"
        : rawId === "max"
          ? "scale"
          : "starter";

  const plan = getPlanById(mappedId);
  if (!plan) return c.json({ error: "Unknown plan." }, 404);

  const interval: BillingInterval = parsed.data.interval;
  const isTrial = parsed.data.trial;
  let priceUsd = getPlanPriceUsd(plan, interval, isTrial);

  // Optional checkout coupon discount (percent or fixed cents)
  let appliedCouponId: string | null = null;
  let discountCents = 0;
  const rawCode =
    typeof (raw as Record<string, unknown>)?.couponCode === "string"
      ? String((raw as Record<string, unknown>).couponCode).trim().toUpperCase()
      : "";

  if (rawCode && !isTrial) {
    const coupon = await db.select().from(coupons).where(eq(coupons.code, rawCode)).get();
    if (
      coupon &&
      coupon.active &&
      coupon.type !== "credits" &&
      (!coupon.expiresAt || coupon.expiresAt.getTime() > Date.now()) &&
      (coupon.maxUses === null || coupon.usedCount < coupon.maxUses)
    ) {
      const allowedPlans: string[] = JSON.parse(coupon.appliesToPlans || "[]");
      if (allowedPlans.length === 0 || allowedPlans.includes(plan.id)) {
        const baseCents = Math.round(priceUsd * 100);
        discountCents =
          coupon.type === "percent"
            ? Math.round((baseCents * Math.min(100, coupon.value)) / 100)
            : Math.min(baseCents - 100, coupon.value);
        if (discountCents > 0) {
          priceUsd = Math.max(1, Number(((baseCents - discountCents) / 100).toFixed(2)));
          appliedCouponId = coupon.id;
        }
      }
    }
  }

  const amountCents = Math.round(priceUsd * 100);
  const orderDescription = isTrial
    ? `BeverlyFlow ${plan.name} $1 Trial (${plan.credits} credits)`
    : `BeverlyFlow ${plan.name} ${interval} (${plan.credits} credits)${rawCode && appliedCouponId ? ` [${rawCode}]` : ""}`;

  const res = await fetch(`${apiBase}/v1/invoice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      price_amount: priceUsd,
      price_currency: "usd",
      order_id: paymentId,
      order_description: orderDescription,
      ipn_callback_url: `${appUrl}/api/webhooks/nowpayments`,
      success_url: `${appUrl}/dashboard/billing?checkout=success&plan=${plan.id}`,
      cancel_url: `${appUrl}/dashboard/billing?checkout=cancelled`,
    }),
  });

  if (appliedCouponId && res.ok) {
    await db
      .update(coupons)
      .set({ usedCount: sql`${coupons.usedCount} + 1` })
      .where(eq(coupons.id, appliedCouponId));
    await db.insert(couponRedemptions).values({
      id: `crd_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`,
      couponId: appliedCouponId,
      userId: user.id,
      paymentId,
      discountCents,
      creditsGranted: 0,
      createdAt: new Date(),
    });
  }

  const data = (await res.json().catch(() => ({}))) as {
    id?: string | number;
    invoice_url?: string;
    message?: string;
  };

  if (!res.ok || !data.invoice_url) {
    console.error("[NOWPayments] Invoice creation failed:", res.status, data);
    return c.json(
      { error: data.message || "Could not create NOWPayments crypto invoice." },
      502
    );
  }

  await db.insert(payments).values({
    id: paymentId,
    provider: "nowpayments",
    providerRef: String(data.id ?? paymentId),
    userId: user.id,
    amount: amountCents,
    credits: plan.credits,
    status: "pending",
    raw: JSON.stringify({
      planId: plan.id,
      interval,
      isTrial,
      orderDescription,
      invoiceId: data.id,
      invoiceUrl: data.invoice_url,
    }),
    createdAt: new Date(),
  });

  const body: CheckoutResponse = {
    checkoutUrl: data.invoice_url,
    provider: "nowpayments",
    paymentId,
  };
  return c.json(body);
});

/**
 * GET /api/billing/overview
 * Full prepaid subscription status, monthly credit usage, 7-day refund eligibility, payments & invoices.
 */
paymentsRoutes.get("/billing/overview", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [credits, planRow, paymentRows, invoiceRows, ledgerMonth, jobsMonth, v1Month] =
    await Promise.all([
      getCreditBalance(db, user.id),
      db.select().from(userPlans).where(eq(userPlans.userId, user.id)).get(),
      db
        .select()
        .from(payments)
        .where(eq(payments.userId, user.id))
        .orderBy(desc(payments.createdAt))
        .limit(50),
      db
        .select()
        .from(invoices)
        .where(eq(invoices.userId, user.id))
        .orderBy(desc(invoices.createdAt))
        .limit(50),
      db
        .select({ total: sql<number>`COALESCE(SUM(ABS(${creditsLedger.delta})), 0)` })
        .from(creditsLedger)
        .where(
          and(
            eq(creditsLedger.userId, user.id),
            lt(creditsLedger.delta, 0),
            gte(creditsLedger.createdAt, monthStart)
          )
        )
        .get(),
      db
        .select({ count: sql<number>`COUNT(*)` })
        .from(jobs)
        .where(and(eq(jobs.userId, user.id), gte(jobs.createdAt, monthStart)))
        .get(),
      db
        .select({ count: sql<number>`COUNT(*)` })
        .from(v1Removals)
        .where(and(eq(v1Removals.userId, user.id), gte(v1Removals.createdAt, monthStart)))
        .get(),
    ]);

  const planMeta = planRow ? getPlanById(planRow.planId) : undefined;
  const effectiveEnd = planRow?.currentPeriodEnd ?? planRow?.trialEndsAt ?? null;
  const effectiveStart = planRow?.currentPeriodStart ?? planRow?.updatedAt ?? null;
  const msRemaining = effectiveEnd ? effectiveEnd.getTime() - now.getTime() : 0;
  const daysRemaining = effectiveEnd ? Math.max(0, Math.ceil(msRemaining / DAY_MS)) : 0;
  const isExpired = Boolean(planRow && effectiveEnd && effectiveEnd.getTime() < now.getTime());

  const computedStatus: BillingOverviewResponse["plan"]["status"] = !planMeta || !planRow
    ? "free"
    : planRow.status === "canceled" || isExpired
      ? "expired"
      : planRow.cancelAtPeriodEnd
        ? "canceled_at_period_end"
        : planRow.status === "trialing"
          ? "trialing"
          : "active";

  const renewalReminderDue = Boolean(
    planMeta &&
      effectiveEnd &&
      computedStatus !== "expired" &&
      msRemaining > 0 &&
      msRemaining <= 3 * DAY_MS
  );

  // 7-day unused-credits refund eligibility (matches /refund-policy)
  const latestCompleted = paymentRows.find((p) => p.status === "completed");
  const refundEligible = Boolean(
    latestCompleted &&
      now.getTime() - latestCompleted.createdAt.getTime() <= REFUND_POLICY_DAYS * DAY_MS &&
      credits >= latestCompleted.credits
  );

  const invoiceByPaymentId = new Map(invoiceRows.map((inv) => [inv.paymentId, inv]));

  const formattedInvoices: InvoiceRecord[] = invoiceRows.map((inv) => ({
    id: inv.id,
    paymentId: inv.paymentId,
    invoiceNumber: inv.invoiceNumber,
    planId: inv.planId,
    billingInterval: inv.billingInterval,
    description: inv.description,
    amountCents: inv.amountCents,
    credits: inv.credits,
    currency: inv.currency,
    status: inv.status,
    periodStart: inv.periodStart ? inv.periodStart.toISOString() : null,
    periodEnd: inv.periodEnd ? inv.periodEnd.toISOString() : null,
    createdAt: inv.createdAt.toISOString(),
    receiptUrl: `/api/billing/invoices/${encodeURIComponent(inv.id)}/receipt`,
  }));

  const formattedPayments = paymentRows.map((r) => {
    let description = "BeverlyFlow Credits";
    let invoiceUrl: string | null = null;
    try {
      const parsed = JSON.parse(r.raw || "{}") as Record<string, unknown>;
      if (typeof parsed.invoiceUrl === "string") invoiceUrl = parsed.invoiceUrl;
      else if (typeof parsed.invoice_url === "string") invoiceUrl = parsed.invoice_url;
      if (typeof parsed.orderDescription === "string" && parsed.orderDescription) {
        description = parsed.orderDescription;
      } else if (typeof parsed.planId === "string") {
        const p = getPlanById(parsed.planId);
        description = p ? `BeverlyFlow ${p.name}` : description;
      } else if (typeof parsed.topupPackId === "string") {
        const pk = getCreditPackById(parsed.topupPackId);
        description = pk ? `Top-Up ${pk.name}` : description;
      }
    } catch {
      // ignore
    }
    const inv = invoiceByPaymentId.get(r.id);
    return {
      id: r.id,
      provider: r.provider,
      providerRef: r.providerRef,
      userId: r.userId,
      amount: r.amount,
      credits: r.credits,
      status: r.status,
      description,
      invoiceUrl,
      invoiceId: inv?.id ?? (r.status === "completed" ? r.id : null),
      invoiceNumber: inv?.invoiceNumber ?? null,
      createdAt: r.createdAt.toISOString(),
    };
  });

  const body: BillingOverviewResponse = {
    plan: {
      id: planMeta ? planMeta.id : "free",
      name: planMeta ? planMeta.name : "Free",
      billingInterval: planRow?.billingInterval === "yearly" ? "yearly" : "monthly",
      status: computedStatus,
      currentPeriodStart: effectiveStart ? effectiveStart.toISOString() : null,
      currentPeriodEnd: effectiveEnd ? effectiveEnd.toISOString() : null,
      daysRemaining,
      cancelAtPeriodEnd: Boolean(planRow?.cancelAtPeriodEnd),
      cancelReason: planRow?.cancelReason ?? null,
      scheduledPlanId: (planRow?.scheduledPlanId as PlanId | null) ?? null,
      scheduledInterval: (planRow?.scheduledInterval as BillingInterval | null) ?? null,
      renewalReminderDue,
    },
    credits,
    creditsUsedThisMonth: Number(ledgerMonth?.total ?? 0),
    jobsThisMonth: Number(jobsMonth?.count ?? 0) + Number(v1Month?.count ?? 0),
    refundPolicyDays: REFUND_POLICY_DAYS,
    refundEligible,
    payments: formattedPayments,
    invoices: formattedInvoices,
  };

  return c.json(body);
});

const cancelSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

/**
 * POST /api/billing/cancel
 * Sets cancel_at_period_end = true; user retains full access until current_period_end.
 */
paymentsRoutes.post("/billing/cancel", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const raw = await c.req.json().catch(() => ({}));
  const parsed = cancelSchema.safeParse(raw);
  const reason = parsed.success ? parsed.data.reason || null : null;

  const db = getDb(c.env.DB);
  const existing = await db.select().from(userPlans).where(eq(userPlans.userId, user.id)).get();
  if (!existing) {
    return c.json({ error: "No active paid plan to cancel." }, 400);
  }

  await db
    .update(userPlans)
    .set({
      cancelAtPeriodEnd: true,
      cancelReason: reason,
      scheduledPlanId: null,
      scheduledInterval: null,
      updatedAt: new Date(),
    })
    .where(eq(userPlans.userId, user.id));

  const periodEndIso = (existing.currentPeriodEnd ?? existing.trialEndsAt)?.toISOString() ?? null;
  if (user.email) {
    const planMeta = getPlanById(existing.planId);
    const { buildSubscriptionCancelEmail, sendTransactionalEmail } = await import("../lib/email");
    await sendTransactionalEmail(c.env, {
      to: user.email,
      ...buildSubscriptionCancelEmail({
        planName: planMeta?.name || existing.planId,
        currentPeriodEnd: periodEndIso,
      }),
    });
  }

  return c.json({
    ok: true,
    cancelAtPeriodEnd: true,
    currentPeriodEnd: periodEndIso,
  });
});

/**
 * POST /api/billing/resume
 * Clears cancel_at_period_end before period expiry.
 */
paymentsRoutes.post("/billing/resume", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const existing = await db.select().from(userPlans).where(eq(userPlans.userId, user.id)).get();
  if (!existing) {
    return c.json({ error: "No plan found to resume." }, 404);
  }
  const end = existing.currentPeriodEnd ?? existing.trialEndsAt;
  if (end && end.getTime() < Date.now()) {
    return c.json({ error: "Your prepaid period has already ended. Please renew your plan." }, 400);
  }

  await db
    .update(userPlans)
    .set({
      cancelAtPeriodEnd: false,
      cancelReason: null,
      updatedAt: new Date(),
    })
    .where(eq(userPlans.userId, user.id));

  return c.json({ ok: true, cancelAtPeriodEnd: false });
});

const changePlanSchema = z.object({
  targetPlanId: z.enum(["starter", "grow", "scale", "pro"]),
  interval: z.enum(["monthly", "yearly"]).default("monthly"),
});

/**
 * POST /api/billing/change-plan
 * Upgrade -> creates a pro-rated NOWPayments checkout for the remaining-days difference.
 * Downgrade -> schedules targetPlanId to apply at current_period_end (zero immediate charge).
 */
paymentsRoutes.post("/billing/change-plan", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const raw = await c.req.json().catch(() => null);
  const parsed = changePlanSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: "Invalid plan selection." }, 400);
  }

  const targetPlan = getPlanById(parsed.data.targetPlanId);
  if (!targetPlan) return c.json({ error: "Unknown plan." }, 404);

  const db = getDb(c.env.DB);
  const existing = await db.select().from(userPlans).where(eq(userPlans.userId, user.id)).get();
  const currentPlan = existing ? getPlanById(existing.planId) : undefined;
  const now = new Date();
  const effectiveEnd = existing?.currentPeriodEnd ?? existing?.trialEndsAt ?? null;
  const hasActivePeriod = Boolean(
    currentPlan && existing && effectiveEnd && effectiveEnd.getTime() > now.getTime() && existing.status !== "canceled"
  );

  // Downgrade path: schedule at period end
  if (
    hasActivePeriod &&
    currentPlan &&
    PLAN_TIER_RANK[targetPlan.id] < PLAN_TIER_RANK[currentPlan.id]
  ) {
    await db
      .update(userPlans)
      .set({
        scheduledPlanId: targetPlan.id,
        scheduledInterval: parsed.data.interval,
        cancelAtPeriodEnd: false,
        updatedAt: now,
      })
      .where(eq(userPlans.userId, user.id));

    return c.json({
      action: "downgrade_scheduled",
      scheduledPlanId: targetPlan.id,
      scheduledInterval: parsed.data.interval,
      effectiveAt: effectiveEnd?.toISOString() ?? null,
    });
  }

  // Upgrade or fresh/expired checkout path: pro-rate difference if upgrading mid-period
  if (c.env.PAYMENTS_ENABLED !== "true" || !c.env.NOWPAYMENTS_API_KEY?.trim()) {
    return c.json({ error: "NOWPayments checkout is currently unavailable." }, 503);
  }

  const targetPriceUsd = getPlanPriceUsd(targetPlan, parsed.data.interval, false);
  let chargeUsd = targetPriceUsd;
  let creditDelta = targetPlan.credits;
  let isUpgrade = false;

  if (hasActivePeriod && currentPlan && effectiveEnd && PLAN_TIER_RANK[targetPlan.id] > PLAN_TIER_RANK[currentPlan.id]) {
    isUpgrade = true;
    const totalDays = existing?.billingInterval === "yearly" ? 365 : 30;
    const remainingDays = Math.min(totalDays, Math.max(0, (effectiveEnd.getTime() - now.getTime()) / DAY_MS));
    const currentPriceUsd = getPlanPriceUsd(
      currentPlan,
      existing?.billingInterval === "yearly" ? "yearly" : "monthly",
      existing?.status === "trialing"
    );
    const unusedCreditUsd = (currentPriceUsd * remainingDays) / totalDays;
    chargeUsd = Math.max(1, Number((targetPriceUsd - unusedCreditUsd).toFixed(2)));
    creditDelta = Math.max(100, targetPlan.credits - currentPlan.credits);
  }

  const paymentId = crypto.randomUUID();
  const appUrl = (c.env.APP_URL || "https://beverlyflow.xyz").replace(/\/$/, "");
  const apiBase = (c.env.NOWPAYMENTS_API_BASE || "https://api.nowpayments.io").replace(/\/$/, "");
  const orderDescription = isUpgrade
    ? `BeverlyFlow Upgrade to ${targetPlan.name} (${parsed.data.interval}, pro-rated)`
    : `BeverlyFlow ${targetPlan.name} ${parsed.data.interval} (${targetPlan.credits} credits)`;

  const res = await fetch(`${apiBase}/v1/invoice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": c.env.NOWPAYMENTS_API_KEY.trim(),
    },
    body: JSON.stringify({
      price_amount: chargeUsd,
      price_currency: "usd",
      order_id: paymentId,
      order_description: orderDescription,
      ipn_callback_url: `${appUrl}/api/webhooks/nowpayments`,
      success_url: `${appUrl}/dashboard/billing?checkout=success&plan=${targetPlan.id}`,
      cancel_url: `${appUrl}/dashboard/billing?checkout=cancelled`,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    id?: string | number;
    invoice_url?: string;
    message?: string;
  };
  if (!res.ok || !data.invoice_url) {
    return c.json({ error: data.message || "Could not create upgrade invoice." }, 502);
  }

  await db.insert(payments).values({
    id: paymentId,
    provider: "nowpayments",
    providerRef: String(data.id ?? paymentId),
    userId: user.id,
    amount: Math.round(chargeUsd * 100),
    credits: creditDelta,
    status: "pending",
    raw: JSON.stringify({
      planId: targetPlan.id,
      interval: parsed.data.interval,
      isTrial: false,
      isUpgrade,
      orderDescription,
      invoiceId: data.id,
      invoiceUrl: data.invoice_url,
    }),
    createdAt: now,
  });

  return c.json({
    action: "checkout",
    checkoutUrl: data.invoice_url,
    chargeUsd,
    creditDelta,
    paymentId,
  });
});

/**
 * GET /api/billing/invoices/:id/receipt
 * Renders a clean printable HTML / Save-as-PDF receipt for a user's invoice or completed payment.
 */
paymentsRoutes.get("/billing/invoices/:id/receipt", async (c) => {
  const user = c.get("user");
  if (!user) return c.text("Unauthorized", 401);

  const id = c.req.param("id");
  const db = getDb(c.env.DB);

  const inv = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.userId, user.id)))
    .get();

  let receiptData: {
    invoiceNumber: string;
    description: string;
    amountCents: number;
    credits: number;
    status: string;
    createdAt: Date;
    paymentRef: string;
    periodStart: Date | null;
    periodEnd: Date | null;
  } | null = null;

  if (inv) {
    const pay = await db.select().from(payments).where(eq(payments.id, inv.paymentId)).get();
    receiptData = {
      invoiceNumber: inv.invoiceNumber,
      description: inv.description,
      amountCents: inv.amountCents,
      credits: inv.credits,
      status: inv.status,
      createdAt: inv.createdAt,
      paymentRef: pay?.providerRef || inv.paymentId,
      periodStart: inv.periodStart,
      periodEnd: inv.periodEnd,
    };
  } else {
    // Fallback for historical completed payments before migration 0006
    const pay = await db
      .select()
      .from(payments)
      .where(and(eq(payments.id, id), eq(payments.userId, user.id)))
      .get();
    if (pay) {
      receiptData = {
        invoiceNumber: `BF-${pay.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase()}`,
        description: `BeverlyFlow Credits (${pay.credits.toLocaleString()} credits)`,
        amountCents: pay.amount,
        credits: pay.credits,
        status: pay.status,
        createdAt: pay.createdAt,
        paymentRef: pay.providerRef,
        periodStart: null,
        periodEnd: null,
      };
    }
  }

  if (!receiptData) return c.text("Receipt not found", 404);

  const fmtDate = (d: Date) =>
    d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const amountStr = `$${(receiptData.amountCents / 100).toFixed(2)} USD`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Receipt ${escapeHtml(receiptData.invoiceNumber)} — ${escapeHtml(BRAND.name)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px 16px; }
    .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 36px; box-shadow: 0 12px 32px rgba(15,23,42,0.06); }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px; gap: 16px; }
    .brand { font-size: 22px; font-weight: 800; color: #4c1d95; letter-spacing: -0.02em; }
    .muted { color: #64748b; font-size: 13px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #dcfce7; color: #166534; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { text-align: left; padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
    th { color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 700; }
    .actions { margin-top: 24px; display: flex; justify-content: flex-end; gap: 10px; }
    .btn { background: #6c47ff; color: #fff; border: 0; padding: 10px 18px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .card { box-shadow: none; border: 0; } .actions { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div>
        <div class="brand">${escapeHtml(BRAND.name)}</div>
        <div class="muted">${escapeHtml(BRAND.url)} · ${escapeHtml(BRAND.supportEmail)}</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700;font-size:15px">Receipt ${escapeHtml(receiptData.invoiceNumber)}</div>
        <div class="muted">${escapeHtml(fmtDate(receiptData.createdAt))}</div>
        <div style="margin-top:6px"><span class="badge">${escapeHtml(receiptData.status)}</span></div>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:20px;flex-wrap:wrap">
      <div>
        <div class="muted">Billed to</div>
        <div style="font-weight:600;margin-top:2px">${escapeHtml(user.name)}</div>
        <div class="muted">${escapeHtml(user.email)}</div>
      </div>
      <div style="text-align:right">
        <div class="muted">Payment Method</div>
        <div style="font-weight:600;margin-top:2px">NOWPayments Crypto</div>
        <div class="muted">Ref: ${escapeHtml(receiptData.paymentRef)}</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="right">Credits</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <div style="font-weight:600">${escapeHtml(receiptData.description)}</div>
            ${
              receiptData.periodStart && receiptData.periodEnd
                ? `<div class="muted">Prepaid period: ${escapeHtml(fmtDate(receiptData.periodStart))} – ${escapeHtml(fmtDate(receiptData.periodEnd))}</div>`
                : ""
            }
          </td>
          <td class="right">+${receiptData.credits.toLocaleString()}</td>
          <td class="right">${escapeHtml(amountStr)}</td>
        </tr>
        <tr>
          <td colspan="2" class="total">Total Paid</td>
          <td class="right total">${escapeHtml(amountStr)}</td>
        </tr>
      </tbody>
    </table>
    <p class="muted">Refund policy: Unused credits are refundable within ${REFUND_POLICY_DAYS} days of purchase (${escapeHtml(BRAND.url)}/refund-policy).</p>
    <div class="actions">
      <button class="btn" onclick="window.print()">Print / Save as PDF</button>
    </div>
  </div>
</body>
</html>`;

  return c.html(html);
});
