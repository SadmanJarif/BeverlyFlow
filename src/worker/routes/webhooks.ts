import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getDb } from "../db";
import { payments, userPlans } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { appendLedgerEntry } from "../lib/credits";
import { verifyNowPaymentsSignature } from "../lib/signing";

export const webhooksRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * POST /api/webhooks/nowpayments
 * Verifies `x-nowpayments-sig` = HMAC-SHA512 of JSON body with keys sorted alphabetically,
 * using NOWPAYMENTS_IPN_SECRET.
 * On `payment_status === "finished"` OR `"confirmed"`, activates plan/trial and adds credits once (idempotent).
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
  const orderId = String(payload.order_id || "").trim();
  const providerRef = String(payload.payment_id ?? payload.invoice_id ?? orderId);
  const db = getDb(c.env.DB);

  let paymentRow = orderId
    ? await db.select().from(payments).where(eq(payments.id, orderId)).get()
    : undefined;

  if (!paymentRow && providerRef) {
    paymentRow = await db
      .select()
      .from(payments)
      .where(and(eq(payments.provider, "nowpayments"), eq(payments.providerRef, providerRef)))
      .get();
  }

  if (!paymentRow) {
    return c.json({ error: "Payment record not found for order_id" }, 404);
  }

  const isPaidStatus = status === "finished" || status === "confirmed";

  if (!isPaidStatus) {
    await db
      .update(payments)
      .set({
        status: status === "failed" || status === "expired" ? "failed" : status || "pending",
        raw: rawBody,
      })
      .where(eq(payments.id, paymentRow.id));
    return c.json({ received: true, status, creditsGranted: 0 });
  }

  if (paymentRow.status === "completed") {
    return c.json({ received: true, duplicate: true, creditsGranted: 0 });
  }

  // Extract plan metadata from initial checkout record before overwriting raw
  let meta: { planId?: string; interval?: string; isTrial?: boolean } = {};
  try {
    meta = JSON.parse(paymentRow.raw || "{}") as typeof meta;
  } catch {
    meta = {};
  }

  await db
    .update(payments)
    .set({
      providerRef,
      status: "completed",
      raw: rawBody,
    })
    .where(eq(payments.id, paymentRow.id));

  const granted = await appendLedgerEntry(db, {
    userId: paymentRow.userId,
    delta: paymentRow.credits,
    reason: meta.isTrial ? "trial_nowpayments" : "purchase_nowpayments",
    ref: `nowpayments:${paymentRow.id}`,
  });

  if (meta.planId) {
    const now = new Date();
    const trialEndsAt = meta.isTrial
      ? new Date(now.getTime() + 24 * 60 * 60 * 1000)
      : null;
    await db
      .insert(userPlans)
      .values({
        userId: paymentRow.userId,
        planId: meta.planId,
        billingInterval: meta.interval === "yearly" ? "yearly" : "monthly",
        status: meta.isTrial ? "trialing" : "active",
        trialEndsAt,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userPlans.userId,
        set: {
          planId: meta.planId,
          billingInterval: meta.interval === "yearly" ? "yearly" : "monthly",
          status: meta.isTrial ? "trialing" : "active",
          trialEndsAt,
          updatedAt: now,
        },
      });
  }

  return c.json({
    received: true,
    paymentId: paymentRow.id,
    creditsGranted: granted ? paymentRow.credits : 0,
  });
});
