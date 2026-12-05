import { Hono } from "hono";
import type { AppVariables, WorkerEnv } from "../env";
import { verifySignedFileUrl } from "../lib/signing";

export const filesRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * GET /api/files/:key
 * Serves private R2 objects ONLY when presented with a valid, non-expired HMAC-SHA256 signature.
 * Buckets are never exposed publicly.
 */
filesRoutes.get("/:key{.+}", async (c) => {
  const rawKey = c.req.param("key");
  const key = decodeURIComponent(rawKey);
  const exp = c.req.query("exp");
  const sig = c.req.query("sig");
  const download = c.req.query("download");

  // Prevent path traversal
  if (!key || key.includes("..") || key.startsWith("/")) {
    return c.json({ error: "Invalid file key" }, 400);
  }

  const secret = c.env.FILE_SIGNING_SECRET || c.env.BETTER_AUTH_SECRET || "dev-signing-secret";
  const check = await verifySignedFileUrl(key, exp, sig, secret);
  if (!check.valid) {
    return c.json({ error: check.reason || "Invalid or expired download link" }, 403);
  }

  const obj = await c.env.FILES.get(key);
  if (!obj) {
    return c.json({ error: "File has expired or been deleted" }, 404);
  }

  const headers = new Headers();
  headers.set("Content-Type", obj.httpMetadata?.contentType || "application/octet-stream");
  headers.set("Cache-Control", "private, max-age=300");
  headers.set("X-Content-Type-Options", "nosniff");
  if (download) {
    const safeName = download.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
    headers.set("Content-Disposition", `attachment; filename="${safeName}"`);
  }

  return new Response(obj.body, { status: 200, headers });
});
