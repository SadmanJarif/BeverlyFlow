import { and, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { LIMITS } from "../../shared/config";
import { getDb } from "../db";
import { apiKeys } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { createUserApiKey, listUserApiKeys } from "../lib/api-keys";

export const apiKeysRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

const createKeySchema = z.object({
  name: z.string().trim().min(1, "Key name is required").max(60, "Key name too long"),
  scopes: z.array(z.string().min(1).max(40)).max(12).optional(),
});

apiKeysRoutes.get("/", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const db = getDb(c.env.DB);
  const keys = await listUserApiKeys(db, user.id);
  return c.json({ keys, limit: LIMITS.maxApiKeysPerUser });
});

apiKeysRoutes.post("/", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const raw = await c.req.json().catch(() => null);
  const parsed = createKeySchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid key name" }, 400);
  }

  const db = getDb(c.env.DB);
  const existing = await listUserApiKeys(db, user.id);
  if (existing.length >= LIMITS.maxApiKeysPerUser) {
    return c.json(
      { error: `Maximum of ${LIMITS.maxApiKeysPerUser} active API keys reached. Delete an unused key first.` },
      400
    );
  }

  const created = await createUserApiKey(db, user.id, parsed.data.name, parsed.data.scopes ?? ["*"]);
  return c.json({ key: created.key, rawKey: created.rawKey }, 201);
});

apiKeysRoutes.delete("/:id", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id), isNull(apiKeys.revokedAt)));

  return c.json({ deleted: true });
});
