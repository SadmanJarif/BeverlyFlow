export type UserRole = "user" | "staff" | "admin" | "owner";

export const OWNER_EMAIL = "sadmanmubassir@gmail.com";

export type AdminPermission =
  | "overview:read"
  | "users:read"
  | "users:write"
  | "users:ban"
  | "users:delete"
  | "users:role_staff"
  | "users:role_admin"
  | "payments:read"
  | "payments:mark_paid"
  | "subscriptions:read"
  | "coupons:read"
  | "coupons:write"
  | "messages:read"
  | "messages:write"
  | "jobs:read"
  | "jobs:write"
  | "apikeys:read"
  | "apikeys:revoke"
  | "audit:read"
  | "settings:read"
  | "settings:write";

const ALL_PERMISSIONS: readonly AdminPermission[] = [
  "overview:read",
  "users:read",
  "users:write",
  "users:ban",
  "users:delete",
  "users:role_staff",
  "users:role_admin",
  "payments:read",
  "payments:mark_paid",
  "subscriptions:read",
  "coupons:read",
  "coupons:write",
  "messages:read",
  "messages:write",
  "jobs:read",
  "jobs:write",
  "apikeys:read",
  "apikeys:revoke",
  "audit:read",
  "settings:read",
  "settings:write",
];

export const ROLE_PERMISSIONS: Record<UserRole, readonly AdminPermission[]> = {
  owner: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter((p) => p !== "users:role_admin"),
  staff: ["overview:read", "users:read", "payments:read", "messages:read"],
  user: [],
};

export function normalizeRole(raw?: string | null): UserRole {
  if (raw === "owner" || raw === "admin" || raw === "staff" || raw === "user") {
    return raw;
  }
  return "user";
}

export function isOwnerEmail(email?: string | null): boolean {
  return (email || "").trim().toLowerCase() === OWNER_EMAIL;
}

/** Parse a comma-separated ADMIN_EMAIL config value into normalized emails. */
export function parseAdminEmails(raw?: string | null): string[] {
  return (raw || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True when email is in the comma-separated ADMIN_EMAIL list (owner always counts). */
export function isAdminEmail(email?: string | null, adminEmailConfig?: string | null): boolean {
  const normalized = (email || "").trim().toLowerCase();
  if (!normalized) return false;
  return normalized === OWNER_EMAIL || parseAdminEmails(adminEmailConfig).includes(normalized);
}

export function isAdminPanelRole(role?: string | null): boolean {
  const r = normalizeRole(role);
  return r === "owner" || r === "admin" || r === "staff";
}

export function hasPermission(role: string | null | undefined, perm: AdminPermission): boolean {
  const r = normalizeRole(role);
  return ROLE_PERMISSIONS[r].includes(perm);
}

/**
 * Enforce role-change hierarchy:
 * - Nobody can ever demote/modify the owner account or assign "owner".
 * - Only owner can promote to "admin" or demote an "admin".
 * - Admin can move non-admin users between "user" and "staff".
 * - Staff and user cannot change roles.
 */
export function canChangeRole(
  actorRole: UserRole,
  targetRole: UserRole,
  nextRole: UserRole
): { allowed: boolean; reason?: string } {
  if (targetRole === "owner") {
    return { allowed: false, reason: "The owner account cannot be modified." };
  }
  if (nextRole === "owner") {
    return { allowed: false, reason: "The owner role cannot be assigned." };
  }
  if (actorRole === "owner") {
    return { allowed: true };
  }
  if (actorRole === "admin") {
    if (targetRole === "admin" || nextRole === "admin") {
      return { allowed: false, reason: "Only the owner can create or remove admins." };
    }
    return { allowed: true };
  }
  return { allowed: false, reason: "Insufficient permissions to change roles." };
}
