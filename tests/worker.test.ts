import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  canChangeRole,
  hasPermission,
  isAdminPanelRole,
  isOwnerEmail,
  OWNER_EMAIL,
} from "../src/shared/rbac";
import { getPlanById, getPlanPriceUsd, PLANS } from "../src/shared/config";
import { getToolBySlug, TOOLS_REGISTRY } from "../src/shared/tools";
import { verifyNowPaymentsSignature } from "../src/worker/lib/signing";
import { adminRoutes } from "../src/worker/routes/admin";
import { webhooksRoutes } from "../src/worker/routes/webhooks";
import { Hono } from "hono";
import type { AppVariables, WorkerEnv } from "../src/worker/env";

function signNowPayments(payload: Record<string, unknown>, secret: string): string {
  const sortObj = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(sortObj);
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(v as Record<string, unknown>).sort()) {
        out[k] = sortObj((v as Record<string, unknown>)[k]);
      }
      return out;
    }
    return v;
  };
  return crypto
    .createHmac("sha512", secret)
    .update(JSON.stringify(sortObj(payload)))
    .digest("hex");
}

describe("NOWPayments HMAC-SHA512 IPN verification", () => {
  const secret = "test_ipn_secret_vector_12345";
  const payload = {
    order_id: "pay_001",
    payment_status: "finished",
    price_amount: 19,
    price_currency: "usd",
    payment_id: 987654321,
  };

  it("accepts a valid HMAC-SHA512 signature", async () => {
    const sig = signNowPayments(payload, secret);
    expect(await verifyNowPaymentsSignature(payload, sig, secret)).toBe(true);
  });

  it("accepts the same signature when JSON keys are reordered", async () => {
    const sig = signNowPayments(payload, secret);
    const reordered = {
      payment_id: 987654321,
      price_currency: "usd",
      order_id: "pay_001",
      price_amount: 19,
      payment_status: "finished",
    };
    expect(await verifyNowPaymentsSignature(reordered, sig, secret)).toBe(true);
  });

  it("rejects wrong secret, truncated signature, or tampered body", async () => {
    const validSig = signNowPayments(payload, secret);
    expect(await verifyNowPaymentsSignature(payload, validSig, "wrong_secret")).toBe(false);
    expect(await verifyNowPaymentsSignature(payload, validSig.slice(0, 64), secret)).toBe(false);
    expect(await verifyNowPaymentsSignature(payload, undefined, secret)).toBe(false);
    expect(
      await verifyNowPaymentsSignature({ ...payload, price_amount: 999 }, validSig, secret)
    ).toBe(false);
  });

  it("rejects invalid IPN signature at HTTP route level with 401", async () => {
    const app = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();
    app.route("/api/webhooks", webhooksRoutes);

    const res = await app.request(
      "/api/webhooks/nowpayments",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-nowpayments-sig": "deadbeef",
        },
        body: JSON.stringify(payload),
      },
      { NOWPAYMENTS_IPN_SECRET: secret } as unknown as WorkerEnv
    );

    expect(res.status).toBe(401);
  });

  it("returns 400 on malformed JSON IPN body", async () => {
    const app = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();
    app.route("/api/webhooks", webhooksRoutes);

    const res = await app.request(
      "/api/webhooks/nowpayments",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-nowpayments-sig": "abc" },
        body: "{not-json",
      },
      { NOWPAYMENTS_IPN_SECRET: secret } as unknown as WorkerEnv
    );
    expect(res.status).toBe(400);
  });
});

describe("RBAC permissions & owner protection", () => {
  it("identifies owner email case-insensitively", () => {
    expect(isOwnerEmail(OWNER_EMAIL)).toBe(true);
    expect(isOwnerEmail("SADMANMUBASSIR@GMAIL.COM")).toBe(true);
    expect(isOwnerEmail("random@example.com")).toBe(false);
  });

  it("grants owner full access and restricts staff to read-only", () => {
    expect(isAdminPanelRole("owner")).toBe(true);
    expect(isAdminPanelRole("admin")).toBe(true);
    expect(isAdminPanelRole("staff")).toBe(true);
    expect(isAdminPanelRole("user")).toBe(false);

    expect(hasPermission("owner", "users:role_admin")).toBe(true);
    expect(hasPermission("admin", "users:role_admin")).toBe(false);
    expect(hasPermission("admin", "users:ban")).toBe(true);

    expect(hasPermission("staff", "users:read")).toBe(true);
    expect(hasPermission("staff", "payments:read")).toBe(true);
    expect(hasPermission("staff", "messages:read")).toBe(true);
    expect(hasPermission("staff", "users:write")).toBe(false);
    expect(hasPermission("staff", "users:delete")).toBe(false);
    expect(hasPermission("staff", "settings:write")).toBe(false);
  });

  it("prevents demoting owner or admin promoting/demoting admins", () => {
    expect(canChangeRole("owner", "owner", "admin").allowed).toBe(false);
    expect(canChangeRole("admin", "owner", "user").allowed).toBe(false);
    expect(canChangeRole("owner", "user", "admin").allowed).toBe(true);
    expect(canChangeRole("admin", "user", "admin").allowed).toBe(false);
    expect(canChangeRole("admin", "admin", "user").allowed).toBe(false);
    expect(canChangeRole("admin", "user", "staff").allowed).toBe(true);
    expect(canChangeRole("staff", "user", "staff").allowed).toBe(false);
  });
});

describe("Admin stealth 404 middleware", () => {
  function makeAdminTestApp(user: AppVariables["user"]) {
    const app = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();
    app.use("*", async (c, next) => {
      c.set("user", user);
      c.set("sessionId", user ? "sess_1" : null);
      return next();
    });
    app.route("/api/admin", adminRoutes);
    return app;
  }

  it("returns 404 (not 403) when logged out", async () => {
    const app = makeAdminTestApp(null);
    const res = await app.request("/api/admin/me", {}, { DB: {} } as unknown as WorkerEnv);
    expect(res.status).toBe(404);
  });

  it("returns 404 (not 403) for a normal user", async () => {
    const app = makeAdminTestApp({
      id: "u_1",
      name: "Normal User",
      email: "user@example.com",
      role: "user",
      banned: false,
    });
    const res = await app.request("/api/admin/users", {}, { DB: {} } as unknown as WorkerEnv);
    expect(res.status).toBe(404);
  });

  it("returns 404 for a banned admin", async () => {
    const app = makeAdminTestApp({
      id: "u_2",
      name: "Banned Admin",
      email: "bad@example.com",
      role: "admin",
      banned: true,
    });
    const res = await app.request("/api/admin/me", {}, { DB: {} } as unknown as WorkerEnv);
    expect(res.status).toBe(404);
  });
});

describe("Pricing & Tools config integrity", () => {
  it("computes real monthly, yearly, and $1 trial prices", () => {
    const grow = getPlanById("grow")!;
    expect(grow).toBeDefined();
    expect(getPlanPriceUsd(grow, "monthly", false)).toBe(19);
    expect(getPlanPriceUsd(grow, "yearly", false)).toBe(168);
    expect(getPlanPriceUsd(grow, "monthly", true)).toBe(1);
    expect(PLANS.length).toBe(4);
  });

  it("marks video-watermark-remover honestly as coming_soon", () => {
    expect(TOOLS_REGISTRY.length).toBe(10);
    expect(getToolBySlug("video-watermark-remover")?.status).toBe("coming_soon");
    expect(getToolBySlug("quality-report")?.status).toBe("live");
  });
});
