import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getCreditPackById, getPlanById } from "../../shared/config";
import { getDb } from "../db";
import { invoices, payments, userPlans, users } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { appendLedgerEntry } from "../lib/credits";
import {
  buildCreditsAddedEmail,
  buildPaymentReceiptEmail,
  sendTransactionalEmail,
} from "../lib/email";
import { verifyNowPaymentsSignature } from "../lib/signing";

export const webhooksRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

const DAY_MS = 24 * 60 * 60 * 1000;

function getPeriodDurationMs(interval: string | undefined, isTrial: boolean | undefined): number {
  if (isTrial) return 1 * DAY_MS;
  return interval === "yearly" ? 365 * DAY_MS : 30 * DAY_MS;
}

function buildInvoiceNumber(paymentId: string, now: Date): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const suffix = paymentId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase();
  return `BF-${y}${m}-${suffix}`;
}

/**
 * POST /api/webhooks/nowpayments
 * Verifies `x-nowpayments-sig` = HMAC-SHA512 of JSON body with keys sorted alphabetically,
 * using NOWPAYMENTS_IPN_SECRET.
 * Idempotent on payment_id / order_id; handles finished, confirmed, partially_paid, failed, expired, refunded.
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

  // Extract initial checkout metadata before persisting IPN payload
  let meta: {
    planId?: string;
    topupPackId?: string;
    interval?: string;
    isTrial?: boolean;
    isUpgrade?: boolean;
    orderDescription?: string;
  } = {};
  try {
    const parsed = JSON.parse(paymentRow.raw || "{}") as Record<string, unknown>;
    meta = {
      planId: typeof parsed.planId === "string" ? parsed.planId : undefined,
      topupPackId: typeof parsed.topupPackId === "string" ? parsed.topupPackId : undefined,
      interval: typeof parsed.interval === "string" ? parsed.interval : undefined,
      isTrial: Boolean(parsed.isTrial),
      isUpgrade: Boolean(parsed.isUpgrade),
      orderDescription:
        typeof parsed.orderDescription === "string" ? parsed.orderDescription : undefined,
    };
  } catch {
    meta = {};
  }

  const isPaidStatus = status === "finished" || status === "confirmed";

  if (!isPaidStatus) {
    const normalizedStatus =
      status === "partially_paid"
        ? "partially_paid"
        : status === "expired"
          ? "expired"
          : status === "failed"
            ? "failed"
            : status === "refunded"
              ? "refunded"
              : status || "pending";

    // Never downgrade an already completed payment unless explicitly refunded
    if (paymentRow.status !== "completed" || normalizedStatus === "refunded") {
      await db
        .update(payments)
        .set({
          status: normalizedStatus,
          raw: JSON.stringify({ ...meta, ipn: payload, lastIpnAt: new Date().toISOString() }),
        })
        .where(eq(payments.id, paymentRow.id));

      if (normalizedStatus === "refunded") {
        await db
          .update(invoices)
          .set({ status: "refunded" })
          .where(eq(invoices.paymentId, paymentRow.id));
      }
    }

    return c.json({ received: true, status: normalizedStatus, creditsGranted: 0 });
  }

  if (paymentRow.status === "completed") {
    return c.json({ received: true, duplicate: true, creditsGranted: 0 });
  }

  const now = new Date();
  await db
    .update(payments)
    .set({
      providerRef,
      status: "completed",
      raw: JSON.stringify({ ...meta, ipn: payload, completedAt: now.toISOString() }),
    })
    .where(eq(payments.id, paymentRow.id));

  const granted = await appendLedgerEntry(db, {
    userId: paymentRow.userId,
    delta: paymentRow.credits,
    reason: meta.topupPackId
      ? "topup_nowpayments"
      : meta.isTrial
        ? "trial_nowpayments"
        : meta.isUpgrade
          ? "upgrade_nowpayments"
          : "purchase_nowpayments",
    ref: `nowpayments:${paymentRow.id}`,
  });

  let periodStart: Date | null = null;
  let periodEnd: Date | null = null;

  if (meta.planId) {
    const existing = await db
      .select()
      .from(userPlans)
      .where(eq(userPlans.userId, paymentRow.userId))
      .get();

    const durationMs = getPeriodDurationMs(meta.interval, meta.isTrial);
    const baseStartMs =
      !meta.isUpgrade &&
      existing?.currentPeriodEnd &&
      existing.currentPeriodEnd.getTime() > now.getTime() &&
      existing.planId === meta.planId
        ? existing.currentPeriodEnd.getTime()
        : now.getTime();

    periodStart = now;
    periodEnd = new Date(baseStartMs + durationMs);
    const trialEndsAt = meta.isTrial ? periodEnd : null;

    await db
      .insert(userPlans)
      .values({
        userId: paymentRow.userId,
        planId: meta.planId,
        billingInterval: meta.interval === "yearly" ? "yearly" : "monthly",
        status: meta.isTrial ? "trialing" : "active",
        trialEndsAt,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        cancelReason: null,
        scheduledPlanId: null,
        scheduledInterval: null,
        renewalRemindedAt: null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userPlans.userId,
        set: {
          planId: meta.planId,
          billingInterval: meta.interval === "yearly" ? "yearly" : "monthly",
          status: meta.isTrial ? "trialing" : "active",
          trialEndsAt,
          currentPeriodStart: periodStart,
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: false,
          cancelReason: null,
          scheduledPlanId: null,
          scheduledInterval: null,
          renewalRemindedAt: null,
          updatedAt: now,
        },
      });
  }

  // Create idempotent downloadable invoice record
  const planObj = meta.planId ? getPlanById(meta.planId) : undefined;
  const packObj = meta.topupPackId ? getCreditPackById(meta.topupPackId) : undefined;
  const description =
    meta.orderDescription ||
    (packObj
      ? `BeverlyFlow Credit Top-Up — ${packObj.name}`
      : planObj
        ? `BeverlyFlow ${planObj.name} (${meta.isTrial ? "1-day trial" : meta.interval === "yearly" ? "Yearly" : "Monthly"})`
        : "BeverlyFlow Credits Purchase");

  const invoiceNumber = buildInvoiceNumber(paymentRow.id, now);
  await db
    .insert(invoices)
    .values({
      id: `inv_${paymentRow.id.replace(/-/g, "").slice(0, 14)}`,
      paymentId: paymentRow.id,
      userId: paymentRow.userId,
      invoiceNumber,
      planId: meta.planId ?? meta.topupPackId ?? null,
      billingInterval: meta.isTrial ? "trial" : meta.interval ?? "one_time",
      description,
      amountCents: paymentRow.amount,
      credits: paymentRow.credits,
      currency: "USD",
      status: "paid",
      periodStart,
      periodEnd,
      createdAt: now,
    })
    .onConflictDoNothing({ target: invoices.paymentId });

  if (granted) {
    const buyer = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, paymentRow.userId))
      .get();
    if (buyer?.email) {
      await sendTransactionalEmail(c.env, {
        to: buyer.email,
        ...buildPaymentReceiptEmail({
          description,
          amountCents: paymentRow.amount,
          credits: paymentRow.credits,
          invoiceNumber,
        }),
      });
      await sendTransactionalEmail(c.env, {
        to: buyer.email,
        ...buildCreditsAddedEmail({
          credits: paymentRow.credits,
          reason: description,
        }),
      });
    }
  }

  return c.json({
    received: true,
    paymentId: paymentRow.id,
    creditsGranted: granted ? paymentRow.credits : 0,
  });
});
