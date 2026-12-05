import { and, desc, eq, isNull } from "drizzle-orm";
import type { ApiKeyRow } from "../../shared/types";
import type { AppDb } from "../db";
import { apiKeys, users } from "../db/schema";

const encoder = new TextEncoder();

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateRawApiKey(): { rawKey: string; prefix: string } {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const rawKey = `bf_${hex}`;
  const prefix = `${rawKey.slice(0, 7)}••••`;
  return { rawKey, prefix };
}

export async function listUserApiKeys(db: AppDb, userId: string): Promise<ApiKeyRow[]> {
  const rows = await db
    .select()
    .from(apiKeys)
    .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
    .orderBy(desc(apiKeys.createdAt));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    prefix: r.prefix,
    createdAt: r.createdAt.toISOString(),
    lastUsedAt: r.lastUsedAt ? r.lastUsedAt.toISOString() : null,
  }));
}

export async function createUserApiKey(
  db: AppDb,
  userId: string,
  name: string
): Promise<{ key: ApiKeyRow; rawKey: string }> {
  const { rawKey, prefix } = generateRawApiKey();
  const keyHash = await sha256Hex(rawKey);
  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(apiKeys).values({
    id,
    userId,
    name,
    prefix,
    keyHash,
    createdAt: now,
    lastUsedAt: null,
    revokedAt: null,
  });

  return {
    rawKey,
    key: {
      id,
      name,
      prefix,
      createdAt: now.toISOString(),
      lastUsedAt: null,
    },
  };
}

export async function authenticateBearerApiKey(
  db: AppDb,
  authHeader: string | undefined
): Promise<{
  userId: string;
  email: string;
  name: string;
  keyId: string;
} | null> {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(bf_[a-f0-9]{16,})$/i);
  if (!match) return null;

  const rawKey = match[1].trim();
  const hash = await sha256Hex(rawKey);

  const row = await db
    .select({
      keyId: apiKeys.id,
      userId: apiKeys.userId,
      revokedAt: apiKeys.revokedAt,
      email: users.email,
      name: users.name,
      banned: users.banned,
      role: users.role,
    })
    .from(apiKeys)
    .innerJoin(users, eq(apiKeys.userId, users.id))
    .where(eq(apiKeys.keyHash, hash))
    .get();

  if (!row || row.revokedAt) return null;
  if (row.banned && row.role !== "owner") return null;

  // Update last_used_at asynchronously
  await db
    .update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, row.keyId))
    .catch(() => {});

  return {
    userId: row.userId,
    email: row.email,
    name: row.name,
    keyId: row.keyId,
  };
}
