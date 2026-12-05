import { eq, inArray, lte } from "drizzle-orm";
import { getDb } from "../db";
import { filesStore } from "../db/schema";
import type { WorkerEnv } from "../env";

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/**
 * Private file storage adapter:
 * Uses Cloudflare R2 (`env.FILES`) whenever bound; seamlessly falls back to D1 `files_store`
 * when R2 hasn't been enabled on the Cloudflare account yet.
 */
export async function putPrivateFile(
  env: WorkerEnv,
  params: {
    key: string;
    bytes: Uint8Array;
    contentType: string;
    expiresAt: Date;
    customMetadata?: Record<string, string>;
  }
): Promise<void> {
  if (env.FILES) {
    await env.FILES.put(params.key, params.bytes, {
      httpMetadata: { contentType: params.contentType },
      customMetadata: params.customMetadata,
    });
    return;
  }

  const db = getDb(env.DB);
  const b64 = uint8ToBase64(params.bytes);
  await db
    .insert(filesStore)
    .values({
      key: params.key,
      contentType: params.contentType,
      dataB64: b64,
      expiresAt: params.expiresAt,
    })
    .onConflictDoUpdate({
      target: filesStore.key,
      set: {
        contentType: params.contentType,
        dataB64: b64,
        expiresAt: params.expiresAt,
      },
    });
}

export async function getPrivateFile(
  env: WorkerEnv,
  key: string
): Promise<{ body: ReadableStream | Uint8Array; contentType: string } | null> {
  if (env.FILES) {
    const obj = await env.FILES.get(key);
    if (!obj) return null;
    return {
      body: obj.body,
      contentType: obj.httpMetadata?.contentType || "application/octet-stream",
    };
  }

  const db = getDb(env.DB);
  const row = await db.select().from(filesStore).where(eq(filesStore.key, key)).get();
  if (!row) return null;
  if (row.expiresAt.getTime() <= Date.now()) {
    await db.delete(filesStore).where(eq(filesStore.key, key));
    return null;
  }
  return {
    body: base64ToUint8(row.dataB64),
    contentType: row.contentType,
  };
}

export async function deletePrivateFiles(env: WorkerEnv, keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  if (env.FILES) {
    await env.FILES.delete(keys);
    return;
  }
  const db = getDb(env.DB);
  await db.delete(filesStore).where(inArray(filesStore.key, keys));
}

export async function purgeExpiredFallbackFiles(env: WorkerEnv): Promise<void> {
  const db = getDb(env.DB);
  await db.delete(filesStore).where(lte(filesStore.expiresAt, new Date()));
}
