import { and, desc, eq, gte, lt } from "drizzle-orm";
import { Hono } from "hono";
import { BRAND, CREDIT_COSTS, getPlanById, LIMITS } from "../../shared/config";
import { getDb } from "../db";
import { userPlans, v1Removals, v1Uploads } from "../db/schema";
import type { WorkerEnv } from "../env";
import { runDeepCleanRegeneration } from "../lib/ai-image";
import { authenticateBearerApiKey } from "../lib/api-keys";
import { chargeCredits, getCreditBalance, refundCredits } from "../lib/credits";
import { hmacHex, timingSafeEqualStr } from "../lib/signing";
import { getPrivateFile, putPrivateFile } from "../lib/storage";

interface V1Variables {
  apiUser: {
    userId: string;
    email: string;
    name: string;
    keyId: string;
    scopes?: string[];
  };
}

export const v1Routes = new Hono<{ Bindings: WorkerEnv; Variables: V1Variables }>();

function ok<T>(data: T) {
  return { success: true as const, data };
}

function fail(message: string, code: string) {
  return { success: false as const, message, code };
}

function getSigningSecret(env: WorkerEnv): string {
  return env.FILE_SIGNING_SECRET || env.BETTER_AUTH_SECRET || "dev-signing-secret";
}

function normalizeContentType(ct: string): string {
  const lower = ct.trim().toLowerCase().split(";")[0];
  if (lower === "image/jpg") return "image/jpeg";
  if (lower === "audio/mp3") return "audio/mpeg";
  return lower;
}

function mediaCategoryAndLimits(contentType: string): {
  kind: "image" | "audio" | "video";
  maxBytes: number;
  estimatedCredits: number;
} | null {
  if (LIMITS.allowedImageTypes.includes(contentType)) {
    return { kind: "image", maxBytes: LIMITS.maxImageBytes, estimatedCredits: CREDIT_COSTS.api_image };
  }
  if (LIMITS.allowedAudioTypes.includes(contentType)) {
    return { kind: "audio", maxBytes: LIMITS.maxAudioBytes, estimatedCredits: CREDIT_COSTS.api_audio_per_minute };
  }
  if (LIMITS.allowedVideoTypes.includes(contentType)) {
    return { kind: "video", maxBytes: LIMITS.maxVideoBytes, estimatedCredits: CREDIT_COSTS.api_video_per_second };
  }
  return null;
}

export function buildOpenApiSpec(baseUrl: string) {
  const host = baseUrl.replace(/\/$/, "");
  return {
    openapi: "3.1.0",
    info: {
      title: "BeverlyFlow API",
      version: "1.0.0",
      description:
        "Strip C2PA Content Credentials and disrupt invisible AI watermarks from your own code or AI coding agent. Uses the same credits, checks, and automatic failure refunds as the BeverlyFlow website.",
    },
    servers: [{ url: host }],
    security: [{ apiKey: [] }],
    components: {
      securitySchemes: {
        apiKey: {
          type: "http",
          scheme: "bearer",
          description: `A personal API key from ${host}/dashboard#api-keys, starting with \`bf_\`.`,
        },
      },
      schemas: {
        Error: {
          type: "object",
          required: ["success", "message", "code"],
          properties: {
            success: { type: "boolean", const: false },
            message: { type: "string" },
            code: { type: "string" },
          },
        },
        Account: {
          type: "object",
          required: ["email", "plan", "credits"],
          properties: {
            email: { type: "string", format: "email" },
            plan: { type: ["string", "null"] },
            credits: {
              type: "object",
              required: ["remaining", "isUnlimited"],
              properties: {
                remaining: { type: "integer" },
                isUnlimited: { type: "boolean" },
              },
            },
          },
        },
        UploadRequest: {
          type: "object",
          required: ["contentType", "size"],
          properties: {
            contentType: {
              type: "string",
              enum: [
                "image/jpeg",
                "image/png",
                "image/webp",
                "audio/mpeg",
                "audio/wav",
                "audio/x-wav",
                "audio/mp4",
                "audio/x-m4a",
                "video/mp4",
                "video/quicktime",
              ],
            },
            size: { type: "integer", minimum: 1 },
            name: { type: "string" },
          },
        },
        Upload: {
          type: "object",
          required: ["id", "uploadUrl", "method", "headers", "receipt", "expiresAt"],
          properties: {
            id: { type: "string", format: "uuid" },
            uploadUrl: { type: "string", format: "uri" },
            method: { type: "string", const: "PUT" },
            headers: { type: "object", additionalProperties: { type: "string" } },
            receipt: { type: "string" },
            expiresAt: { type: "string", format: "date-time" },
          },
        },
        Removal: {
          type: "object",
          required: ["id", "status", "fundingState", "usedTrial", "credits", "createdAt"],
          properties: {
            id: { type: "string", format: "uuid" },
            status: { type: "string", enum: ["queued", "running", "succeeded", "failed", "expired"] },
            fundingState: { type: "string", enum: ["reserved", "charged", "refunded"] },
            usedTrial: { type: "boolean" },
            credits: { type: "integer" },
            filename: { type: ["string", "null"] },
            createdAt: { type: "string", format: "date-time" },
            resultUrl: { type: ["string", "null"] },
            resultExpiresAt: { type: ["string", "null"], format: "date-time" },
            error: {
              type: ["object", "null"],
              properties: { code: { type: "string" }, message: { type: "string" } },
            },
          },
        },
      },
    },
    paths: {
      "/api/v1/account": {
        get: {
          summary: "Get the account",
          description: "Returns account email, active plan, and remaining credits.",
          responses: {
            "200": { description: "OK" },
            "401": { description: "Unauthorized" },
          },
        },
      },
      "/api/v1/uploads": {
        post: {
          summary: "Create an upload",
          description:
            "Reserves an upload slot (valid 15 minutes) and returns a PUT uploadUrl and receipt. Rate-limited to 60 uploads per 10 minutes per account.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UploadRequest" },
              },
            },
          },
          responses: {
            "200": { description: "Upload reserved" },
            "400": { description: "Unsupported format or invalid size" },
            "401": { description: "Unauthorized" },
            "402": { description: "Insufficient credits" },
            "413": { description: "File too large" },
            "429": { description: "Upload rate limit exceeded" },
          },
        },
      },
      "/api/v1/removals": {
        post: {
          summary: "Start a removal",
          description:
            "Charges credits and runs the removal for an uploaded file. Pass the upload id in the Idempotency-Key header.",
          parameters: [
            {
              name: "Idempotency-Key",
              in: "header",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["upload"],
                  properties: { upload: { type: "string" } },
                },
              },
            },
          },
          responses: {
            "200": { description: "Existing removal returned (idempotent retry)" },
            "202": { description: "Removal started" },
            "400": { description: "Invalid request or receipt" },
            "401": { description: "Unauthorized" },
            "402": { description: "Insufficient credits" },
            "409": { description: "File not uploaded yet" },
            "410": { description: "Upload expired" },
          },
        },
        get: {
          summary: "List removals",
          description: "Returns the account's removals newest first, 30 per page.",
          parameters: [{ name: "cursor", in: "query", schema: { type: "string" } }],
          responses: { "200": { description: "OK" }, "401": { description: "Unauthorized" } },
        },
      },
      "/api/v1/removals/{id}": {
        get: {
          summary: "Get a removal",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "OK" },
            "401": { description: "Unauthorized" },
            "404": { description: "Not found" },
          },
        },
      },
      "/api/v1/removals/{id}/result": {
        get: {
          summary: "Download the result",
          description: "Downloads the cleaned binary file (available for 7 days; PNG preserved for PNG inputs).",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "Binary result" },
            "401": { description: "Unauthorized" },
            "404": { description: "Not found" },
            "409": { description: "Result not ready" },
            "410": { description: "Result expired (>7 days)" },
          },
        },
      },
    },
  };
}

/** Public OpenAPI 3.1 document */
v1Routes.get("/openapi.json", (c) => {
  const baseUrl = c.env.APP_URL || BRAND.url;
  return c.json(buildOpenApiSpec(baseUrl), 200, {
    "Cache-Control": "public, max-age=300",
    "Access-Control-Allow-Origin": "*",
  });
});

/**
 * PUT /api/v1/uploads/:id/content?token=...
 * Worker-hosted PUT endpoint that writes bytes through our storage interface (D1 files_store now, R2 later).
 */
v1Routes.put("/uploads/:id/content", async (c) => {
  const uploadId = c.req.param("id");
  const token = c.req.query("token") || "";
  const expected = await hmacHex("SHA-256", getSigningSecret(c.env), `v1upload:${uploadId}`);
  if (!token || !timingSafeEqualStr(expected, token)) {
    return c.json(fail("Invalid or expired upload token.", "UPLOAD_INVALID"), 403);
  }

  const db = getDb(c.env.DB);
  const upload = await db.select().from(v1Uploads).where(eq(v1Uploads.id, uploadId)).get();
  if (!upload) {
    return c.json(fail("Upload slot not found.", "UPLOAD_INVALID"), 404);
  }
  if (upload.expiresAt.getTime() <= Date.now()) {
    return c.json(fail("Upload slot expired after 15 minutes.", "UPLOAD_EXPIRED"), 410);
  }

  const buf = new Uint8Array(await c.req.arrayBuffer());
  if (buf.byteLength === 0) {
    return c.json(fail("Uploaded body is empty.", "FILE_EMPTY"), 400);
  }
  if (buf.byteLength > upload.size + 65536) {
    return c.json(fail("Uploaded file exceeds declared size.", "UPLOAD_MISMATCH"), 409);
  }

  const retentionExpires = new Date(Date.now() + LIMITS.v1ResultRetentionDays * 24 * 60 * 60 * 1000);
  await putPrivateFile(c.env, {
    key: upload.storageKey,
    bytes: buf,
    contentType: upload.contentType,
    expiresAt: retentionExpires,
  });

  await db
    .update(v1Uploads)
    .set({ uploaded: true, size: buf.byteLength })
    .where(eq(v1Uploads.id, uploadId));

  return c.json(ok({ id: uploadId, receivedBytes: buf.byteLength }));
});

/** Bearer API key auth middleware for all remaining /api/v1/* endpoints */
v1Routes.use("*", async (c, next) => {
  const db = getDb(c.env.DB);
  const apiUser = await authenticateBearerApiKey(db, c.req.header("authorization"));
  if (!apiUser) {
    return c.json(
      fail(
        `Unauthorized. Send a BeverlyFlow API key from ${BRAND.url}/dashboard#api-keys as 'Authorization: Bearer bf_<key>'.`,
        "UNAUTHORIZED"
      ),
      401
    );
  }
  c.set("apiUser", apiUser);
  return next();
});

export function serializeRemoval(row: typeof v1Removals.$inferSelect, baseUrl: string) {
  const expired = row.expiresAt.getTime() <= Date.now();
  return {
    id: row.id,
    status: expired && row.status === "succeeded" ? "expired" : row.status,
    fundingState: row.fundingState,
    usedTrial: false,
    credits: row.credits,
    filename: row.filename,
    createdAt: row.createdAt.toISOString(),
    resultUrl:
      row.status === "succeeded" && !expired
        ? `${baseUrl.replace(/\/$/, "")}/api/v1/removals/${row.id}/result`
        : null,
    resultExpiresAt: row.expiresAt.toISOString(),
    error: row.errorCode ? { code: row.errorCode, message: row.errorMessage || "Failed" } : null,
  };
}

/** GET /api/v1/account */
v1Routes.get("/account", async (c) => {
  const apiUser = c.get("apiUser");
  const db = getDb(c.env.DB);
  const [balance, planRow] = await Promise.all([
    getCreditBalance(db, apiUser.userId),
    db.select().from(userPlans).where(eq(userPlans.userId, apiUser.userId)).get(),
  ]);
  const plan = planRow ? getPlanById(planRow.planId)?.name ?? planRow.planId : null;
  return c.json(
    ok({
      email: apiUser.email,
      plan,
      credits: { remaining: balance, isUnlimited: false },
    })
  );
});

/** Shared upload creation helper (also reused by MCP) */
export async function createV1UploadSlot(
  env: WorkerEnv,
  userId: string,
  params: { contentType: string; size: number; name?: string }
) {
  const db = getDb(env.DB);
  const ct = normalizeContentType(params.contentType || "");
  const info = mediaCategoryAndLimits(ct);
  if (!info) {
    return { status: 400 as const, body: fail(`Unsupported media type: ${params.contentType}`, "UNSUPPORTED_FORMAT") };
  }
  if (!Number.isInteger(params.size) || params.size <= 0) {
    return {
      status: 400 as const,
      body: fail("File size must be a positive integer byte count.", params.size === 0 ? "FILE_EMPTY" : "INVALID_REQUEST"),
    };
  }
  if (params.size > info.maxBytes) {
    return {
      status: 413 as const,
      body: fail(`File exceeds max size of ${Math.round(info.maxBytes / 1024 / 1024)} MB.`, "FILE_TOO_LARGE"),
    };
  }

  // Rate limit: 60 uploads / 10 min / account
  const windowStart = new Date(Date.now() - 10 * 60 * 1000);
  const recentUploads = await db
    .select({ id: v1Uploads.id })
    .from(v1Uploads)
    .where(and(eq(v1Uploads.userId, userId), gte(v1Uploads.createdAt, windowStart)));

  if (recentUploads.length >= LIMITS.v1UploadsPer10Min) {
    return {
      status: 429 as const,
      retryAfter: 60,
      body: fail("Upload rate limit reached (60 per 10 minutes).", "UPLOAD_RATE_LIMITED"),
    };
  }

  const balance = await getCreditBalance(db, userId);
  if (balance < info.estimatedCredits) {
    return {
      status: 402 as const,
      body: fail(
        `Insufficient credits. Need at least ${info.estimatedCredits} credits, balance is ${balance}.`,
        "INSUFFICIENT_CREDITS"
      ),
    };
  }

  const id = crypto.randomUUID();
  const ext = ct === "image/png" ? "png" : ct === "image/webp" ? "webp" : ct.startsWith("image/") ? "jpg" : "bin";
  const storageKey = `v1/inputs/${userId}/${id}.${ext}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);

  await db.insert(v1Uploads).values({
    id,
    userId,
    contentType: ct,
    size: params.size,
    name: params.name ?? null,
    storageKey,
    uploaded: false,
    checkCount: 0,
    createdAt: now,
    expiresAt,
  });

  const secret = getSigningSecret(env);
  const putToken = await hmacHex("SHA-256", secret, `v1upload:${id}`);
  const receiptSig = await hmacHex("SHA-256", secret, `v1receipt:${id}:${userId}`);
  const receipt = `${id}.${receiptSig}`;
  const baseUrl = (env.APP_URL || BRAND.url).replace(/\/$/, "");
  const uploadUrl = `${baseUrl}/api/v1/uploads/${id}/content?token=${putToken}`;

  return {
    status: 200 as const,
    body: ok({
      id,
      uploadUrl,
      method: "PUT" as const,
      headers: { "Content-Type": ct },
      receipt,
      expiresAt: expiresAt.toISOString(),
    }),
  };
}

/** POST /api/v1/uploads */
v1Routes.post("/uploads", async (c) => {
  const apiUser = c.get("apiUser");
  const raw = (await c.req.json().catch(() => null)) as {
    contentType?: string;
    size?: number;
    name?: string;
  } | null;

  if (!raw || typeof raw.contentType !== "string" || typeof raw.size !== "number") {
    return c.json(fail("Body must include contentType and size.", "INVALID_REQUEST"), 400);
  }

  const res = await createV1UploadSlot(c.env, apiUser.userId, {
    contentType: raw.contentType,
    size: raw.size,
    name: raw.name,
  });
  if ("retryAfter" in res && res.retryAfter) {
    c.header("Retry-After", String(res.retryAfter));
  }
  return c.json(res.body, res.status);
});

/** Shared removal execution helper (reused by MCP) */
export async function executeV1Removal(
  env: WorkerEnv,
  userId: string,
  params: { idempotencyKey: string; receipt: string; channel: "api" | "mcp" }
) {
  const db = getDb(env.DB);
  const baseUrl = env.APP_URL || BRAND.url;

  if (!params.idempotencyKey || !params.receipt) {
    return { status: 400 as const, body: fail("Idempotency-Key and upload receipt are required.", "INVALID_REQUEST") };
  }

  // Idempotent retry check
  const existing = await db
    .select()
    .from(v1Removals)
    .where(and(eq(v1Removals.id, params.idempotencyKey), eq(v1Removals.userId, userId)))
    .get();
  if (existing) {
    return { status: 200 as const, body: ok(serializeRemoval(existing, baseUrl)) };
  }

  const [uploadId, receiptSig] = params.receipt.split(".");
  if (!uploadId || !receiptSig) {
    return { status: 400 as const, body: fail("Malformed upload receipt.", "UPLOAD_INVALID") };
  }
  if (uploadId !== params.idempotencyKey) {
    return { status: 403 as const, body: fail("Receipt does not match Idempotency-Key.", "UPLOAD_FORBIDDEN") };
  }

  const expectedSig = await hmacHex("SHA-256", getSigningSecret(env), `v1receipt:${uploadId}:${userId}`);
  if (!timingSafeEqualStr(expectedSig, receiptSig)) {
    return { status: 400 as const, body: fail("Invalid upload receipt signature.", "UPLOAD_INVALID") };
  }

  const upload = await db.select().from(v1Uploads).where(eq(v1Uploads.id, uploadId)).get();
  if (!upload || upload.userId !== userId) {
    return { status: 400 as const, body: fail("Upload not found.", "UPLOAD_INVALID") };
  }
  if (upload.expiresAt.getTime() <= Date.now()) {
    return { status: 410 as const, body: fail("Upload expired after 15 minutes.", "UPLOAD_EXPIRED") };
  }
  if (!upload.uploaded) {
    return { status: 409 as const, body: fail("File has not been PUT to uploadUrl yet.", "UPLOAD_MISSING") };
  }

  const mediaInfo = mediaCategoryAndLimits(upload.contentType);
  if (!mediaInfo) {
    return { status: 400 as const, body: fail("Unsupported media type.", "UNSUPPORTED_FORMAT") };
  }

  const cost = mediaInfo.estimatedCredits;
  const charge = await chargeCredits(db, {
    userId,
    cost,
    reason: `v1_removal_${params.channel}`,
    ref: `v1removal:${uploadId}`,
  });
  if (!charge.ok) {
    return {
      status: 402 as const,
      body: fail(
        `Insufficient credits. Need ${cost} credits, balance is ${charge.balance}.`,
        "INSUFFICIENT_CREDITS"
      ),
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + LIMITS.v1ResultRetentionDays * 24 * 60 * 60 * 1000);

  await db.insert(v1Removals).values({
    id: uploadId,
    userId,
    uploadId,
    status: "running",
    fundingState: "reserved",
    credits: cost,
    channel: params.channel,
    filename: upload.name,
    inputKey: upload.storageKey,
    outputKey: null,
    outputMime: null,
    errorCode: null,
    errorMessage: null,
    createdAt: now,
    expiresAt,
  });

  try {
    const fileObj = await getPrivateFile(env, upload.storageKey);
    if (!fileObj) throw new Error("Uploaded file bytes missing in storage.");

    const inputBytes =
      fileObj.body instanceof Uint8Array
        ? fileObj.body
        : new Uint8Array(await new Response(fileObj.body).arrayBuffer());

    let outputBytes = inputBytes;
    let outputMime: string = upload.contentType;

    if (mediaInfo.kind === "image") {
      const aiRes = await runDeepCleanRegeneration(env, {
        modelImageBytes: inputBytes,
        modelImageMime: upload.contentType,
        fallbackImageBytes: inputBytes,
        origWidth: 1024,
        origHeight: 1024,
        strength: "low",
        removeLogo: false,
      });
      outputBytes = aiRes.bytes;
      outputMime = upload.contentType === "image/png" ? "image/png" : aiRes.mimeType;
    }

    const outExt = outputMime === "image/png" ? "png" : outputMime === "image/jpeg" ? "jpg" : "bin";
    const outputKey = `v1/outputs/${userId}/${uploadId}.${outExt}`;
    await putPrivateFile(env, {
      key: outputKey,
      bytes: outputBytes,
      contentType: outputMime,
      expiresAt,
    });

    await db
      .update(v1Removals)
      .set({
        status: "succeeded",
        fundingState: "charged",
        outputKey,
        outputMime,
      })
      .where(eq(v1Removals.id, uploadId));

    const finalRow = await db.select().from(v1Removals).where(eq(v1Removals.id, uploadId)).get();
    return { status: 202 as const, body: ok(serializeRemoval(finalRow!, baseUrl)) };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Removal failed";
    await refundCredits(db, { userId, cost, jobId: `v1:${uploadId}` });
    await db
      .update(v1Removals)
      .set({
        status: "failed",
        fundingState: "refunded",
        errorCode: "PROCESSING_FAILED",
        errorMessage: message,
      })
      .where(eq(v1Removals.id, uploadId));

    const failedRow = await db.select().from(v1Removals).where(eq(v1Removals.id, uploadId)).get();
    return { status: 202 as const, body: ok(serializeRemoval(failedRow!, baseUrl)) };
  }
}

/** POST /api/v1/removals */
v1Routes.post("/removals", async (c) => {
  const apiUser = c.get("apiUser");
  const idempotencyKey = c.req.header("idempotency-key") || "";
  const raw = (await c.req.json().catch(() => null)) as { upload?: string } | null;

  const res = await executeV1Removal(c.env, apiUser.userId, {
    idempotencyKey,
    receipt: raw?.upload || "",
    channel: "api",
  });
  return c.json(res.body, res.status);
});

/** GET /api/v1/removals?cursor= */
v1Routes.get("/removals", async (c) => {
  const apiUser = c.get("apiUser");
  const cursor = c.req.query("cursor");
  const db = getDb(c.env.DB);
  const baseUrl = c.env.APP_URL || BRAND.url;

  const pageSize = 30;
  const rows = cursor
    ? await db
        .select()
        .from(v1Removals)
        .where(and(eq(v1Removals.userId, apiUser.userId), lt(v1Removals.createdAt, new Date(cursor))))
        .orderBy(desc(v1Removals.createdAt))
        .limit(pageSize + 1)
    : await db
        .select()
        .from(v1Removals)
        .where(eq(v1Removals.userId, apiUser.userId))
        .orderBy(desc(v1Removals.createdAt))
        .limit(pageSize + 1);

  const hasMore = rows.length > pageSize;
  const slice = hasMore ? rows.slice(0, pageSize) : rows;
  const nextCursor = hasMore ? slice[slice.length - 1].createdAt.toISOString() : undefined;

  return c.json(
    ok({
      operations: slice.map((r) => serializeRemoval(r, baseUrl)),
      ...(nextCursor ? { nextCursor } : {}),
    })
  );
});

/** GET /api/v1/removals/:id */
v1Routes.get("/removals/:id", async (c) => {
  const apiUser = c.get("apiUser");
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const row = await db
    .select()
    .from(v1Removals)
    .where(and(eq(v1Removals.id, id), eq(v1Removals.userId, apiUser.userId)))
    .get();

  if (!row) return c.json(fail("Removal not found.", "NOT_FOUND"), 404);
  return c.json(ok(serializeRemoval(row, c.env.APP_URL || BRAND.url)));
});

/** GET /api/v1/removals/:id/result */
v1Routes.get("/removals/:id/result", async (c) => {
  const apiUser = c.get("apiUser");
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const row = await db
    .select()
    .from(v1Removals)
    .where(and(eq(v1Removals.id, id), eq(v1Removals.userId, apiUser.userId)))
    .get();

  if (!row) return c.json(fail("Removal not found.", "NOT_FOUND"), 404);
  if (row.status === "queued" || row.status === "running") {
    return c.json(fail("Removal is still processing.", "RESULT_NOT_READY"), 409);
  }
  if (row.expiresAt.getTime() <= Date.now() || !row.outputKey) {
    return c.json(fail("Result has expired (older than 7 days).", "RESULT_EXPIRED"), 410);
  }

  const obj = await getPrivateFile(c.env, row.outputKey);
  if (!obj) return c.json(fail("Result file no longer available.", "RESULT_EXPIRED"), 410);

  const ext = row.outputMime === "image/png" ? "png" : "jpg";
  const baseName = (row.filename || `beverlyflow-${row.id.slice(0, 8)}`).replace(/\.[^.]+$/, "");
  const headers = new Headers();
  headers.set("Content-Type", row.outputMime || obj.contentType);
  headers.set("Content-Disposition", `attachment; filename="${baseName}-clean.${ext}"`);
  return new Response(obj.body, { status: 200, headers });
});

/** GET /api/v1/me — account, plan, credits & scopes */
v1Routes.get("/me", async (c) => {
  const apiUser = c.get("apiUser");
  const db = getDb(c.env.DB);
  const [balance, planRow] = await Promise.all([
    getCreditBalance(db, apiUser.userId),
    db.select().from(userPlans).where(eq(userPlans.userId, apiUser.userId)).get(),
  ]);
  const plan = planRow ? getPlanById(planRow.planId)?.name ?? planRow.planId : "Free";
  return c.json(
    ok({
      userId: apiUser.userId,
      email: apiUser.email,
      plan,
      credits: balance,
      scopes: apiUser.scopes ?? ["*"],
    })
  );
});

/** GET /api/v1/credits — current credit balance */
v1Routes.get("/credits", async (c) => {
  const apiUser = c.get("apiUser");
  const db = getDb(c.env.DB);
  const credits = await getCreditBalance(db, apiUser.userId);
  return c.json(ok({ credits }));
});

/** GET /api/v1/jobs/:id — alias for removal job lookup */
v1Routes.get("/jobs/:id", async (c) => {
  const apiUser = c.get("apiUser");
  const id = c.req.param("id");
  const db = getDb(c.env.DB);
  const row = await db
    .select()
    .from(v1Removals)
    .where(and(eq(v1Removals.id, id), eq(v1Removals.userId, apiUser.userId)))
    .get();
  if (!row) return c.json(fail("Job not found", "NOT_FOUND"), 404);
  const baseUrl = (c.env.APP_URL || new URL(c.req.url).origin).replace(/\/$/, "");
  return c.json(ok({ job: serializeRemoval(row, baseUrl) }));
});

/** POST /api/v1/:tool — per-tool async job endpoint with Idempotency-Key support */
v1Routes.post("/:tool", async (c) => {
  const toolSlug = c.req.param("tool");
  const validTools = [
    "metadata-remover",
    "metadata-inspector",
    "gemini-logo-remover",
    "synthid-remover",
    "ai-detection-cleaner",
    "ai-image-scan",
    "image-resizer-converter",
    "quality-report",
    "batch",
    "video-watermark-remover",
  ];
  if (!validTools.includes(toolSlug)) {
    return c.json(fail(`Unknown tool '${toolSlug}'.`, "NOT_FOUND"), 404);
  }
  if (toolSlug === "video-watermark-remover") {
    return c.json(
      fail("Video watermark remover is coming soon and not yet enabled.", "COMING_SOON"),
      501
    );
  }

  const apiUser = c.get("apiUser");
  const scopes = apiUser.scopes ?? ["*"];
  if (!scopes.includes("*") && !scopes.includes(toolSlug)) {
    return c.json(fail(`API key lacks scope '${toolSlug}'.`, "FORBIDDEN_SCOPE"), 403);
  }

  const raw = (await c.req.json().catch(() => null)) as {
    receipt?: string;
    uploadId?: string;
    strength?: "low" | "medium" | "high" | "x_high";
  } | null;
  const receipt = raw?.receipt || raw?.uploadId;
  if (!receipt) {
    return c.json(fail("receipt (or uploadId) is required. Call POST /api/v1/uploads first.", "INVALID_REQUEST"), 400);
  }

  const db = getDb(c.env.DB);
  const idemKey = c.req.header("Idempotency-Key")?.trim() || crypto.randomUUID();
  const existing = await db
    .select()
    .from(v1Removals)
    .where(and(eq(v1Removals.userId, apiUser.userId), eq(v1Removals.idempotencyKey, idemKey)))
    .get();
  if (existing) {
    return c.json(ok({ ...serializeRemoval(existing, c.env.APP_URL || BRAND.url), tool: existing.tool, idempotentReplay: true }), 200);
  }

  const res = await executeV1Removal(c.env, apiUser.userId, {
    idempotencyKey: idemKey,
    receipt,
    channel: "api",
  });

  if (res.status >= 200 && res.status < 300 && res.body && "data" in res.body && res.body.data?.id) {
    await db
      .update(v1Removals)
      .set({ tool: toolSlug, idempotencyKey: idemKey })
      .where(eq(v1Removals.id, res.body.data.id))
      .catch(() => {});
  }

  return c.json(res.body, res.status);
});
