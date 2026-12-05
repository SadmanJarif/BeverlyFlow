import { Hono } from "hono";
import { LIMITS } from "../../shared/config";
import type { SparkleHeuristic } from "../../shared/types";
import { getDb } from "../db";
import type { AppVariables, WorkerEnv } from "../env";
import { scanImageBuffer } from "../lib/metadata";
import { consumeDailyQuota, getClientIp, getDailyCount } from "../lib/rate-limit";
import { verifyTurnstileToken } from "../lib/turnstile";

export const scanRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * POST /api/scan
 * Free no-login image metadata & AI signature scan.
 * Rate-limited per IP via D1 daily_usage.
 */
scanRoutes.post("/", async (c) => {
  const db = getDb(c.env.DB);
  const ip = getClientIp(c.req.raw);

  const formData = await c.req.formData().catch(() => null);
  if (!formData) {
    return c.json({ error: "Expected multipart/form-data with an 'image' file." }, 400);
  }

  const turnstileToken =
    (formData.get("turnstileToken") as string | null) ?? c.req.header("x-turnstile-token");
  const turnstile = await verifyTurnstileToken(c.env, turnstileToken, ip);
  if (!turnstile.ok) {
    return c.json({ error: turnstile.error || "Turnstile verification failed." }, 400);
  }

  const quota = await consumeDailyQuota(db, `ip:scan:${ip}`, LIMITS.scanPerDayPerIp);
  if (!quota.allowed) {
    return c.json(
      {
        error: `Daily free scan limit reached (${LIMITS.scanPerDayPerIp}/day per IP). Please try again tomorrow.`,
      },
      429
    );
  }

  const file = formData.get("image");
  if (!(file instanceof File)) {
    return c.json({ error: "Missing 'image' file in upload." }, 400);
  }

  if (file.size === 0 || file.size > LIMITS.maxImageBytes) {
    return c.json(
      {
        error: `Image must be between 1 byte and ${Math.round(LIMITS.maxImageBytes / 1024 / 1024)} MB.`,
      },
      400
    );
  }

  if (!LIMITS.allowedImageTypes.includes(file.type)) {
    return c.json({ error: "Only PNG, JPEG, and WebP images are supported." }, 400);
  }

  const widthRaw = formData.get("width");
  const heightRaw = formData.get("height");
  const sparkleRaw = formData.get("sparkleHeuristic");

  let sparkleHeuristic: SparkleHeuristic | undefined;
  if (typeof sparkleRaw === "string" && sparkleRaw.trim()) {
    try {
      const parsed = JSON.parse(sparkleRaw) as Partial<SparkleHeuristic>;
      if (typeof parsed.likelyDetected === "boolean") {
        sparkleHeuristic = {
          likelyDetected: parsed.likelyDetected,
          confidence: Math.max(0, Math.min(1, Number(parsed.confidence ?? 0))),
          regionPercent: Number(parsed.regionPercent ?? LIMITS.defaultMaskPercent),
          reason: String(parsed.reason ?? "Browser luminance analysis"),
        };
      }
    } catch {
      // Ignore malformed optional client heuristic
    }
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const report = scanImageBuffer(bytes, {
    fileName: file.name || "uploaded-image",
    mimeType: file.type,
    width: widthRaw ? Number(widthRaw) || undefined : undefined,
    height: heightRaw ? Number(heightRaw) || undefined : undefined,
    sparkleHeuristic,
  });

  const usedMetadataStrips = await getDailyCount(db, `ip:metadata:${ip}`);
  report.remainingFreeStripsToday = Math.max(
    0,
    LIMITS.metadataStripPerDayPerIp - usedMetadataStrips
  );

  return c.json({
    report,
    scansRemainingToday: quota.remaining,
  });
});

/**
 * POST /api/scan/metadata-quota
 * Enforces the 3/day per IP free metadata strip quota (no login required, 0 server image processing cost).
 */
scanRoutes.post("/metadata-quota", async (c) => {
  const db = getDb(c.env.DB);
  const ip = getClientIp(c.req.raw);
  const user = c.get("user");

  const body = (await c.req.json().catch(() => ({}))) as {
    turnstileToken?: string;
    fileName?: string;
    width?: number;
    height?: number;
  };

  const turnstile = await verifyTurnstileToken(
    c.env,
    body.turnstileToken ?? c.req.header("x-turnstile-token"),
    ip
  );
  if (!turnstile.ok) {
    return c.json({ error: turnstile.error || "Turnstile verification failed." }, 400);
  }

  // Signed-in users get unlimited browser-side metadata strips; anonymous visitors get 3/day per IP
  if (user) {
    return c.json({
      allowed: true,
      remaining: 999,
      limit: 999,
      signedIn: true,
    });
  }

  const quota = await consumeDailyQuota(
    db,
    `ip:metadata:${ip}`,
    LIMITS.metadataStripPerDayPerIp
  );

  if (!quota.allowed) {
    return c.json(
      {
        error: `You've used all ${LIMITS.metadataStripPerDayPerIp} free anonymous metadata strips for today. Sign in free for unlimited browser metadata stripping plus 5 free AI credits.`,
        remaining: 0,
        limit: LIMITS.metadataStripPerDayPerIp,
      },
      429
    );
  }

  return c.json({
    allowed: true,
    remaining: quota.remaining,
    limit: quota.limit,
    signedIn: false,
  });
});
