import { desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import type { AdminStatsResponse, AdminUserRow } from "../../shared/types";
import { getDb } from "../db";
import { creditsLedger, jobs, payments, users, waitlist } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { appendLedgerEntry, getCreditBalance } from "../lib/credits";

export const adminRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/** Strict middleware: ONLY allows the user whose email matches env.ADMIN_EMAIL */
adminRoutes.use("*", async (c, next) => {
  const user = c.get("user");
  const adminEmail = (c.env.ADMIN_EMAIL || "").trim().toLowerCase();

  if (!user) {
    return c.json({ error: "Authentication required" }, 401);
  }
  if (!adminEmail || user.email.toLowerCase() !== adminEmail) {
    return c.json({ error: "Forbidden — admin access only" }, 403);
  }
  return next();
});

adminRoutes.get("/stats", async (c) => {
  const db = getDb(c.env.DB);
  const now = Date.now();
  const since24h = new Date(now - 24 * 60 * 60 * 1000);
  const since30d = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [
    userCountRow,
    jobCountRow,
    jobs24hRow,
    jobs30dRow,
    activeFilesRow,
    waitlistRow,
    grantedRow,
    spentRow,
    paymentsRow,
    typeRows,
  ] = await Promise.all([
    db.select({ count: sql<number>`COUNT(*)` }).from(users).get(),
    db.select({ count: sql<number>`COUNT(*)` }).from(jobs).get(),
    db
      .select({ count: sql<number>`COUNT(*)` })
      .from(jobs)
      .where(gte(jobs.createdAt, since24h))
      .get(),
    db
      .select({ count: sql<number>`COUNT(*)` })
      .from(jobs)
      .where(gte(jobs.createdAt, since30d))
      .get(),
    db
      .select({ count: sql<number>`COUNT(*)` })
      .from(jobs)
      .where(isNotNull(jobs.outputKey))
      .get(),
    db.select({ count: sql<number>`COUNT(*)` }).from(waitlist).get(),
    db
      .select({ total: sql<number>`COALESCE(SUM(${creditsLedger.delta}), 0)` })
      .from(creditsLedger)
      .where(sql`${creditsLedger.delta} > 0`)
      .get(),
    db
      .select({ total: sql<number>`COALESCE(SUM(ABS(${creditsLedger.delta})), 0)` })
      .from(creditsLedger)
      .where(sql`${creditsLedger.delta} < 0`)
      .get(),
    db
      .select({ total: sql<number>`COALESCE(SUM(${payments.amount}), 0)` })
      .from(payments)
      .where(eq(payments.status, "completed"))
      .get(),
    db
      .select({ type: jobs.type, count: sql<number>`COUNT(*)` })
      .from(jobs)
      .groupBy(jobs.type),
  ]);

  const jobsByType: Record<string, number> = {};
  for (const r of typeRows) {
    jobsByType[r.type] = Number(r.count);
  }

  const stats: AdminStatsResponse = {
    totalUsers: Number(userCountRow?.count ?? 0),
    totalJobs: Number(jobCountRow?.count ?? 0),
    jobsLast24h: Number(jobs24hRow?.count ?? 0),
    jobsLast30d: Number(jobs30dRow?.count ?? 0),
    activeFilesCount: Number(activeFilesRow?.count ?? 0),
    waitlistCount: Number(waitlistRow?.count ?? 0),
    totalCreditsGranted: Number(grantedRow?.total ?? 0),
    totalCreditsSpent: Number(spentRow?.total ?? 0),
    completedPaymentsUsd: Number(paymentsRow?.total ?? 0) / 100,
    jobsByType,
  };

  return c.json({ stats });
});

adminRoutes.get("/users", async (c) => {
  const db = getDb(c.env.DB);
  const userRows = await db.select().from(users).orderBy(desc(users.createdAt)).limit(100);

  const enriched: AdminUserRow[] = await Promise.all(
    userRows.map(async (u) => {
      const [credits, jobCountRow, paidRow] = await Promise.all([
        getCreditBalance(db, u.id),
        db
          .select({ count: sql<number>`COUNT(*)` })
          .from(jobs)
          .where(eq(jobs.userId, u.id))
          .get(),
        db
          .select({ id: payments.id })
          .from(payments)
          .where(sql`${payments.userId} = ${u.id} AND ${payments.status} = 'completed'`)
          .limit(1)
          .get(),
      ]);

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        createdAt: u.createdAt.toISOString(),
        credits,
        jobCount: Number(jobCountRow?.count ?? 0),
        isPaid: Boolean(paidRow),
      };
    })
  );

  return c.json({ users: enriched });
});

adminRoutes.get("/jobs", async (c) => {
  const db = getDb(c.env.DB);
  const rows = await db
    .select({
      id: jobs.id,
      userId: jobs.userId,
      userEmail: users.email,
      type: jobs.type,
      status: jobs.status,
      cost: jobs.cost,
      error: jobs.error,
      createdAt: jobs.createdAt,
      expiresAt: jobs.expiresAt,
      hasFiles: sql<number>`CASE WHEN ${jobs.outputKey} IS NOT NULL OR ${jobs.inputKey} IS NOT NULL THEN 1 ELSE 0 END`,
    })
    .from(jobs)
    .leftJoin(users, eq(jobs.userId, users.id))
    .orderBy(desc(jobs.createdAt))
    .limit(100);

  return c.json({
    jobs: rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      userEmail: r.userEmail ?? "anonymous",
      type: r.type,
      status: r.status,
      cost: r.cost,
      error: r.error,
      createdAt: r.createdAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
      hasFiles: Boolean(r.hasFiles),
    })),
  });
});

adminRoutes.get("/waitlist", async (c) => {
  const db = getDb(c.env.DB);
  const rows = await db.select().from(waitlist).orderBy(desc(waitlist.createdAt)).limit(200);
  return c.json({
    waitlist: rows.map((r) => ({
      email: r.email,
      createdAt: r.createdAt.toISOString(),
    })),
  });
});

adminRoutes.get("/payments", async (c) => {
  const db = getDb(c.env.DB);
  const rows = await db
    .select({
      id: payments.id,
      provider: payments.provider,
      providerRef: payments.providerRef,
      userId: payments.userId,
      userEmail: users.email,
      amount: payments.amount,
      credits: payments.credits,
      status: payments.status,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .leftJoin(users, eq(payments.userId, users.id))
    .orderBy(desc(payments.createdAt))
    .limit(100);

  return c.json({
    payments: rows.map((r) => ({
      id: r.id,
      provider: r.provider,
      providerRef: r.providerRef,
      userId: r.userId,
      userEmail: r.userEmail ?? "unknown",
      amount: r.amount,
      credits: r.credits,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  });
});

const grantSchema = z.object({
  userId: z.string().min(1),
  delta: z.number().int().min(-10000).max(100000).refine((v) => v !== 0, "Delta cannot be zero"),
  reason: z.string().trim().min(2).max(120).default("admin_grant"),
});

adminRoutes.post("/credits", async (c) => {
  const raw = await c.req.json().catch(() => null);
  const parsed = grantSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, 400);
  }

  const db = getDb(c.env.DB);
  const target = await db.select().from(users).where(eq(users.id, parsed.data.userId)).get();
  if (!target) {
    return c.json({ error: "User not found" }, 404);
  }

  const adminUser = c.get("user")!;
  await appendLedgerEntry(db, {
    userId: target.id,
    delta: parsed.data.delta,
    reason: `admin:${parsed.data.reason} (by ${adminUser.email})`,
    ref: `admin:${crypto.randomUUID()}`,
  });

  const newBalance = await getCreditBalance(db, target.id);
  return c.json({
    ok: true,
    userId: target.id,
    email: target.email,
    newBalance,
  });
});
