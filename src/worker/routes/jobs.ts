import { and, desc, eq, gte } from "drizzle-orm";
import { encode as encodePng } from "fast-png";
import { Hono } from "hono";
import jpeg from "jpeg-js";
import {
  CREDIT_COSTS,
  DEEP_CLEAN_STRENGTHS,
  LIMITS,
  type DeepCleanStrengthKey,
} from "../../shared/config";
import type { JobParams, JobRecord, JobStatus, JobType } from "../../shared/types";
import { getDb } from "../db";
import { jobs } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { runDeepCleanRegeneration, runVisibleLogoRemoval } from "../lib/ai-image";
import {
  appendLedgerEntry,
  chargeCredits,
  ensureDailyFreeRefill,
  getCreditBalance,
  isPaidUser,
  refundCredits,
} from "../lib/credits";
import { consumeDailyQuota, getClientIp } from "../lib/rate-limit";
import { validateSafePublicImageUrl } from "../lib/safe-url";
import { createSignedFileUrl } from "../lib/signing";
import { deletePrivateFiles, putPrivateFile } from "../lib/storage";
import { verifyTurnstileToken } from "../lib/turnstile";

export const jobsRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * POST /api/jobs/fetch-url
 * SSRF-hardened proxy that fetches a public HTTPS JPEG/PNG/WebP image (max 15 MB)
 * so users can paste an image URL straight into the editor without CORS errors.
 */
jobsRoutes.post("/fetch-url", async (c) => {
  const db = getDb(c.env.DB);
  const ip = getClientIp(c.req.raw);
  const quota = await consumeDailyQuota(db, `ip:fetch_url:${ip}`, 40);
  if (!quota.allowed) {
    return c.json({ error: "Daily URL import limit reached. Upload the file directly instead." }, 429);
  }

  const body = await c.req.json().catch(() => null);
  const rawUrl = typeof body?.url === "string" ? body.url : "";
  const validated = validateSafePublicImageUrl(rawUrl);
  if (!validated.ok) {
    return c.json({ error: validated.error }, 400);
  }

  const MAX_URL_BYTES = 15 * 1024 * 1024;
  try {
    const res = await fetch(validated.url.toString(), {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "BeverlyFlow-ImageFetch/1.0 (+https://beverlyflow.xyz)",
        Accept: "image/png,image/jpeg,image/webp,*/*;q=0.5",
      },
    });
    if (!res.ok) {
      return c.json({ error: `Remote server returned HTTP ${res.status}.` }, 400);
    }
    // Re-validate final URL after any redirects to prevent redirect-based SSRF
    if (res.url) {
      const finalCheck = validateSafePublicImageUrl(res.url);
      if (!finalCheck.ok) {
        return c.json({ error: "Redirect target blocked by security policy." }, 400);
      }
    }
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!LIMITS.allowedImageTypes.includes(ct)) {
      return c.json({ error: "URL must point directly to a PNG, JPEG, or WebP image." }, 400);
    }
    const clHeader = Number(res.headers.get("content-length") || "0");
    if (clHeader > MAX_URL_BYTES) {
      return c.json({ error: "Remote image exceeds the 15 MB URL import limit." }, 413);
    }
    const buf = await res.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > MAX_URL_BYTES) {
      return c.json({ error: "Remote image is empty or exceeds 15 MB." }, 413);
    }
    const pathName = validated.url.pathname.split("/").pop() || "imported-image";
    const ext = ct === "image/png" ? "png" : ct === "image/webp" ? "webp" : "jpg";
    const safeName = pathName.includes(".") ? pathName.slice(0, 80) : `${pathName.slice(0, 60)}.${ext}`;
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": ct,
        "X-Filename": encodeURIComponent(safeName),
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return c.json({ error: "Could not fetch image from that URL." }, 502);
  }
});

function safeParseParams(raw: string | null): JobParams {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as JobParams;
  } catch {
    return {};
  }
}

function getSigningSecret(env: WorkerEnv): string {
  return env.FILE_SIGNING_SECRET || env.BETTER_AUTH_SECRET || "dev-signing-secret";
}

function sanitizeFilename(name: string, ext: string): string {
  const base = name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 60) || "beverlyflow";
  return `${base}-clean.${ext}`;
}

async function serializeJob(
  row: typeof jobs.$inferSelect,
  env: WorkerEnv
): Promise<JobRecord> {
  const params = safeParseParams(row.params);
  const now = Date.now();
  const expired = row.expiresAt.getTime() <= now || row.status === "deleted";
  const secret = getSigningSecret(env);
  const baseName = params.originalFileName || `beverlyflow-${row.id.slice(0, 8)}`;

  const [signedInputUrl, signedOutputUrl, signedPngUrl, signedJpgUrl] = await Promise.all([
    !expired && row.inputKey ? createSignedFileUrl(row.inputKey, secret) : Promise.resolve(null),
    !expired && row.outputKey
      ? createSignedFileUrl(
          row.outputKey,
          secret,
          LIMITS.signedUrlTtlSeconds,
          sanitizeFilename(baseName, row.outputKey.endsWith(".jpg") ? "jpg" : "png")
        )
      : Promise.resolve(null),
    !expired && params.outputKeyPng
      ? createSignedFileUrl(
          params.outputKeyPng,
          secret,
          LIMITS.signedUrlTtlSeconds,
          sanitizeFilename(baseName, "png")
        )
      : Promise.resolve(null),
    !expired && params.outputKeyJpg
      ? createSignedFileUrl(
          params.outputKeyJpg,
          secret,
          LIMITS.signedUrlTtlSeconds,
          sanitizeFilename(baseName, "jpg")
        )
      : Promise.resolve(null),
  ]);

  return {
    id: row.id,
    userId: row.userId,
    type: row.type as JobType,
    status: row.status as JobStatus,
    inputKey: row.inputKey,
    outputKey: row.outputKey,
    params,
    cost: row.cost,
    error: row.error,
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    signedInputUrl,
    signedOutputUrl,
    signedPngUrl,
    signedJpgUrl,
    filesExpired: expired || (!row.outputKey && !params.outputKeyPng && !params.outputKeyJpg),
  };
}

/**
 * GET /api/jobs
 * Returns the authenticated user's jobs from the last 30 days with fresh signed download URLs.
 */
jobsRoutes.get("/", async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Sign in to view your job history." }, 401);
  }

  const db = getDb(c.env.DB);
  const since = new Date(Date.now() - LIMITS.jobHistoryDays * 24 * 60 * 60 * 1000);

  const rows = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.userId, user.id), gte(jobs.createdAt, since)))
    .orderBy(desc(jobs.createdAt))
    .limit(100);

  const serialized = await Promise.all(rows.map((row) => serializeJob(row, c.env)));
  return c.json({ jobs: serialized });
});

/**
 * GET /api/jobs/:id
 * Fetch a single job owned by the current user (or admin).
 */
jobsRoutes.get("/:id", async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const db = getDb(c.env.DB);
  const id = c.req.param("id");
  const row = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (!row) {
    return c.json({ error: "Job not found" }, 404);
  }

  const isAdmin =
    Boolean(c.env.ADMIN_EMAIL) &&
    user.email.toLowerCase() === c.env.ADMIN_EMAIL.trim().toLowerCase();

  if (row.userId !== user.id && !isAdmin) {
    return c.json({ error: "Forbidden" }, 403);
  }

  return c.json({ job: await serializeJob(row, c.env) });
});

/**
 * POST /api/jobs
 * Creates and processes an image job (`logo_remove` or `deep_clean`) via R2 + Workers AI.
 * Requires login, verifies Turnstile, enforces daily limits, deducts credits, and refunds on failure.
 */
jobsRoutes.post("/", async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Please sign in to run AI image cleaning." }, 401);
  }

  const db = getDb(c.env.DB);
  const ip = getClientIp(c.req.raw);

  const formData = await c.req.formData().catch(() => null);
  if (!formData) {
    return c.json({ error: "Expected multipart/form-data payload." }, 400);
  }

  const turnstileToken =
    (formData.get("turnstileToken") as string | null) ?? c.req.header("x-turnstile-token");
  const turnstile = await verifyTurnstileToken(c.env, turnstileToken, ip);
  if (!turnstile.ok) {
    return c.json({ error: turnstile.error || "Bot verification failed." }, 400);
  }

  const jobTypeRaw = String(formData.get("type") || "").trim();
  if (jobTypeRaw !== "logo_remove" && jobTypeRaw !== "deep_clean") {
    return c.json(
      { error: "Invalid job type. Expected 'logo_remove' or 'deep_clean'." },
      400
    );
  }
  const jobType: "logo_remove" | "deep_clean" = jobTypeRaw;

  const isBatch = String(formData.get("isBatch") || "false") === "true";
  const adminEmail = (c.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const isAdmin = Boolean(adminEmail && user.email.toLowerCase() === adminEmail);
  const paid = isAdmin || (await isPaidUser(db, user.id));

  if (isBatch && !paid) {
    return c.json(
      {
        error:
          "Batch processing (up to 20 images) is unlocked with any credit pack or monthly plan.",
      },
      403
    );
  }

  const imageFile = formData.get("image");
  if (!(imageFile instanceof File) || imageFile.size === 0) {
    return c.json({ error: "Missing 'image' file." }, 400);
  }
  if (imageFile.size > LIMITS.maxImageBytes) {
    return c.json(
      { error: `Image exceeds ${Math.round(LIMITS.maxImageBytes / 1024 / 1024)} MB limit.` },
      400
    );
  }
  if (!LIMITS.allowedImageTypes.includes(imageFile.type)) {
    return c.json({ error: "Unsupported image format. Use PNG, JPEG, or WebP." }, 400);
  }

  // Optional <=512x512 resized image prepared by the client for FLUX.2 / SD efficiency
  const modelImageFile = formData.get("modelImage");
  const maskFile = formData.get("mask");

  const origWidth = Math.max(64, Math.min(12000, Number(formData.get("width")) || 1024));
  const origHeight = Math.max(64, Math.min(12000, Number(formData.get("height")) || 1024));
  const maskPercent = Math.max(
    LIMITS.minMaskPercent,
    Math.min(LIMITS.maxMaskPercent, Number(formData.get("maskPercent")) || LIMITS.defaultMaskPercent)
  );
  const customMaskPainted = String(formData.get("customMaskPainted") || "false") === "true";
  const removeLogo = String(formData.get("removeLogo") ?? "true") === "true";

  const strengthRaw = String(formData.get("strength") || "low") as DeepCleanStrengthKey;
  const strength: DeepCleanStrengthKey =
    strengthRaw in DEEP_CLEAN_STRENGTHS ? strengthRaw : "low";

  // Ensure user's daily free credit refill is applied before checking balance
  await ensureDailyFreeRefill(db, user.id);

  // Per-user daily rate limit check
  const dailyLimit =
    jobType === "logo_remove"
      ? paid
        ? LIMITS.logoRemovePerDayPaid
        : LIMITS.logoRemovePerDayFree
      : LIMITS.deepCleanPerDayPerUser;

  const quota = await consumeDailyQuota(db, `user:${jobType}:${user.id}`, dailyLimit);
  if (!quota.allowed) {
    return c.json(
      {
        error: `Daily limit reached for ${
          jobType === "logo_remove" ? "Visible Logo Remove" : "Deep Clean"
        } (${dailyLimit}/day).`,
      },
      429
    );
  }

  const cost = jobType === "logo_remove" ? CREDIT_COSTS.logo_remove : CREDIT_COSTS.deep_clean;
  const allowLockedPreview = String(formData.get("allowLockedPreview") || "false") === "true";
  const jobId = crypto.randomUUID();
  const charge = await chargeCredits(db, {
    userId: user.id,
    cost,
    reason: jobType === "logo_remove" ? "job_logo_remove" : "job_deep_clean",
    ref: `job:${jobId}`,
  });

  const isLockedPreview = !charge.ok && allowLockedPreview;
  if (!charge.ok && !allowLockedPreview) {
    return c.json(
      {
        error: `Insufficient credits. This action costs ${cost} credit${cost === 1 ? "" : "s"}, and your balance is ${charge.balance}.`,
        requiredCredits: cost,
        balance: charge.balance,
      },
      402
    );
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + LIMITS.fileExpiryHours * 60 * 60 * 1000);
  const ext = imageFile.type === "image/jpeg" ? "jpg" : imageFile.type === "image/webp" ? "webp" : "png";
  const inputKey = `inputs/${user.id}/${jobId}.${ext}`;

  const fullImageBytes = new Uint8Array(await imageFile.arrayBuffer());
  const modelImageBytes =
    modelImageFile instanceof File && modelImageFile.size > 0
      ? new Uint8Array(await modelImageFile.arrayBuffer())
      : fullImageBytes;
  const modelImageMime =
    modelImageFile instanceof File && modelImageFile.size > 0 ? modelImageFile.type : imageFile.type;
  const maskBytes =
    maskFile instanceof File && maskFile.size > 0
      ? new Uint8Array(await maskFile.arrayBuffer())
      : undefined;

  const initialParams: JobParams = {
    originalFileName: imageFile.name || "image.png",
    originalMimeType: imageFile.type,
    originalWidth: origWidth,
    originalHeight: origHeight,
    strength: jobType === "deep_clean" ? strength : undefined,
    removeLogo: jobType === "logo_remove" ? true : removeLogo,
    maskPercent,
    customMaskPainted,
    locked: isLockedPreview,
  };

  // If 0-credit locked preview, record job as completed/locked without exposing unlocked download URL
  if (isLockedPreview) {
    await db.insert(jobs).values({
      id: jobId,
      userId: user.id,
      type: jobType,
      status: "completed",
      inputKey: null,
      outputKey: null,
      params: JSON.stringify(initialParams),
      cost: 0,
      error: null,
      createdAt: now,
      expiresAt,
    });
    const saved = await db.select().from(jobs).where(eq(jobs.id, jobId)).get();
    return c.json({
      job: saved ? { ...(await serializeJob(saved, c.env)), locked: true } : null,
      creditsRemaining: charge.balance,
      locked: true,
    });
  }

  // Persist initial job record & private input
  await putPrivateFile(c.env, {
    key: inputKey,
    bytes: fullImageBytes,
    contentType: imageFile.type,
    expiresAt,
    customMetadata: { userId: user.id, jobId, expiresAt: expiresAt.toISOString() },
  });

  await db.insert(jobs).values({
    id: jobId,
    userId: user.id,
    type: jobType,
    status: "processing",
    inputKey,
    outputKey: null,
    params: JSON.stringify(initialParams),
    cost,
    error: null,
    createdAt: now,
    expiresAt,
  });

  try {
    const aiResult =
      jobType === "logo_remove"
        ? await runVisibleLogoRemoval(c.env, {
            modelImageBytes,
            modelImageMime,
            maskBytes: maskBytes ?? new Uint8Array(),
            fallbackImageBytes: fullImageBytes,
            origWidth,
            origHeight,
            maskPercent,
          })
        : await runDeepCleanRegeneration(c.env, {
            modelImageBytes,
            modelImageMime,
            maskBytes,
            fallbackImageBytes: fullImageBytes,
            origWidth,
            origHeight,
            strength,
            removeLogo,
          });

    let finalBytes = aiResult.bytes;
    let finalMime = aiResult.mimeType;
    const wantsPng = imageFile.type === "image/png" || imageFile.type === "image/webp";

    if (wantsPng && finalMime === "image/jpeg") {
      try {
        const decoded = jpeg.decode(finalBytes, { useTArray: true, formatAsRGBA: true });
        finalBytes = encodePng({
          width: decoded.width,
          height: decoded.height,
          data: decoded.data,
          channels: 4,
          depth: 8,
        });
        finalMime = "image/png";
      } catch (transcodeErr) {
        console.warn("[Jobs] JPEG->PNG transcode fallback:", transcodeErr);
      }
    }

    const outExt = finalMime === "image/jpeg" ? "jpg" : "png";
    const outputKey = `outputs/${user.id}/${jobId}.${outExt}`;

    await putPrivateFile(c.env, {
      key: outputKey,
      bytes: finalBytes,
      contentType: finalMime,
      expiresAt,
      customMetadata: { userId: user.id, jobId, expiresAt: expiresAt.toISOString() },
    });

    const finalParams: JobParams = {
      ...initialParams,
      outputWidth: aiResult.outputWidth,
      outputHeight: aiResult.outputHeight,
      modelUsed: aiResult.modelUsed,
      aiMode: aiResult.mode,
      ...(outExt === "png" ? { outputKeyPng: outputKey } : { outputKeyJpg: outputKey }),
    };

    await db
      .update(jobs)
      .set({
        status: "completed",
        outputKey,
        params: JSON.stringify(finalParams),
      })
      .where(eq(jobs.id, jobId));

    const updated = await db.select().from(jobs).where(eq(jobs.id, jobId)).get();
    const balance = await getCreditBalance(db, user.id);

    return c.json({
      job: updated ? await serializeJob(updated, c.env) : null,
      creditsRemaining: balance,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "AI processing failed";
    await refundCredits(db, { userId: user.id, cost, jobId });
    await db
      .update(jobs)
      .set({
        status: "failed",
        error: errMsg,
      })
      .where(eq(jobs.id, jobId));

    const balance = await getCreditBalance(db, user.id);
    return c.json(
      {
        error: `Processing failed and ${cost} credit${cost === 1 ? "" : "s"} were refunded: ${errMsg}`,
        creditsRemaining: balance,
      },
      502
    );
  }
});

/**
 * POST /api/jobs/:id/variants
 * Stores full-resolution upscaled/composited PNG & JPG (95%) outputs in private storage
 * so Dashboard re-downloads preserve exact original resolution in both PNG and JPG.
 */
jobsRoutes.post("/:id/variants", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const id = c.req.param("id");
  const row = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (!row) return c.json({ error: "Job not found" }, 404);
  if (row.userId !== user.id) return c.json({ error: "Forbidden" }, 403);
  if (row.status !== "completed" || row.expiresAt.getTime() <= Date.now()) {
    return c.json({ error: "Job is no longer active for variant upload." }, 400);
  }

  const formData = await c.req.formData().catch(() => null);
  if (!formData) return c.json({ error: "Invalid form data" }, 400);

  const pngFile = formData.get("png");
  const jpgFile = formData.get("jpg");
  const params = safeParseParams(row.params);

  if (pngFile instanceof File && pngFile.size > 0 && pngFile.size <= LIMITS.maxImageBytes) {
    const keyPng = `outputs/${user.id}/${row.id}-full.png`;
    await putPrivateFile(c.env, {
      key: keyPng,
      bytes: new Uint8Array(await pngFile.arrayBuffer()),
      contentType: "image/png",
      expiresAt: row.expiresAt,
      customMetadata: { userId: user.id, jobId: row.id, expiresAt: row.expiresAt.toISOString() },
    });
    params.outputKeyPng = keyPng;
  }

  if (jpgFile instanceof File && jpgFile.size > 0 && jpgFile.size <= LIMITS.maxImageBytes) {
    const keyJpg = `outputs/${user.id}/${row.id}-full.jpg`;
    await putPrivateFile(c.env, {
      key: keyJpg,
      bytes: new Uint8Array(await jpgFile.arrayBuffer()),
      contentType: "image/jpeg",
      expiresAt: row.expiresAt,
      customMetadata: { userId: user.id, jobId: row.id, expiresAt: row.expiresAt.toISOString() },
    });
    params.outputKeyJpg = keyJpg;
  }

  await db
    .update(jobs)
    .set({ params: JSON.stringify(params) })
    .where(eq(jobs.id, row.id));

  const refreshed = await db.select().from(jobs).where(eq(jobs.id, row.id)).get();
  return c.json({ job: refreshed ? await serializeJob(refreshed, c.env) : null });
});

/**
 * DELETE /api/jobs/:id
 * Immediately purges all private files associated with the job (Dashboard "Delete Now" button).
 */
jobsRoutes.delete("/:id", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  const db = getDb(c.env.DB);
  const id = c.req.param("id");
  const row = await db.select().from(jobs).where(eq(jobs.id, id)).get();
  if (!row) return c.json({ error: "Job not found" }, 404);

  const isAdmin =
    Boolean(c.env.ADMIN_EMAIL) &&
    user.email.toLowerCase() === c.env.ADMIN_EMAIL.trim().toLowerCase();
  if (row.userId !== user.id && !isAdmin) {
    return c.json({ error: "Forbidden" }, 403);
  }

  const params = safeParseParams(row.params);
  const keys = Array.from(
    new Set(
      [row.inputKey, row.outputKey, params.outputKeyPng, params.outputKeyJpg].filter(
        (k): k is string => Boolean(k)
      )
    )
  );

  if (keys.length > 0) {
    await deletePrivateFiles(c.env, keys);
  }

  delete params.outputKeyPng;
  delete params.outputKeyJpg;

  await db
    .update(jobs)
    .set({
      status: "deleted",
      inputKey: null,
      outputKey: null,
      params: JSON.stringify(params),
    })
    .where(eq(jobs.id, row.id));

  return c.json({ deleted: true, objectsRemoved: keys.length });
});

/**
 * POST /api/jobs/video/reserve
 * Reserves credits for client-side FFmpeg WASM video cleaning (5 credits for 1080p/60s paid run,
 * or 0 credits for 720p/10s free preview when unpaid/insufficient credits).
 */
jobsRoutes.post("/video/reserve", async (c) => {
  const user = c.get("user");
  const raw = (await c.req.json().catch(() => ({}))) as {
    fileName?: string;
    durationSec?: number;
    fileSizeBytes?: number;
  };
  const fileName = String(raw.fileName || "video.mp4").slice(0, 180);
  const durationSec = Math.max(1, Math.min(60, Math.round(Number(raw.durationSec || 10))));

  if (!user) {
    return c.json({
      jobId: `vid_free_${crypto.randomUUID().slice(0, 10)}`,
      mode: "free_preview",
      maxHeight: 720,
      maxDurationSec: 10,
      cost: 0,
      locked: false,
    });
  }

  const db = getDb(c.env.DB);
  const cost = 5;
  const balance = await getCreditBalance(db, user.id);
  const paid = await isPaidUser(db, user.id);

  if (balance < cost) {
    return c.json({
      jobId: `vid_preview_${crypto.randomUUID().slice(0, 10)}`,
      mode: "free_preview",
      maxHeight: 720,
      maxDurationSec: 10,
      cost: 0,
      locked: !paid,
      creditsRemaining: balance,
    });
  }

  const jobId = `vid_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  await db.insert(jobs).values({
    id: jobId,
    userId: user.id,
    type: "deep_clean",
    status: "processing",
    inputKey: null,
    outputKey: null,
    params: JSON.stringify({
      originalFileName: fileName,
      originalMimeType: "video/mp4",
      durationSec,
      mode: "video_wasm_1080p",
    }),
    cost,
    error: null,
    createdAt: now,
    expiresAt,
  });

  await appendLedgerEntry(db, {
    userId: user.id,
    delta: -cost,
    reason: "video_clean_reserve",
    ref: `video:${jobId}:reserve`,
  });

  return c.json({
    jobId,
    mode: "paid_1080p",
    maxHeight: 1080,
    maxDurationSec: 60,
    cost,
    locked: false,
    creditsRemaining: balance - cost,
  });
});

/**
 * POST /api/jobs/video/confirm
 * Confirms client-side FFmpeg WASM video completion or refunds reserved credits on failure.
 */
jobsRoutes.post("/video/confirm", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ ok: true });

  const raw = (await c.req.json().catch(() => ({}))) as {
    jobId?: string;
    succeeded?: boolean;
    error?: string;
  };
  const jobId = String(raw.jobId || "").trim();
  if (!jobId || !jobId.startsWith("vid_")) return c.json({ ok: true });

  const db = getDb(c.env.DB);
  const row = await db.select().from(jobs).where(eq(jobs.id, jobId)).get();
  if (!row || row.userId !== user.id) return c.json({ ok: true });

  if (raw.succeeded) {
    await db.update(jobs).set({ status: "completed" }).where(eq(jobs.id, jobId));
    return c.json({ ok: true, status: "completed" });
  }

  await db
    .update(jobs)
    .set({ status: "failed", error: raw.error || "Client-side video encoding failed" })
    .where(eq(jobs.id, jobId));

  if (row.cost > 0) {
    await appendLedgerEntry(db, {
      userId: user.id,
      delta: row.cost,
      reason: "video_clean_refund",
      ref: `video:${jobId}:refund`,
    });
  }

  return c.json({ ok: true, status: "failed", refunded: row.cost });
});
