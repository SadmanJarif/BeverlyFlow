import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { calculateTextCredits, LIMITS } from "../../shared/config";
import type { RewriteTone, TextRewriteResponse } from "../../shared/types";
import { getDb } from "../db";
import { jobs } from "../db/schema";
import type { AppVariables, WorkerEnv } from "../env";
import { countWords, rewriteTextNatural } from "../lib/ai-text";
import {
  chargeCredits,
  ensureDailyFreeRefill,
  getCreditBalance,
  refundCredits,
} from "../lib/credits";
import { consumeDailyQuota } from "../lib/rate-limit";

export const textRoutes = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

const rewriteSchema = z.object({
  text: z.string().min(10, "Please enter at least 10 characters to rewrite."),
  tone: z.enum(["natural", "professional", "conversational", "concise"]).default("natural"),
});

/**
 * POST /api/text
 * Rewrites AI text sentence by sentence (max 2,000 words, 1 credit per 500 words).
 * Primary: OpenRouter NVIDIA Nemotron (free). Automatic fallback: Cloudflare Workers AI Llama.
 */
textRoutes.post("/", async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "Please sign in to use the AI Text Rewriter." }, 401);
  }

  const rawBody = await c.req.json().catch(() => null);
  const parsed = rewriteSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message || "Invalid text input." },
      400
    );
  }

  const { text, tone } = parsed.data;
  const wordCount = countWords(text);
  if (wordCount === 0) {
    return c.json({ error: "Please paste some text to rewrite." }, 400);
  }
  if (wordCount > LIMITS.maxTextWords) {
    return c.json(
      {
        error: `Text exceeds maximum of ${LIMITS.maxTextWords.toLocaleString()} words (you submitted ${wordCount.toLocaleString()}).`,
      },
      400
    );
  }

  const db = getDb(c.env.DB);
  await ensureDailyFreeRefill(db, user.id);

  const quota = await consumeDailyQuota(
    db,
    `user:text_rewrite:${user.id}`,
    LIMITS.textRewritesPerDayPerUser
  );
  if (!quota.allowed) {
    return c.json(
      { error: `Daily text rewrite limit reached (${LIMITS.textRewritesPerDayPerUser}/day).` },
      429
    );
  }

  const cost = calculateTextCredits(wordCount);
  const jobId = crypto.randomUUID();
  const charge = await chargeCredits(db, {
    userId: user.id,
    cost,
    reason: "job_text_rewrite",
    ref: `job:${jobId}`,
  });

  if (!charge.ok) {
    return c.json(
      {
        error: `Insufficient credits. Rewriting ${wordCount} words costs ${cost} credit${cost === 1 ? "" : "s"}, and your balance is ${charge.balance}.`,
        requiredCredits: cost,
        balance: charge.balance,
      },
      402
    );
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + LIMITS.fileExpiryHours * 60 * 60 * 1000);

  await db.insert(jobs).values({
    id: jobId,
    userId: user.id,
    type: "text_rewrite",
    status: "processing",
    inputKey: null,
    outputKey: null,
    params: JSON.stringify({ wordCount, tone }),
    cost,
    error: null,
    createdAt: now,
    expiresAt,
  });

  try {
    const result = await rewriteTextNatural(c.env, text, tone as RewriteTone);
    await db
      .update(jobs)
      .set({
        status: "completed",
        params: JSON.stringify({
          wordCount,
          tone,
          provider: result.provider,
          modelUsed: result.model,
        }),
      })
      .where(eq(jobs.id, jobId));

    const remainingCredits = await getCreditBalance(db, user.id);

    const payload: TextRewriteResponse = {
      jobId,
      originalText: text,
      rewrittenText: result.rewrittenText,
      wordCount,
      sentenceCount: result.sentenceCount,
      creditsCharged: cost,
      remainingCredits,
      provider: result.provider,
      model: result.model,
    };

    return c.json(payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Text rewrite failed";
    await refundCredits(db, { userId: user.id, cost, jobId });
    await db
      .update(jobs)
      .set({ status: "failed", error: message })
      .where(eq(jobs.id, jobId));

    return c.json(
      { error: `Rewrite failed and ${cost} credit${cost === 1 ? "" : "s"} were refunded: ${message}` },
      502
    );
  }
});
