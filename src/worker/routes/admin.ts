import { and, desc, eq, gte, sql } from "drizzle-orm";
import { Hono, type Context } from "hono";
import { z } from "zod";
import { getPlanById, PLANS } from "../../shared/config";
import {
  canChangeRole,
  hasPermission,
  isAdminPanelRole,
  isOwnerEmail,
  normalizeRole,
  ROLE_PERMISSIONS,
  type AdminPermission,
  type UserRole,
} from "../../shared/rbac";
import { getDb } from "../db";
import {
  adminAuditLog,
  apiKeys,
  appSettings,
  contactMessages,
  coupons,
  creditsLedger,
  jobs,
  payments,
  sessions,
  userPlans,
  users,
  v1Removals,
} from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { recordAuditLog } from "../lib/audit";
import { appendLedgerEntry, getCreditBalance } from "../lib/credits";
import { getClientIp } from "../lib/rate-limit";

export const adminRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

type AdminCtx = Context<{ Bindings: WorkerEnv; Variables: AppVariables }>;

/**
 * HARD REQUIREMENT #2:
 * Admin is completely invisible to everyone else.
 * Non-admins and logged-out users get a 404 (NEVER 403 or 401) on every /api/admin/* route.
 * Role is already resolved from D1 users row in index.ts middleware (never trusts client/JWT).
 */
adminRoutes.use("*", async (c, next) => {
  const user = c.get("user");
  const ip = getClientIp(c.req.raw);
  const db = getDb(c.env.DB);

  if (!user || user.banned || !isAdminPanelRole(user.role)) {
    await recordAuditLog(db, {
      actorId: user?.id ?? null,
      actorEmail: user?.email ?? null,
      actorRole: user?.role ?? "anonymous",
      action: "admin.api_access_denied",
      targetType: "api",
      targetId: c.req.path,
      details: { method: c.req.method, path: c.req.path, result: 404 },
      ipAddress: ip,
    });
    return c.json({ error: "Not found" }, 404);
  }

  return next();
});

/** Pending invoices older than this are reported as expired (read-time only;
 * the DB row is untouched so a late NOWPayments webhook can still complete it). */
const PENDING_PAYMENT_TTL_MS = 24 * 60 * 60 * 1000;
function effectivePaymentStatus(status: string, createdAt: Date, nowMs = Date.now()): string {
  const s = status.toLowerCase();
  if (
    (s === "pending" || s === "waiting" || s === "confirming") &&
    nowMs - createdAt.getTime() > PENDING_PAYMENT_TTL_MS
  ) {
    return "expired";
  }
  return status;
}

function requirePerm(c: AdminCtx, perm: AdminPermission) {
  const user = c.get("user")!;
  if (!hasPermission(user.role, perm)) {
    return c.json({ error: "Forbidden for your role." }, 403);
  }
  return null;
}

/** GET /api/admin/me — confirms role & permissions for lazy-loaded admin bundle */
adminRoutes.get("/me", async (c) => {
  const user = c.get("user")!;
  const db = getDb(c.env.DB);
  const unreadRow = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(contactMessages)
    .where(eq(contactMessages.status, "unread"))
    .get();

  return c.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      role: user.role,
    },
    permissions: ROLE_PERMISSIONS[user.role],
    badges: {
      unreadMessages: Number(unreadRow?.count ?? 0),
    },
  });
});

/** GET /api/admin/kpis?period=Weekly|Monthly|Yearly (default Monthly) */
adminRoutes.get("/kpis", async (c) => {
  const denied = requirePerm(c, "overview:read");
  if (denied) return denied;

  const rawPeriod = c.req.query("period") || "Monthly";
  const period: "Weekly" | "Monthly" | "Yearly" =
    rawPeriod === "Weekly" || rawPeriod === "Monthly" || rawPeriod === "Yearly"
      ? rawPeriod
      : "Monthly";

  const db = getDb(c.env.DB);
  const [allUsers, allPayments, allJobs, allV1] = await Promise.all([
    db.select({ id: users.id, createdAt: users.createdAt }).from(users),
    db
      .select({
        userId: payments.userId,
        provider: payments.provider,
        status: payments.status,
        amount: payments.amount,
        createdAt: payments.createdAt,
      })
      .from(payments),
    db.select({ id: jobs.id, createdAt: jobs.createdAt }).from(jobs),
    db.select({ id: v1Removals.id, createdAt: v1Removals.createdAt }).from(v1Removals),
  ]);

  const isPaidNowPayments = (p: { provider: string; status: string }) =>
    p.provider === "nowpayments" &&
    (p.status === "completed" || p.status === "finished" || p.status === "confirmed");

  const paidInvoices = allPayments.filter(isPaidNowPayments);

  const now = new Date();
  const DAY_MS = 24 * 60 * 60 * 1000;
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Build ordered buckets (oldest first) + previous-window bounds of identical length
  const buckets: { label: string; startMs: number; endMs: number }[] = [];
  let prevStartMs = 0;
  let prevEndMs = 0;
  let caption = "vs previous 30 days";

  if (period === "Weekly") {
    caption = "vs previous week";
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const startUtc = todayUtc - 6 * DAY_MS;
    prevStartMs = startUtc - 7 * DAY_MS;
    prevEndMs = startUtc;
    for (let i = 0; i < 7; i++) {
      const s = startUtc + i * DAY_MS;
      const d = new Date(s);
      buckets.push({ label: WEEKDAYS[d.getUTCDay()], startMs: s, endMs: s + DAY_MS });
    }
  } else if (period === "Yearly") {
    caption = "vs previous year";
    const curY = now.getUTCFullYear();
    const curM = now.getUTCMonth();
    const firstStart = Date.UTC(curY, curM - 11, 1);
    prevStartMs = Date.UTC(curY, curM - 23, 1);
    prevEndMs = firstStart;
    for (let i = 0; i < 12; i++) {
      const s = Date.UTC(curY, curM - 11 + i, 1);
      const e = Date.UTC(curY, curM - 11 + i + 1, 1);
      const d = new Date(s);
      buckets.push({ label: MONTHS[d.getUTCMonth()], startMs: s, endMs: e });
    }
  } else {
    caption = "vs previous 30 days";
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const startUtc = todayUtc - 29 * DAY_MS;
    prevStartMs = startUtc - 30 * DAY_MS;
    prevEndMs = startUtc;
    for (let i = 0; i < 30; i++) {
      const s = startUtc + i * DAY_MS;
      const d = new Date(s);
      buckets.push({
        label: `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`,
        startMs: s,
        endMs: s + DAY_MS,
      });
    }
  }

  const winStartMs = buckets[0].startMs;
  const winEndMs = buckets[buckets.length - 1].endMs;

  const toMs = (d: Date | string | number) => new Date(d).getTime();
  const bucketIdx = (ms: number) => {
    if (ms < winStartMs || ms >= winEndMs) return -1;
    for (let i = 0; i < buckets.length; i++) {
      if (ms >= buckets[i].startMs && ms < buckets[i].endMs) return i;
    }
    return -1;
  };

  const n = buckets.length;
  const revSeries = new Array<number>(n).fill(0);
  const signupSeries = new Array<number>(n).fill(0);
  const imgSeries = new Array<number>(n).fill(0);
  const payingUsersByBucket = Array.from({ length: n }, () => new Set<string>());

  let revTotal = 0;
  let revPrev = 0;
  const payingUsersCur = new Set<string>();
  const payingUsersPrev = new Set<string>();

  for (const p of paidInvoices) {
    const ms = toMs(p.createdAt);
    const usd = Number(p.amount ?? 0) / 100;
    const idx = bucketIdx(ms);
    if (idx >= 0) {
      revSeries[idx] += usd;
      revTotal += usd;
      payingUsersByBucket[idx].add(p.userId);
      payingUsersCur.add(p.userId);
    } else if (ms >= prevStartMs && ms < prevEndMs) {
      revPrev += usd;
      payingUsersPrev.add(p.userId);
    }
  }

  let signupsCur = 0;
  let signupsPrev = 0;
  for (const u of allUsers) {
    const ms = toMs(u.createdAt);
    const idx = bucketIdx(ms);
    if (idx >= 0) {
      signupSeries[idx] += 1;
      signupsCur += 1;
    } else if (ms >= prevStartMs && ms < prevEndMs) {
      signupsPrev += 1;
    }
  }

  let imgsCur = 0;
  let imgsPrev = 0;
  for (const row of [...allJobs, ...allV1]) {
    const ms = toMs(row.createdAt);
    const idx = bucketIdx(ms);
    if (idx >= 0) {
      imgSeries[idx] += 1;
      imgsCur += 1;
    } else if (ms >= prevStartMs && ms < prevEndMs) {
      imgsPrev += 1;
    }
  }

  const convSeries = buckets.map((_, i) =>
    signupSeries[i] > 0
      ? Number(((payingUsersByBucket[i].size / signupSeries[i]) * 100).toFixed(1))
      : 0,
  );
  const convCur = signupsCur > 0 ? Number(((payingUsersCur.size / signupsCur) * 100).toFixed(1)) : 0;
  const convPrev = signupsPrev > 0 ? Number(((payingUsersPrev.size / signupsPrev) * 100).toFixed(1)) : 0;

  const trendOf = (cur: number, prev: number): "up" | "down" | "none" => {
    if (cur > prev) return "up";
    if (cur < prev) return "down";
    return "none";
  };

  const labels = buckets.map((b) => b.label);
  const updatedText = "Updated just now";

  return c.json({
    period,
    cards: [
      {
        key: "revenue",
        title: "Revenue (USD)",
        data: revSeries.map((v) => Number(v.toFixed(2))),
        labels,
        value: Number(revTotal.toFixed(2)),
        valueSuffix: " USD",
        decimals: 2,
        caption,
        updatedText,
        trend: trendOf(revTotal, revPrev),
      },
      {
        key: "signups",
        title: "New sign-ups",
        data: signupSeries,
        labels,
        value: signupsCur,
        valueSuffix: "",
        decimals: 0,
        caption,
        updatedText,
        trend: trendOf(signupsCur, signupsPrev),
      },
      {
        key: "images",
        title: "Images processed",
        data: imgSeries,
        labels,
        value: imgsCur,
        valueSuffix: "",
        decimals: 0,
        caption,
        updatedText,
        trend: trendOf(imgsCur, imgsPrev),
      },
      {
        key: "conversion",
        title: "Paid conversion rate",
        data: convSeries,
        labels,
        value: convCur,
        valueSuffix: "%",
        decimals: 1,
        caption,
        updatedText,
        trend: trendOf(convCur, convPrev),
      },
    ],
  });
});

/** GET /api/admin/stats?period=24h|7d|30d|all */
adminRoutes.get("/stats", async (c) => {
  const denied = requirePerm(c, "overview:read");
  if (denied) return denied;

  const period = (c.req.query("period") || "30d").toLowerCase();
  const now = Date.now();
  const sinceMs =
    period === "24h"
      ? now - 24 * 60 * 60 * 1000
      : period === "7d"
        ? now - 7 * 24 * 60 * 60 * 1000
        : period === "30d"
          ? now - 30 * 24 * 60 * 60 * 1000
          : 0;

  const since24h = new Date(now - 24 * 60 * 60 * 1000);
  const since7d = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const since30d = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const db = getDb(c.env.DB);

  const [
    allUsers,
    allPayments,
    allPlans,
    allJobs,
    allV1,
    spentRow,
    unreadRow,
  ] = await Promise.all([
    db
      .select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt })
      .from(users)
      .orderBy(desc(users.createdAt)),
    db.select().from(payments).orderBy(desc(payments.createdAt)),
    db.select().from(userPlans),
    db
      .select({ id: jobs.id, type: jobs.type, status: jobs.status, cost: jobs.cost, createdAt: jobs.createdAt })
      .from(jobs),
    db
      .select({ id: v1Removals.id, channel: v1Removals.channel, status: v1Removals.status, credits: v1Removals.credits, createdAt: v1Removals.createdAt })
      .from(v1Removals),
    db
      .select({ total: sql<number>`COALESCE(SUM(ABS(${creditsLedger.delta})), 0)` })
      .from(creditsLedger)
      .where(sql`${creditsLedger.delta} < 0`)
      .get(),
    db
      .select({ count: sql<number>`COUNT(*)` })
      .from(contactMessages)
      .where(eq(contactMessages.status, "unread"))
      .get(),
  ]);

  const userEmailMap = new Map(allUsers.map((u) => [u.id, u.email]));
  const isPaidStatus = (s: string) => s === "completed" || s === "finished" || s === "confirmed";
  const completedPayments = allPayments.filter((p) => isPaidStatus(p.status));

  const totalRevenueUsd = completedPayments.reduce((s, p) => s + p.amount, 0) / 100;
  const periodPayments = completedPayments.filter((p) => p.createdAt.getTime() >= sinceMs);
  const periodRevenueUsd = periodPayments.reduce((s, p) => s + p.amount, 0) / 100;

  const todayPayments = completedPayments.filter((p) => p.createdAt.getTime() >= todayStart.getTime());
  const todaySalesUsd = todayPayments.reduce((s, p) => s + p.amount, 0) / 100;

  const last24hPayments = completedPayments.filter((p) => p.createdAt.getTime() >= since24h.getTime());
  const last24hRevenueUsd = last24hPayments.reduce((s, p) => s + p.amount, 0) / 100;
  const last24hOrders = last24hPayments.length;

  const signupsToday = allUsers.filter((u) => u.createdAt.getTime() >= todayStart.getTime()).length;
  const signups7d = allUsers.filter((u) => u.createdAt.getTime() >= since7d.getTime()).length;
  const signups30d = allUsers.filter((u) => u.createdAt.getTime() >= since30d.getTime()).length;

  const activePlans = allPlans.filter((p) => p.status === "active" || p.status === "trialing");
  const cancelledPlans = allPlans.filter((p) => p.status === "cancelled" || p.status === "canceled");
  const activeSubscribers = activePlans.length;

  // Compute MRR from active user_plans
  let mrrUsd = 0;
  const planMixCounts: Record<string, number> = { starter: 0, grow: 0, scale: 0, pro: 0 };
  for (const p of activePlans) {
    const meta = getPlanById(p.planId);
    if (meta) {
      mrrUsd += p.billingInterval === "yearly" ? meta.yearlyMonthlyUsd : meta.monthlyUsd;
      planMixCounts[meta.id] = (planMixCounts[meta.id] || 0) + 1;
    }
  }

  const paidUserIds = new Set(completedPayments.map((p) => p.userId));
  const conversionRate =
    allUsers.length > 0 ? Number(((paidUserIds.size / allUsers.length) * 100).toFixed(1)) : 0;
  const churnRate =
    activeSubscribers + cancelledPlans.length > 0
      ? Number(((cancelledPlans.length / (activeSubscribers + cancelledPlans.length)) * 100).toFixed(1))
      : 0;

  // Generations by tool
  const generationsByTool: Record<string, number> = {};
  for (const j of allJobs) {
    if (j.createdAt.getTime() >= sinceMs) {
      generationsByTool[j.type] = (generationsByTool[j.type] || 0) + 1;
    }
  }
  for (const r of allV1) {
    if (r.createdAt.getTime() >= sinceMs) {
      const k = r.channel === "mcp" ? "mcp_removal" : "api_removal";
      generationsByTool[k] = (generationsByTool[k] || 0) + 1;
    }
  }

  // Time-series buckets (12 points for period)
  const bucketCount = period === "24h" ? 12 : period === "7d" ? 7 : 12;
  const spanMs =
    period === "24h"
      ? 24 * 60 * 60 * 1000
      : period === "7d"
        ? 7 * 24 * 60 * 60 * 1000
        : period === "30d"
          ? 30 * 24 * 60 * 60 * 1000
          : 90 * 24 * 60 * 60 * 1000;
  const startMs = now - spanMs;
  const stepMs = spanMs / bucketCount;

  const revenueSeries: { label: string; revenue: number; signups: number; generations: number }[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const bStart = startMs + i * stepMs;
    const bEnd = bStart + stepMs;
    const d = new Date(bEnd);
    const label =
      period === "24h"
        ? `${String(d.getUTCHours()).padStart(2, "0")}:00`
        : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const rev =
      completedPayments
        .filter((p) => p.createdAt.getTime() >= bStart && p.createdAt.getTime() < bEnd)
        .reduce((s, p) => s + p.amount, 0) / 100;
    const sig = allUsers.filter(
      (u) => u.createdAt.getTime() >= bStart && u.createdAt.getTime() < bEnd
    ).length;
    const gen =
      allJobs.filter((j) => j.createdAt.getTime() >= bStart && j.createdAt.getTime() < bEnd).length +
      allV1.filter((r) => r.createdAt.getTime() >= bStart && r.createdAt.getTime() < bEnd).length;
    revenueSeries.push({ label, revenue: Number(rev.toFixed(2)), signups: sig, generations: gen });
  }

  const recentPayments = allPayments.slice(0, 8).map((p) => {
    let planName = "Plan";
    try {
      const raw = JSON.parse(p.raw || "{}");
      if (raw.planId) planName = String(raw.planId).toUpperCase();
    } catch {
      // ignore
    }
    return {
      id: p.id,
      email: userEmailMap.get(p.userId) || p.userId,
      plan: planName,
      amountUsd: p.amount / 100,
      status: effectivePaymentStatus(p.status, p.createdAt),
      createdAt: p.createdAt.toISOString(),
    };
  });

  const nowMs = Date.now();
  const revenue7dUsd =
    completedPayments
      .filter((p) => nowMs - p.createdAt.getTime() <= 7 * 24 * 60 * 60 * 1000)
      .reduce((s, p) => s + p.amount, 0) / 100;
  const revenue30dUsd =
    completedPayments
      .filter((p) => nowMs - p.createdAt.getTime() <= 30 * 24 * 60 * 60 * 1000)
      .reduce((s, p) => s + p.amount, 0) / 100;
  const failedPaymentsCount = allPayments.filter((p) =>
    ["failed", "expired", "partially_paid"].includes(
      effectivePaymentStatus(p.status, p.createdAt).toLowerCase()
    )
  ).length;

  return c.json({
    period,
    kpis: {
      mrrUsd: Number(mrrUsd.toFixed(2)),
      totalRevenueUsd: Number(totalRevenueUsd.toFixed(2)),
      periodRevenueUsd: Number(periodRevenueUsd.toFixed(2)),
      todaySalesUsd: Number(todaySalesUsd.toFixed(2)),
      revenue7dUsd: Number(revenue7dUsd.toFixed(2)),
      revenue30dUsd: Number(revenue30dUsd.toFixed(2)),
      failedPaymentsCount,
      last24hRevenueUsd: Number(last24hRevenueUsd.toFixed(2)),
      last24hOrders,
      totalUsers: allUsers.length,
      signupsToday,
      signups7d,
      signups30d,
      activeSubscribers,
      creditsUsed: Number(spentRow?.total ?? 0),
      totalGenerations: allJobs.length + allV1.length,
      conversionRate,
      churnRate,
      unreadMessages: Number(unreadRow?.count ?? 0),
    },
    generationsByTool,
    planMix: PLANS.map((p) => ({
      id: p.id,
      name: p.name,
      count: planMixCounts[p.id] || 0,
    })),
    series: revenueSeries,
    recentPayments,
  });
});

/** GET /api/admin/users — searchable, sortable, paginated */
adminRoutes.get("/users", async (c) => {
  const denied = requirePerm(c, "users:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const q = (c.req.query("q") || "").trim().toLowerCase();
  const roleFilter = (c.req.query("role") || "all").toLowerCase();
  const statusFilter = (c.req.query("status") || "all").toLowerCase();
  const sortBy = c.req.query("sort") || "createdAt";
  const sortDir = c.req.query("dir") === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(c.req.query("page") || "1"));
  const pageSize = Math.min(100, Math.max(5, Number(c.req.query("pageSize") || "20")));

  const [allUsers, planRows, jobCounts, v1Counts, ledgerSums] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.select().from(userPlans),
    db
      .select({ userId: jobs.userId, count: sql<number>`COUNT(*)` })
      .from(jobs)
      .groupBy(jobs.userId),
    db
      .select({ userId: v1Removals.userId, count: sql<number>`COUNT(*)` })
      .from(v1Removals)
      .groupBy(v1Removals.userId),
    db
      .select({ userId: creditsLedger.userId, balance: sql<number>`COALESCE(SUM(${creditsLedger.delta}), 0)` })
      .from(creditsLedger)
      .groupBy(creditsLedger.userId),
  ]);

  const planMap = new Map(planRows.map((p) => [p.userId, p]));
  const jobMap = new Map<string, number>();
  for (const r of jobCounts) if (r.userId) jobMap.set(r.userId, Number(r.count));
  for (const r of v1Counts) jobMap.set(r.userId, (jobMap.get(r.userId) || 0) + Number(r.count));
  const creditMap = new Map(ledgerSums.map((r) => [r.userId, Number(r.balance)]));

  let rows = allUsers.map((u) => {
    const p = planMap.get(u.id);
    const effectiveRole: UserRole = isOwnerEmail(u.email) ? "owner" : normalizeRole(u.role);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? null,
      role: effectiveRole,
      banned: Boolean(u.banned && effectiveRole !== "owner"),
      banReason: u.banReason ?? null,
      plan: p ? p.planId : "free",
      planStatus: p ? p.status : "active",
      credits: creditMap.get(u.id) ?? 0,
      generationsCount: jobMap.get(u.id) ?? 0,
      lastIp: u.lastIp ?? null,
      lastActiveAt: u.lastActiveAt ? u.lastActiveAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    };
  });

  const totalAllUsers = rows.length;

  if (q) {
    rows = rows.filter(
      (r) =>
        r.email.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }
  if (roleFilter !== "all") {
    rows = rows.filter((r) => r.role === roleFilter);
  }
  if (statusFilter === "banned") {
    rows = rows.filter((r) => r.banned);
  } else if (statusFilter === "active") {
    rows = rows.filter((r) => !r.banned);
  }

  rows.sort((a, b) => {
    let cmp = 0;
    if (sortBy === "credits") cmp = a.credits - b.credits;
    else if (sortBy === "generations") cmp = a.generationsCount - b.generationsCount;
    else if (sortBy === "email") cmp = a.email.localeCompare(b.email);
    else if (sortBy === "lastActive")
      cmp = (a.lastActiveAt ? Date.parse(a.lastActiveAt) : 0) - (b.lastActiveAt ? Date.parse(b.lastActiveAt) : 0);
    else cmp = Date.parse(a.createdAt) - Date.parse(b.createdAt);
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalFiltered = rows.length;
  const paged = rows.slice((page - 1) * pageSize, page * pageSize);

  return c.json({
    totalUsers: totalAllUsers,
    totalFiltered,
    page,
    pageSize,
    users: paged,
  });
});

/** GET /api/admin/users/export.csv */
adminRoutes.get("/users/export.csv", async (c) => {
  const denied = requirePerm(c, "users:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const [allUsers, planRows, ledgerSums] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.select().from(userPlans),
    db
      .select({ userId: creditsLedger.userId, balance: sql<number>`COALESCE(SUM(${creditsLedger.delta}), 0)` })
      .from(creditsLedger)
      .groupBy(creditsLedger.userId),
  ]);
  const planMap = new Map(planRows.map((p) => [p.userId, p.planId]));
  const creditMap = new Map(ledgerSums.map((r) => [r.userId, Number(r.balance)]));

  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    ["id", "name", "email", "role", "plan", "credits", "banned", "last_ip", "created_at"].join(","),
    ...allUsers.map((u) =>
      [
        esc(u.id),
        esc(u.name),
        esc(u.email),
        esc(isOwnerEmail(u.email) ? "owner" : u.role),
        esc(planMap.get(u.id) || "free"),
        esc(creditMap.get(u.id) ?? 0),
        esc(u.banned ? "yes" : "no"),
        esc(u.lastIp || ""),
        esc(u.createdAt.toISOString()),
      ].join(",")
    ),
  ];

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="beverlyflow-users-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
});

/** GET /api/admin/users/:id — full user detail drawer */
adminRoutes.get("/users/:id", async (c) => {
  const denied = requirePerm(c, "users:read");
  if (denied) return denied;

  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const u = await db.select().from(users).where(eq(users.id, id)).get();
  if (!u) return c.json({ error: "User not found" }, 404);

  const [credits, planRow, userPayments, userJobs, userV1, userKeys, userSessions] = await Promise.all([
    getCreditBalance(db, id),
    db.select().from(userPlans).where(eq(userPlans.userId, id)).get(),
    db.select().from(payments).where(eq(payments.userId, id)).orderBy(desc(payments.createdAt)).limit(30),
    db.select().from(jobs).where(eq(jobs.userId, id)).orderBy(desc(jobs.createdAt)).limit(30),
    db.select().from(v1Removals).where(eq(v1Removals.userId, id)).orderBy(desc(v1Removals.createdAt)).limit(30),
    db.select().from(apiKeys).where(eq(apiKeys.userId, id)).orderBy(desc(apiKeys.createdAt)),
    db.select().from(sessions).where(eq(sessions.userId, id)).orderBy(desc(sessions.createdAt)).limit(10),
  ]);

  return c.json({
    user: {
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? null,
      role: isOwnerEmail(u.email) ? "owner" : normalizeRole(u.role),
      banned: Boolean(u.banned && !isOwnerEmail(u.email)),
      banReason: u.banReason ?? null,
      lastIp: u.lastIp ?? null,
      lastActiveAt: u.lastActiveAt ? u.lastActiveAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
      credits,
      plan: planRow?.planId ?? "free",
      planStatus: planRow?.status ?? "active",
    },
    payments: userPayments.map((p) => ({
      id: p.id,
      provider: p.provider,
      providerRef: p.providerRef,
      amountUsd: p.amount / 100,
      credits: p.credits,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
    })),
    generations: [
      ...userJobs.map((j) => ({
        id: j.id,
        tool: j.type,
        status: j.status,
        credits: j.cost,
        createdAt: j.createdAt.toISOString(),
      })),
      ...userV1.map((r) => ({
        id: r.id,
        tool: r.channel === "mcp" ? "mcp_removal" : "api_removal",
        status: r.status,
        credits: r.credits,
        createdAt: r.createdAt.toISOString(),
      })),
    ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    apiKeys: userKeys.map((k) => ({
      id: k.id,
      name: k.name,
      prefix: k.prefix,
      revokedAt: k.revokedAt ? k.revokedAt.toISOString() : null,
      lastUsedAt: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
      createdAt: k.createdAt.toISOString(),
    })),
    sessions: userSessions.map((s) => ({
      id: s.id,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      createdAt: s.createdAt.toISOString(),
      expiresAt: s.expiresAt.toISOString(),
    })),
  });
});

/** Helper to guard against modifying the owner account */
async function loadTargetUser(db: ReturnType<typeof getDb>, id: string) {
  const row = await db.select().from(users).where(eq(users.id, id)).get();
  if (!row) return null;
  return {
    ...row,
    effectiveRole: isOwnerEmail(row.email) ? ("owner" as UserRole) : normalizeRole(row.role),
  };
}

/** POST /api/admin/users/:id/credits — grant or deduct credits with reason */
adminRoutes.post("/users/:id/credits", async (c) => {
  const denied = requirePerm(c, "users:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const raw = await c.req.json().catch(() => null);
  const parsed = z
    .object({
      delta: z.number().int().min(-100000).max(100000).refine((v) => v !== 0),
      reason: z.string().trim().min(1).max(200),
    })
    .safeParse(raw);
  if (!parsed.success) return c.json({ error: "Provide non-zero delta and reason." }, 400);

  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);
  if (target.effectiveRole === "owner" && actor.role !== "owner") {
    return c.json({ error: "Cannot modify the owner account." }, 403);
  }

  await appendLedgerEntry(db, {
    userId: target.id,
    delta: parsed.data.delta,
    reason: `admin:${parsed.data.reason}`,
    ref: `admin_cr_${crypto.randomUUID()}`,
  });
  const newBalance = await getCreditBalance(db, target.id);

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: parsed.data.delta > 0 ? "user.credits_granted" : "user.credits_deducted",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, delta: parsed.data.delta, reason: parsed.data.reason, newBalance },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true, newBalance });
});

/** POST /api/admin/users/:id/role — strictly enforces owner/admin hierarchy */
adminRoutes.post("/users/:id/role", async (c) => {
  const denied = requirePerm(c, "users:role_staff");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const raw = await c.req.json().catch(() => null);
  const parsed = z.object({ role: z.enum(["user", "staff", "admin"]) }).safeParse(raw);
  if (!parsed.success) return c.json({ error: "Invalid role." }, 400);

  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);

  const check = canChangeRole(actor.role, target.effectiveRole, parsed.data.role);
  if (!check.allowed) {
    return c.json({ error: check.reason || "Role change forbidden." }, 403);
  }

  await db.update(users).set({ role: parsed.data.role }).where(eq(users.id, target.id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.role_changed",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, from: target.effectiveRole, to: parsed.data.role },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true, role: parsed.data.role });
});

/** POST /api/admin/users/:id/plan */
adminRoutes.post("/users/:id/plan", async (c) => {
  const denied = requirePerm(c, "users:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const raw = await c.req.json().catch(() => null);
  const parsed = z
    .object({
      planId: z.enum(["free", "starter", "grow", "scale", "pro"]),
      interval: z.enum(["monthly", "yearly"]).default("monthly"),
    })
    .safeParse(raw);
  if (!parsed.success) return c.json({ error: "Invalid plan payload." }, 400);

  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);
  if (target.effectiveRole === "owner" && actor.role !== "owner") {
    return c.json({ error: "Cannot modify the owner account." }, 403);
  }

  if (parsed.data.planId === "free") {
    await db.delete(userPlans).where(eq(userPlans.userId, target.id));
  } else {
    const now = new Date();
    await db
      .insert(userPlans)
      .values({
        userId: target.id,
        planId: parsed.data.planId,
        billingInterval: parsed.data.interval,
        status: "active",
        trialEndsAt: null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userPlans.userId,
        set: {
          planId: parsed.data.planId,
          billingInterval: parsed.data.interval,
          status: "active",
          updatedAt: now,
        },
      });
  }

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.plan_changed",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, planId: parsed.data.planId, interval: parsed.data.interval },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** POST /api/admin/users/:id/cancel-subscription — admin immediate cancellation */
adminRoutes.post("/users/:id/cancel-subscription", async (c) => {
  const denied = requirePerm(c, "users:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const raw = (await c.req.json().catch(() => ({}))) as { reason?: string };
  const reason = typeof raw?.reason === "string" && raw.reason.trim() ? raw.reason.trim() : "Canceled immediately by admin";

  const db = getDb(c.env.DB);
  const target = await db.select().from(users).where(eq(users.id, targetId)).get();
  if (!target) return c.json({ error: "User not found" }, 404);

  const now = new Date();
  await db
    .update(userPlans)
    .set({
      status: "canceled",
      cancelAtPeriodEnd: false,
      cancelReason: reason,
      currentPeriodEnd: now,
      scheduledPlanId: null,
      scheduledInterval: null,
      updatedAt: now,
    })
    .where(eq(userPlans.userId, target.id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.subscription_canceled",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, reason, immediate: true },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** POST /api/admin/users/:id/revoke-sessions */
adminRoutes.post("/users/:id/revoke-sessions", async (c) => {
  const denied = requirePerm(c, "users:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);
  if (target.effectiveRole === "owner") {
    return c.json({ error: "Cannot revoke owner sessions." }, 403);
  }

  await db.delete(sessions).where(eq(sessions.userId, target.id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.sessions_revoked",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** POST /api/admin/users/:id/ban & /unban */
adminRoutes.post("/users/:id/ban", async (c) => {
  const denied = requirePerm(c, "users:ban");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const raw = await c.req.json().catch(() => ({}));
  const reason = typeof raw?.reason === "string" && raw.reason.trim() ? raw.reason.trim().slice(0, 240) : "Violation of terms";

  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);
  if (target.effectiveRole === "owner") {
    return c.json({ error: "The owner account can never be banned." }, 403);
  }
  if (target.effectiveRole === "admin" && actor.role !== "owner") {
    return c.json({ error: "Only the owner can ban an admin." }, 403);
  }

  await db
    .update(users)
    .set({ banned: true, banReason: reason, bannedAt: new Date() })
    .where(eq(users.id, target.id));
  await db.delete(sessions).where(eq(sessions.userId, target.id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.banned",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, reason },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

adminRoutes.post("/users/:id/unban", async (c) => {
  const denied = requirePerm(c, "users:ban");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);

  await db
    .update(users)
    .set({ banned: false, banReason: null, bannedAt: null })
    .where(eq(users.id, target.id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.unbanned",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** POST /api/admin/users/:id/reset-free-credits */
adminRoutes.post("/users/:id/reset-free-credits", async (c) => {
  const denied = requirePerm(c, "users:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);

  const settingRow = await db.select().from(appSettings).where(eq(appSettings.key, "free_credits")).get();
  const freeTarget = Math.max(0, Number(settingRow?.value || "3"));
  const current = await getCreditBalance(db, target.id);
  const delta = freeTarget - current;

  if (delta !== 0) {
    await appendLedgerEntry(db, {
      userId: target.id,
      delta,
      reason: "admin:reset_free_credits",
      ref: `admin_reset_${crypto.randomUUID()}`,
    });
  }

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.reset_free_credits",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, previous: current, next: freeTarget },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true, newBalance: freeTarget });
});

/** DELETE /api/admin/users/:id */
adminRoutes.delete("/users/:id", async (c) => {
  const denied = requirePerm(c, "users:delete");
  if (denied) return denied;

  const actor = c.get("user")!;
  const targetId = c.req.param("id");
  const db = getDb(c.env.DB);
  const target = await loadTargetUser(db, targetId);
  if (!target) return c.json({ error: "User not found" }, 404);
  if (target.effectiveRole === "owner") {
    return c.json({ error: "The owner account can never be deleted." }, 403);
  }
  if (target.effectiveRole === "admin" && actor.role !== "owner") {
    return c.json({ error: "Only the owner can delete an admin." }, 403);
  }

  await db.delete(users).where(eq(users.id, target.id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "user.deleted",
    targetType: "user",
    targetId: target.id,
    details: { targetEmail: target.email, targetRole: target.effectiveRole },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** GET /api/admin/payments */
adminRoutes.get("/payments", async (c) => {
  const denied = requirePerm(c, "payments:read");
  if (denied) return denied;

  const statusFilter = (c.req.query("status") || "all").toLowerCase();
  const db = getDb(c.env.DB);
  const [rows, allUsers] = await Promise.all([
    db.select().from(payments).orderBy(desc(payments.createdAt)).limit(200),
    db.select({ id: users.id, email: users.email, name: users.name }).from(users),
  ]);
  const userMap = new Map(allUsers.map((u) => [u.id, u]));

  let list = rows.map((p) => {
    let invoiceUrl: string | null = null;
    let planId = "starter";
    let interval = "monthly";
    try {
      const raw = JSON.parse(p.raw || "{}");
      invoiceUrl = raw.invoiceUrl || raw.invoice_url || null;
      if (raw.planId) planId = String(raw.planId);
      if (raw.interval) interval = String(raw.interval);
    } catch {
      // ignore
    }
    return {
      id: p.id,
      provider: p.provider,
      providerRef: p.providerRef,
      userId: p.userId,
      userEmail: userMap.get(p.userId)?.email || p.userId,
      amountUsd: p.amount / 100,
      credits: p.credits,
      planId,
      interval,
      invoiceUrl,
      status: effectivePaymentStatus(p.status, p.createdAt),
      createdAt: p.createdAt.toISOString(),
    };
  });

  const summary = {
    ipnConfigured: Boolean(c.env.NOWPAYMENTS_IPN_SECRET?.trim()),
    apiConfigured: Boolean(c.env.NOWPAYMENTS_API_KEY?.trim()),
    completedCount: list.filter((p) => p.status.toLowerCase() === "completed").length,
    failedPendingCount: list.filter((p) =>
      ["pending", "failed", "expired", "partially_paid", "waiting", "confirming"].includes(
        p.status.toLowerCase()
      )
    ).length,
    refundedCount: list.filter((p) => p.status.toLowerCase() === "refunded").length,
    refundPolicyDays: 7,
  };

  if (statusFilter === "failed_pending") {
    list = list.filter((p) =>
      ["pending", "failed", "expired", "partially_paid", "waiting", "confirming"].includes(
        p.status.toLowerCase()
      )
    );
  } else if (statusFilter !== "all") {
    list = list.filter((p) => p.status.toLowerCase() === statusFilter);
  }

  return c.json({ payments: list, summary });
});

/** POST /api/admin/payments/:id/mark-paid — manual override for edge cases */
adminRoutes.post("/payments/:id/mark-paid", async (c) => {
  const denied = requirePerm(c, "payments:mark_paid");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const p = await db.select().from(payments).where(eq(payments.id, id)).get();
  if (!p) return c.json({ error: "Payment not found" }, 404);
  if (p.status === "completed") return c.json({ ok: true, alreadyCompleted: true });

  await db.update(payments).set({ status: "completed" }).where(eq(payments.id, p.id));

  await appendLedgerEntry(db, {
    userId: p.userId,
    delta: p.credits,
    reason: `manual_mark_paid:${p.id}`,
    ref: `payment_${p.id}`,
  });

  let planId = "starter";
  let interval = "monthly";
  try {
    const raw = JSON.parse(p.raw || "{}");
    if (raw.planId) planId = String(raw.planId);
    if (raw.interval) interval = String(raw.interval);
  } catch {
    // ignore
  }

  if (getPlanById(planId)) {
    const now = new Date();
    await db
      .insert(userPlans)
      .values({
        userId: p.userId,
        planId,
        billingInterval: interval,
        status: "active",
        trialEndsAt: null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userPlans.userId,
        set: { planId, billingInterval: interval, status: "active", updatedAt: now },
      });
  }

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "payment.marked_paid",
    targetType: "payment",
    targetId: p.id,
    details: { userId: p.userId, credits: p.credits, planId, amountUsd: p.amount / 100 },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** GET /api/admin/subscriptions */
adminRoutes.get("/subscriptions", async (c) => {
  const denied = requirePerm(c, "subscriptions:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const [planRows, allUsers, ledgerSums] = await Promise.all([
    db.select().from(userPlans).orderBy(desc(userPlans.updatedAt)),
    db.select({ id: users.id, email: users.email, name: users.name }).from(users),
    db
      .select({ userId: creditsLedger.userId, balance: sql<number>`COALESCE(SUM(${creditsLedger.delta}), 0)` })
      .from(creditsLedger)
      .groupBy(creditsLedger.userId),
  ]);
  const userMap = new Map(allUsers.map((u) => [u.id, u]));
  const creditMap = new Map(ledgerSums.map((r) => [r.userId, Number(r.balance)]));

  return c.json({
    subscriptions: planRows.map((p) => {
      const u = userMap.get(p.userId);
      const renewalMs =
        p.trialEndsAt?.getTime() ??
        p.updatedAt.getTime() + (p.billingInterval === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000;
      return {
        userId: p.userId,
        userName: u?.name || "",
        userEmail: u?.email || p.userId,
        planId: p.planId,
        billingInterval: p.billingInterval,
        status: p.status,
        creditsRemaining: creditMap.get(p.userId) ?? 0,
        renewalAt: new Date(renewalMs).toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      };
    }),
  });
});

/** COUPONS CRUD */
adminRoutes.get("/coupons", async (c) => {
  const denied = requirePerm(c, "coupons:read");
  if (denied) return denied;
  const db = getDb(c.env.DB);
  const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
  return c.json({
    coupons: rows.map((r) => ({
      id: r.id,
      code: r.code,
      type: r.type,
      value: r.value,
      maxUses: r.maxUses,
      perUserLimit: r.perUserLimit,
      usedCount: r.usedCount,
      appliesToPlans: JSON.parse(r.appliesToPlans || "[]"),
      expiresAt: r.expiresAt ? r.expiresAt.toISOString() : null,
      active: Boolean(r.active),
      createdAt: r.createdAt.toISOString(),
    })),
  });
});

adminRoutes.post("/coupons", async (c) => {
  const denied = requirePerm(c, "coupons:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const raw = await c.req.json().catch(() => null);
  const parsed = z
    .object({
      code: z.string().trim().min(2).max(40),
      type: z.enum(["percent", "fixed", "credits"]),
      value: z.number().int().positive(),
      maxUses: z.number().int().positive().nullable().optional(),
      perUserLimit: z.number().int().positive().default(1),
      appliesToPlans: z.array(z.string()).default([]),
      expiresAt: z.string().nullable().optional(),
      active: z.boolean().default(true),
    })
    .safeParse(raw);
  if (!parsed.success) return c.json({ error: "Invalid coupon parameters." }, 400);

  const code = parsed.data.code.toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const db = getDb(c.env.DB);
  const id = `cpn_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;

  try {
    await db.insert(coupons).values({
      id,
      code,
      type: parsed.data.type,
      value: parsed.data.value,
      maxUses: parsed.data.maxUses ?? null,
      perUserLimit: parsed.data.perUserLimit,
      usedCount: 0,
      appliesToPlans: JSON.stringify(parsed.data.appliesToPlans),
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
      active: parsed.data.active,
      createdBy: actor.email,
      createdAt: new Date(),
    });
  } catch {
    return c.json({ error: "A coupon with that code already exists." }, 409);
  }

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "coupon.created",
    targetType: "coupon",
    targetId: id,
    details: { code, type: parsed.data.type, value: parsed.data.value },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true, id, code }, 201);
});

adminRoutes.patch("/coupons/:id", async (c) => {
  const denied = requirePerm(c, "coupons:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const raw = await c.req.json().catch(() => null);
  const active = Boolean(raw?.active);
  const db = getDb(c.env.DB);
  await db.update(coupons).set({ active }).where(eq(coupons.id, id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "coupon.toggled",
    targetType: "coupon",
    targetId: id,
    details: { active },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

adminRoutes.delete("/coupons/:id", async (c) => {
  const denied = requirePerm(c, "coupons:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  await db.delete(coupons).where(eq(coupons.id, id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "coupon.deleted",
    targetType: "coupon",
    targetId: id,
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** MESSAGES INBOX */
adminRoutes.get("/messages", async (c) => {
  const denied = requirePerm(c, "messages:read");
  if (denied) return denied;
  const db = getDb(c.env.DB);
  const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(200);
  return c.json({
    messages: rows.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      subject: m.subject,
      body: m.body,
      status: m.status,
      ipAddress: m.ipAddress,
      createdAt: m.createdAt.toISOString(),
    })),
  });
});

adminRoutes.patch("/messages/:id", async (c) => {
  const denied = requirePerm(c, "messages:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const raw = await c.req.json().catch(() => null);
  const status = raw?.status === "read" || raw?.status === "unread" || raw?.status === "archived" ? raw.status : null;
  if (!status) return c.json({ error: "Invalid status." }, 400);

  const db = getDb(c.env.DB);
  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "message.status_updated",
    targetType: "message",
    targetId: id,
    details: { status },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

adminRoutes.delete("/messages/:id", async (c) => {
  const denied = requirePerm(c, "messages:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  await db.delete(contactMessages).where(eq(contactMessages.id, id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "message.deleted",
    targetType: "message",
    targetId: id,
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** GENERATIONS / JOBS */
adminRoutes.get("/jobs", async (c) => {
  const denied = requirePerm(c, "jobs:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const [webJobs, apiJobs, allUsers] = await Promise.all([
    db.select().from(jobs).orderBy(desc(jobs.createdAt)).limit(150),
    db.select().from(v1Removals).orderBy(desc(v1Removals.createdAt)).limit(150),
    db.select({ id: users.id, email: users.email }).from(users),
  ]);
  const emailMap = new Map(allUsers.map((u) => [u.id, u.email]));

  const combined = [
    ...webJobs.map((j) => ({
      id: j.id,
      source: "web" as const,
      userId: j.userId,
      userEmail: j.userId ? emailMap.get(j.userId) || j.userId : "anonymous",
      tool: j.type,
      status: j.status,
      credits: j.cost,
      error: j.error,
      createdAt: j.createdAt.toISOString(),
    })),
    ...apiJobs.map((r) => ({
      id: r.id,
      source: "v1" as const,
      userId: r.userId,
      userEmail: emailMap.get(r.userId) || r.userId,
      tool: r.channel === "mcp" ? "mcp_removal" : "api_removal",
      status: r.status,
      credits: r.credits,
      error: r.errorMessage,
      createdAt: r.createdAt.toISOString(),
    })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return c.json({ jobs: combined.slice(0, 200) });
});

adminRoutes.post("/jobs/:id/refund", async (c) => {
  const denied = requirePerm(c, "jobs:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const db = getDb(c.env.DB);

  const webJob = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (webJob && webJob.userId && webJob.cost > 0) {
    await appendLedgerEntry(db, {
      userId: webJob.userId,
      delta: webJob.cost,
      reason: `admin_job_refund:${webJob.id}`,
      ref: `admin_refund_job_${webJob.id}`,
    });
    await recordAuditLog(db, {
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "job.refunded",
      targetType: "job",
      targetId: webJob.id,
      details: { userId: webJob.userId, credits: webJob.cost },
      ipAddress: getClientIp(c.req.raw),
    });
    return c.json({ ok: true, refunded: webJob.cost });
  }

  const v1Job = await db.select().from(v1Removals).where(eq(v1Removals.id, id)).get();
  if (v1Job && v1Job.credits > 0) {
    await appendLedgerEntry(db, {
      userId: v1Job.userId,
      delta: v1Job.credits,
      reason: `admin_v1_refund:${v1Job.id}`,
      ref: `admin_refund_v1_${v1Job.id}`,
    });
    await db.update(v1Removals).set({ fundingState: "refunded" }).where(eq(v1Removals.id, v1Job.id));
    await recordAuditLog(db, {
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "job.refunded",
      targetType: "v1_removal",
      targetId: v1Job.id,
      details: { userId: v1Job.userId, credits: v1Job.credits },
      ipAddress: getClientIp(c.req.raw),
    });
    return c.json({ ok: true, refunded: v1Job.credits });
  }

  return c.json({ error: "Refundable job not found." }, 404);
});

adminRoutes.post("/jobs/:id/retry", async (c) => {
  const denied = requirePerm(c, "jobs:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const webJob = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (webJob) {
    await db.update(jobs).set({ status: "queued", error: null }).where(eq(jobs.id, id));
  } else {
    await db.update(v1Removals).set({ status: "queued", errorMessage: null }).where(eq(v1Removals.id, id));
  }

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "job.retried",
    targetType: "job",
    targetId: id,
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** API KEYS */
adminRoutes.get("/api-keys", async (c) => {
  const denied = requirePerm(c, "apikeys:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const [rows, allUsers] = await Promise.all([
    db.select().from(apiKeys).orderBy(desc(apiKeys.createdAt)).limit(200),
    db.select({ id: users.id, email: users.email }).from(users),
  ]);
  const emailMap = new Map(allUsers.map((u) => [u.id, u.email]));

  return c.json({
    keys: rows.map((k) => ({
      id: k.id,
      userId: k.userId,
      userEmail: emailMap.get(k.userId) || k.userId,
      name: k.name,
      prefix: k.prefix,
      lastUsedAt: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
      revokedAt: k.revokedAt ? k.revokedAt.toISOString() : null,
      createdAt: k.createdAt.toISOString(),
    })),
  });
});

adminRoutes.post("/api-keys/:id/revoke", async (c) => {
  const denied = requirePerm(c, "apikeys:revoke");
  if (denied) return denied;

  const actor = c.get("user")!;
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const keyRow = await db.select().from(apiKeys).where(eq(apiKeys.id, id)).get();
  if (!keyRow) return c.json({ error: "Key not found" }, 404);

  await db.update(apiKeys).set({ revokedAt: new Date() }).where(eq(apiKeys.id, id));

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "apikey.revoked",
    targetType: "api_key",
    targetId: id,
    details: { prefix: keyRow.prefix, userId: keyRow.userId },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

/** AUDIT LOG */
adminRoutes.get("/audit", async (c) => {
  const denied = requirePerm(c, "audit:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const actionFilter = (c.req.query("action") || "").trim();
  const rows = actionFilter
    ? await db
        .select()
        .from(adminAuditLog)
        .where(eq(adminAuditLog.action, actionFilter))
        .orderBy(desc(adminAuditLog.createdAt))
        .limit(200)
    : await db.select().from(adminAuditLog).orderBy(desc(adminAuditLog.createdAt)).limit(200);

  return c.json({
    logs: rows.map((r) => ({
      id: r.id,
      actorId: r.actorId,
      actorEmail: r.actorEmail,
      actorRole: r.actorRole,
      action: r.action,
      targetType: r.targetType,
      targetId: r.targetId,
      details: r.details,
      ipAddress: r.ipAddress,
      createdAt: r.createdAt.toISOString(),
    })),
  });
});

/** SETTINGS */
adminRoutes.get("/settings", async (c) => {
  const denied = requirePerm(c, "settings:read");
  if (denied) return denied;

  const db = getDb(c.env.DB);
  const rows = await db.select().from(appSettings);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return c.json({ settings: map });
});

adminRoutes.put("/settings", async (c) => {
  const denied = requirePerm(c, "settings:write");
  if (denied) return denied;

  const actor = c.get("user")!;
  const raw = await c.req.json().catch(() => null);
  const parsed = z.record(z.string(), z.string()).safeParse(raw?.settings);
  if (!parsed.success) return c.json({ error: "Invalid settings map." }, 400);

  const db = getDb(c.env.DB);
  const now = new Date();
  for (const [key, value] of Object.entries(parsed.data)) {
    await db
      .insert(appSettings)
      .values({ key, value, updatedBy: actor.email, updatedAt: now })
      .onConflictDoUpdate({
        target: appSettings.key,
        set: { value, updatedBy: actor.email, updatedAt: now },
      });
  }

  await recordAuditLog(db, {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "settings.updated",
    targetType: "settings",
    targetId: "app_settings",
    details: { keys: Object.keys(parsed.data) },
    ipAddress: getClientIp(c.req.raw),
  });

  return c.json({ ok: true });
});

adminRoutes.post("/test-email", async (c) => {
  const denied = requirePerm(c, "settings:write");
  if (denied) return denied;
  const actor = c.get("user")!;

  const body = (await c.req.json().catch(() => ({}))) as {
    template?: string;
    to?: string;
  };
  const to = (body.to || actor.email || "").trim();
  if (!to || !to.includes("@")) {
    return c.json({ error: "Valid recipient email required" }, 400);
  }

  const {
    buildCreditsAddedEmail,
    buildEmailOtpEmail,
    buildMagicLinkEmail,
    buildPasswordResetEmail,
    buildPaymentReceiptEmail,
    buildSubscriptionCancelEmail,
    buildWelcomeEmail,
    sendEmail,
  } = await import("../lib/email");

  const tpl = body.template || "welcome";
  const built =
    tpl === "password_reset"
      ? buildPasswordResetEmail("https://beverlyflow.xyz/reset-password?token=test-token")
      : tpl === "email_otp"
        ? buildEmailOtpEmail("123456")
        : tpl === "magic_link"
          ? buildMagicLinkEmail("https://beverlyflow.xyz/dashboard")
          : tpl === "payment_receipt"
            ? buildPaymentReceiptEmail({
                description: "BeverlyFlow Pro (Monthly)",
                amountCents: 1900,
                credits: 200,
                invoiceNumber: "BF-TEST-0001",
              })
            : tpl === "credits_added"
              ? buildCreditsAddedEmail({ credits: 50, reason: "Admin test" })
              : tpl === "subscription_cancel"
                ? buildSubscriptionCancelEmail({
                    planName: "Pro",
                    currentPeriodEnd: new Date(Date.now() + 7 * 86400_000).toISOString(),
                  })
                : buildWelcomeEmail(actor.name);

  try {
    await sendEmail(c.env, { to, ...built }, { throwOnMissingBinding: true });
    return c.json({ ok: true, template: tpl, to });
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : "Failed to send test email" },
      503
    );
  }
});
