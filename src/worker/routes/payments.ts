import { Hono } from "hono";
import { z } from "zod";
import { getPackById, PRICING_PACKS, type PackId } from "../../shared/config";
import type { CheckoutResponse } from "../../shared/types";
import { getDb } from "../db";
import { payments, waitlist } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { consumeDailyQuota, getClientIp } from "../lib/rate-limit";

export const paymentsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

const waitlistSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(255),
});

const checkoutSchema = z.object({
  packId: z.enum(["starter", "pro", "studio", "monthly"]),
});

function getCreemProductId(env: WorkerEnv, packId: PackId): string | undefined {
  switch (packId) {
    case "starter":
      return env.CREEM_PRODUCT_STARTER;
    case "pro":
      return env.CREEM_PRODUCT_PRO;
    case "studio":
      return env.CREEM_PRODUCT_STUDIO;
    case "monthly":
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

/** Save email to D1 waitlist when PAYMENTS_ENABLED=false */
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
    message: "You're on the waitlist! We'll email you as soon as credit packs open.",
  });
});

/**
 * POST /api/pay/creem
 * Creates a Creem checkout session for one-time packs or the Monthly Creator subscription.
 * Disabled by default when PAYMENTS_ENABLED !== "true".
 */
paymentsRoutes.post("/pay/creem", async (c) => {
  if (c.env.PAYMENTS_ENABLED !== "true") {
    return c.json(
      {
        enabled: false,
        error: "Payments are coming soon. Join the waitlist on the Pricing page to get early access.",
      },
      503
    );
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

  const apiKey = c.env.CREEM_API_KEY?.trim();
  const productId = getCreemProductId(c.env, pack.id)?.trim();
  if (!apiKey || !productId) {
    return c.json(
      { error: "Creem checkout is not fully configured yet (missing API key or product ID)." },
      503
    );
  }

  const paymentId = crypto.randomUUID();
  const appUrl = c.env.APP_URL || new URL(c.req.url).origin;
  const apiBase = (c.env.CREEM_API_BASE || "https://api.creem.io").replace(/\/$/, "");

  const res = await fetch(`${apiBase}/v1/checkouts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      product_id: productId,
      request_id: paymentId,
      customer: {
        email: user.email,
        name: user.name,
      },
      success_url: `${appUrl}/dashboard?checkout=success&provider=creem`,
      metadata: {
        paymentId,
        userId: user.id,
        packId: pack.id,
        credits: pack.credits,
      },
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    checkout_url?: string;
    message?: string;
  };

  if (!res.ok || !data.checkout_url) {
    console.error("[Creem] Checkout creation failed:", res.status, data);
    return c.json(
      { error: data.message || "Could not create Creem checkout session." },
      502
    );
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
 * Creates a NOWPayments crypto invoice for one-time credit packs.
 * Disabled by default when PAYMENTS_ENABLED !== "true".
 */
paymentsRoutes.post("/pay/nowpayments", async (c) => {
  if (c.env.PAYMENTS_ENABLED !== "true") {
    return c.json(
      {
        enabled: false,
        error: "Crypto payments are coming soon. Join the waitlist on the Pricing page.",
      },
      503
    );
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
  if (pack.billing === "monthly") {
    return c.json(
      { error: "Monthly recurring subscriptions are billed via Creem. Choose a credit pack for crypto." },
      400
    );
  }

  const apiKey = c.env.NOWPAYMENTS_API_KEY?.trim();
  if (!apiKey) {
    return c.json({ error: "NOWPayments API key is not configured." }, 503);
  }

  const paymentId = crypto.randomUUID();
  const appUrl = c.env.APP_URL || new URL(c.req.url).origin;
  const apiBase = (c.env.NOWPAYMENTS_API_BASE || "https://api.nowpayments.io").replace(/\/$/, "");

  const orderId = `${paymentId}|${user.id}|${pack.id}`;

  const res = await fetch(`${apiBase}/v1/invoice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      price_amount: pack.priceUsd,
      price_currency: "usd",
      order_id: orderId,
      order_description: `BeverlyFlow ${pack.name} (${pack.credits} credits)`,
      ipn_callback_url: `${appUrl}/api/webhooks/nowpayments`,
      success_url: `${appUrl}/dashboard?checkout=success&provider=nowpayments`,
      cancel_url: `${appUrl}/pricing?checkout=cancelled`,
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
      { error: data.message || "Could not create NOWPayments invoice." },
      502
    );
  }

  const db = getDb(c.env.DB);
  await db.insert(payments).values({
    id: paymentId,
    provider: "nowpayments",
    providerRef: String(data.id ?? orderId),
    userId: user.id,
    amount: pack.priceCents,
    credits: pack.credits,
    status: "pending",
    raw: JSON.stringify({ packId: pack.id, invoiceId: data.id, orderId }),
    createdAt: new Date(),
  });

  const body: CheckoutResponse = {
    checkoutUrl: data.invoice_url,
    provider: "nowpayments",
    paymentId,
  };
  return c.json(body);
});
