import { desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { getPackById, PRICING_PACKS, type PackId } from "../../shared/config";
import type { CheckoutResponse, PaymentRecord } from "../../shared/types";
import { getDb } from "../db";
import { payments, waitlist } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { consumeDailyQuota, getClientIp } from "../lib/rate-limit";

export const paymentsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

const waitlistSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(255),
});

const checkoutSchema = z.object({
  packId: z.enum(["starter", "plus", "max", "creator", "pro", "studio"]),
});

function getCreemProductId(env: WorkerEnv, packId: PackId): string | undefined {
  switch (packId) {
    case "starter":
      return env.CREEM_PRODUCT_STARTER;
    case "plus":
      return env.CREEM_PRODUCT_PRO;
    case "max":
      return env.CREEM_PRODUCT_STUDIO;
    default:
      return env.CREEM_PRODUCT_MONTHLY;
  }
}

/** Public pricing status and packs catalog */
paymentsRoutes.get("/pricing/status", (c) => {
  return c.json({
    paymentsEnabled: c.env.PAYMENTS_ENABLED === "true",
    creemConfigured: Boolean(c.env.CREEM_API_KEY),
    nowPaymentsConfigured: Boolean(c.env.NOWPAYMENTS_API_KEY),
    packs: PRICING_PACKS,
  });
});

/** GET /api/payments — authenticated user's payment history for Dashboard Billing */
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

/** Save email to D1 waitlist */
paymentsRoutes.post("/waitlist", async (c) => {
  const db = getDb(c.env.DB);
  const ip = getClientIp(c.req.raw);

  const quota = await consumeDailyQuota(db, `ip:waitlist:${ip}`, 10);
  if (!quota.allowed) {
    return c.json({ error: "Too many waitlist requests today. Please try again tomorrow." }, 429);
  }

  const raw = await c.req.json().catch(() => null);
  const parsed = waitlistSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid email address." }, 400);
  }

  const normalized = parsed.data.email.toLowerCase();
  await db
    .insert(waitlist)
    .values({
      email: normalized,
      createdAt: new Date(),
    })
    .onConflictDoNothing({ target: waitlist.email });

  return c.json({
    joined: true,
    email: normalized,
    message: "You're on the list! We'll email you as soon as card billing & API keys launch.",
  });
});

/**
 * POST /api/pay/creem — stays disabled unless CREEM_API_KEY is configured
 */
paymentsRoutes.post("/pay/creem", async (c) => {
  if (c.env.PAYMENTS_ENABLED !== "true" || !c.env.CREEM_API_KEY) {
    return c.json(
      { enabled: false, error: "Card checkout via Creem is coming soon. Pay with crypto now!" },
      503
    );
  }

  const user = c.get("user");
  if (!user) return c.json({ error: "Please sign in before purchasing credits." }, 401);

  const raw = await c.req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return c.json({ error: "Invalid pack selected." }, 400);

  const pack = getPackById(parsed.data.packId);
  if (!pack) return c.json({ error: "Unknown pack." }, 404);

  const productId = getCreemProductId(c.env, pack.id)?.trim();
  if (!productId) {
    return c.json({ error: "Creem product ID not configured." }, 503);
  }

  const paymentId = crypto.randomUUID();
  const appUrl = (c.env.APP_URL || new URL(c.req.url).origin).replace(/\/$/, "");
  const apiBase = (c.env.CREEM_API_BASE || "https://api.creem.io").replace(/\/$/, "");

  const res = await fetch(`${apiBase}/v1/checkouts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": c.env.CREEM_API_KEY.trim(),
    },
    body: JSON.stringify({
      product_id: productId,
      request_id: paymentId,
      customer: { email: user.email, name: user.name },
      success_url: `${appUrl}/dashboard/billing?checkout=success&provider=creem`,
      metadata: { paymentId, userId: user.id, packId: pack.id, credits: pack.credits },
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    checkout_url?: string;
    message?: string;
  };

  if (!res.ok || !data.checkout_url) {
    return c.json({ error: data.message || "Could not create Creem checkout session." }, 502);
  }

  const db = getDb(c.env.DB);
  await db.insert(payments).values({
    id: paymentId,
    provider: "creem",
    providerRef: data.id || paymentId,
    userId: user.id,
    amount: pack.priceCents,
    credits: pack.credits,
    status: "pending",
    raw: JSON.stringify({ packId: pack.id, checkoutId: data.id }),
    createdAt: new Date(),
  });

  const body: CheckoutResponse = {
    checkoutUrl: data.checkout_url,
    provider: "creem",
    paymentId,
  };
  return c.json(body);
});

/**
 * POST /api/pay/nowpayments
 * Live NOWPayments crypto invoice checkout for one-time credit packs AND one-month-at-a-time monthly passes.
 * Uses `order_id = paymentId`, `ipn_callback_url = https://beverlyflow.xyz/api/webhooks/nowpayments`.
 */
paymentsRoutes.post("/pay/nowpayments", async (c) => {
  if (c.env.PAYMENTS_ENABLED !== "true") {
    return c.json({ enabled: false, error: "Crypto payments are currently paused." }, 503);
  }

  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Please sign in before purchasing credits." }, 401);
  }

  const raw = await c.req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: "Invalid pack selected." }, 400);
  }

  const pack = getPackById(parsed.data.packId);
  if (!pack) return c.json({ error: "Unknown pack." }, 404);

  const apiKey = c.env.NOWPAYMENTS_API_KEY?.trim();
  if (!apiKey) {
    return c.json({ error: "NOWPayments API key is not configured." }, 503);
  }

  const paymentId = crypto.randomUUID();
  const appUrl = (c.env.APP_URL || "https://beverlyflow.xyz").replace(/\/$/, "");
  const apiBase = (c.env.NOWPAYMENTS_API_BASE || "https://api.nowpayments.io").replace(/\/$/, "");

  const res = await fetch(`${apiBase}/v1/invoice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      price_amount: pack.priceUsd,
      price_currency: "usd",
      order_id: paymentId,
      order_description: `BeverlyFlow ${pack.name} (${pack.credits} credits)`,
      ipn_callback_url: `${appUrl}/api/webhooks/nowpayments`,
      success_url: `${appUrl}/dashboard/billing?checkout=success&provider=nowpayments`,
      cancel_url: `${appUrl}/dashboard/billing?checkout=cancelled`,
    }),
  });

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

  const db = getDb(c.env.DB);
  await db.insert(payments).values({
    id: paymentId,
    provider: "nowpayments",
    providerRef: String(data.id ?? paymentId),
    userId: user.id,
    amount: pack.priceCents,
    credits: pack.credits,
    status: "pending",
    raw: JSON.stringify({ packId: pack.id, invoiceId: data.id, invoiceUrl: data.invoice_url }),
    createdAt: new Date(),
  });

  const body: CheckoutResponse = {
    checkoutUrl: data.invoice_url,
    provider: "nowpayments",
    paymentId,
  };
  return c.json(body);
});
