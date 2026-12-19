import { eq } from "drizzle-orm";
import { isAdminEmail, isOwnerEmail, normalizeRole, type UserRole } from "../../shared/rbac";
import type { AppDb } from "../db";
import { adminAuditLog, users } from "../db/schema";

export async function recordAuditLog(
  db: AppDb,
  entry: {
    actorId?: string | null;
    actorEmail?: string | null;
    actorRole?: string | null;
    action: string;
    targetType?: string | null;
    targetId?: string | null;
    details?: Record<string, unknown>;
    ipAddress?: string | null;
  }
): Promise<void> {
  try {
    await db.insert(adminAuditLog).values({
      id: `aud_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
      actorId: entry.actorId ?? null,
      actorEmail: entry.actorEmail ?? null,
      actorRole: entry.actorRole ?? null,
      action: entry.action,
      targetType: entry.targetType ?? null,
      targetId: entry.targetId ?? null,
      details: JSON.stringify(entry.details ?? {}),
      ipAddress: entry.ipAddress ?? null,
      createdAt: new Date(),
    });
  } catch {
    // Audit logging must never crash the request
  }
}

/**
 * Always reads role & ban status from D1 users row (never trusts JWT/client claims).
 * Auto-promotes sadmanmubassir@gmail.com to "owner" and ensures it is never banned.
 */
export async function resolveDbUserAuth(
  db: AppDb,
  userId: string,
  email: string,
  ipAddress?: string | null,
  adminEmailConfig?: string | null
): Promise<{ role: UserRole; banned: boolean; banReason: string | null }> {
  const row = await db
    .select({
      role: users.role,
      banned: users.banned,
      banReason: users.banReason,
      lastActiveAt: users.lastActiveAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .get();

  if (!row) {
    const role: UserRole = isOwnerEmail(email)
      ? "owner"
      : isAdminEmail(email, adminEmailConfig)
        ? "admin"
        : "user";
    return { role, banned: false, banReason: null };
  }

  let role = normalizeRole(row.role);
  let banned = Boolean(row.banned);
  let banReason = row.banReason ?? null;

  // Hard requirement: sadmanmubassir@gmail.com is always owner and can never be demoted or banned
  if (isOwnerEmail(email) && (role !== "owner" || banned)) {
    role = "owner";
    banned = false;
    banReason = null;
    await db
      .update(users)
      .set({ role: "owner", banned: false, banReason: null, bannedAt: null })
      .where(eq(users.id, userId));
  } else if (isAdminEmail(email, adminEmailConfig) && role !== "admin" && role !== "owner") {
    // Emails in the comma-separated ADMIN_EMAIL config are always admins.
    role = "admin";
    banned = false;
    banReason = null;
    await db
      .update(users)
      .set({ role: "admin", banned: false, banReason: null, bannedAt: null })
      .where(eq(users.id, userId));
  }

  // Opportunistically refresh lastActiveAt + lastIp at most every 5 minutes
  const now = Date.now();
  const prevActive = row.lastActiveAt ? row.lastActiveAt.getTime() : 0;
  if (now - prevActive > 5 * 60 * 1000) {
    try {
      await db
        .update(users)
        .set({ lastActiveAt: new Date(now), lastIp: ipAddress ?? null })
        .where(eq(users.id, userId));
    } catch {
      // Non-fatal
    }
  }

  return { role, banned, banReason };
}
