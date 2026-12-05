import { desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import {
  CREDIT_PACKS,
  getCreditPackById,
  getPlanById,
  getPlanPriceUsd,
  PLANS,
  type BillingInterval,
  type PlanId,
} from "../../shared/config";
import type { CheckoutResponse, PaymentRecord } from "../../shared/types";
import { getDb } from "../db";
import { couponRedemptions, coupons, payments, waitlist } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { consumeDailyQuota, getClientIp } from "../lib/rate-limit";

export const paymentsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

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
      success_url: `${appUrl}/dashboard?checkout=success&plan=${plan.id}#subscription`,
      cancel_url: `${appUrl}/dashboard?checkout=cancelled#subscription`,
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
