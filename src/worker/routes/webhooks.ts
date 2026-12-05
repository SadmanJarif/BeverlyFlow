import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getPackById } from "../../shared/config";
import { getDb } from "../db";
import { payments } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { appendLedgerEntry } from "../lib/credits";
import { verifyCreemSignature, verifyNowPaymentsSignature } from "../lib/signing";

export const webhooksRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * POST /api/webhooks/creem
 * Verifies `creem-signature` (hex HMAC-SHA256 over raw body), records payment, and grants credits idempotently.
 */
webhooksRoutes.post("/creem", async (c) => {
  const secret = c.env.CREEM_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return c.json({ error: "CREEM_WEBHOOK_SECRET not configured" }, 503);
  }

  const rawBody = await c.req.text();
  const signature = c.req.header("creem-signature");
  const valid = await verifyCreemSignature(rawBody, signature, secret);
  if (!valid) {
    return c.json({ error: "Invalid Creem webhook signature" }, 401);
  }

  let event: {
    id?: string;
    eventType?: string;
    object?: {
      id?: string;
      request_id?: string;
      metadata?: Record<string, unknown>;
      order?: { id?: string; amount?: number };
      subscription?: { id?: string; metadata?: Record<string, unknown> };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return c.json({ error: "Invalid JSON payload" }, 400);
  }

  const eventType = event.eventType || "";
  const isFulfillable =
    eventType === "checkout.completed" || eventType === "subscription.paid";

  if (!isFulfillable) {
    return c.json({ received: true, ignored: eventType });
  }

  const obj = event.object ?? {};
  const meta = (obj.metadata ?? obj.subscription?.metadata ?? {}) as Record<string, unknown>;
  const userId = typeof meta.userId === "string" ? meta.userId : "";
  const packId = typeof meta.packId === "string" ? meta.packId : "";
  const pack = getPackById(packId);

  if (!userId || !pack) {
    return c.json({ error: "Missing userId or packId in webhook metadata" }, 400);
  }

  const db = getDb(c.env.DB);
  const providerRef = String(
    event.id || obj.order?.id || obj.id || obj.request_id || crypto.randomUUID()
  );
  const amountCents = Number(obj.order?.amount ?? pack.priceCents);

  // Upsert / mark payment completed
  const existing = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, "creem"), eq(payments.providerRef, providerRef)))
    .get();

  if (existing && existing.status === "completed") {
    return c.json({ received: true, duplicate: true });
  }

  if (existing) {
    await db
      .update(payments)
      .set({
        status: "completed",
        amount: amountCents,
        raw: rawBody,
      })
      .where(eq(payments.id, existing.id));
  } else {
    // Also check pending record created by request_id
    const pendingById =
      typeof obj.request_id === "string"
        ? await db.select().from(payments).where(eq(payments.id, obj.request_id)).get()
        : undefined;

    if (pendingById) {
      await db
        .update(payments)
        .set({
          providerRef,
          status: "completed",
          amount: amountCents,
          raw: rawBody,
        })
        .where(eq(payments.id, pendingById.id));
    } else {
      await db.insert(payments).values({
        id: crypto.randomUUID(),
        provider: "creem",
        providerRef,
        userId,
        amount: amountCents,
        credits: pack.credits,
        status: "completed",
        raw: rawBody,
        createdAt: new Date(),
      });
    }
  }

  const granted = await appendLedgerEntry(db, {
    userId,
    delta: pack.credits,
    reason: eventType === "subscription.paid" ? "subscription_renewal" : "purchase_creem",
    ref: `creem:${providerRef}`,
  });

  return c.json({ received: true, creditsGranted: granted ? pack.credits : 0 });
});

/**
 * POST /api/webhooks/nowpayments
 * Verifies `x-nowpayments-sig` (HMAC-SHA512 over alphabetically sorted JSON keys),
 * credits user idempotently when `payment_status === "finished"`.
 */
webhooksRoutes.post("/nowpayments", async (c) => {
  const ipnSecret = c.env.NOWPAYMENTS_IPN_SECRET?.trim();
  if (!ipnSecret) {
    return c.json({ error: "NOWPAYMENTS_IPN_SECRET not configured" }, 503);
  }

  const rawBody = await c.req.text();
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return c.json({ error: "Invalid JSON payload" }, 400);
  }

  const signature = c.req.header("x-nowpayments-sig");
  const valid = await verifyNowPaymentsSignature(payload, signature, ipnSecret);
  if (!valid) {
    return c.json({ error: "Invalid NOWPayments IPN signature" }, 401);
  }

  const status = String(payload.payment_status || "").toLowerCase();
  const orderId = String(payload.order_id || "");
  const [paymentIdFromOrder, userId, packId] = orderId.split("|");
  const pack = getPackById(packId || "");

  if (!userId || !pack) {
    return c.json({ error: "Malformed order_id in IPN payload" }, 400);
  }

  const providerRef = String(payload.payment_id ?? payload.invoice_id ?? orderId);
  const db = getDb(c.env.DB);

  // Only grant credits once the crypto transaction reaches `finished`
  if (status !== "finished") {
    if (paymentIdFromOrder) {
      await db
        .update(payments)
        .set({
          status: status === "failed" || status === "expired" ? "failed" : "pending",
          raw: rawBody,
        })
        .where(eq(payments.id, paymentIdFromOrder));
    }
    return c.json({ received: true, status });
  }

  const existingByRef = await db
    .select()
    .from(payments)
    .where(and(eq(payments.provider, "nowpayments"), eq(payments.providerRef, providerRef)))
    .get();

  if (existingByRef && existingByRef.status === "completed") {
    return c.json({ received: true, duplicate: true });
  }

  const pendingById = paymentIdFromOrder
    ? await db.select().from(payments).where(eq(payments.id, paymentIdFromOrder)).get()
    : undefined;

  if (pendingById) {
    await db
      .update(payments)
      .set({
        providerRef,
        status: "completed",
        raw: rawBody,
      })
      .where(eq(payments.id, pendingById.id));
  } else {
    await db.insert(payments).values({
      id: crypto.randomUUID(),
      provider: "nowpayments",
      providerRef,
      userId,
      amount: pack.priceCents,
      credits: pack.credits,
      status: "completed",
      raw: rawBody,
      createdAt: new Date(),
    });
  }

  const granted = await appendLedgerEntry(db, {
    userId,
    delta: pack.credits,
    reason: "purchase_nowpayments",
    ref: `nowpayments:${providerRef}`,
  });

  return c.json({ received: true, creditsGranted: granted ? pack.credits : 0 });
});
