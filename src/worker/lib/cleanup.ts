import { and, eq, isNotNull, lte, or } from "drizzle-orm";
import type { JobParams } from "../../shared/types";
import { getDb } from "../db";
import { jobs } from "../db/schema";
import type { WorkerEnv } from "../env";
import { deletePrivateFiles, purgeExpiredFallbackFiles } from "./storage";

/**
 * Hourly Cron Trigger job (`0 * * * *`):
 * Finds all jobs past their 24h `expires_at` timestamp that still reference stored keys,
 * permanently deletes those objects from R2 (or D1 files_store fallback), and clears keys in D1.
 */
export async function purgeExpiredFiles(env: WorkerEnv): Promise<{
  jobsProcessed: number;
  objectsDeleted: number;
}> {
  const db = getDb(env.DB);
  const now = new Date();

  const expiredJobs = await db
    .select()
    .from(jobs)
    .where(
      and(
        lte(jobs.expiresAt, now),
        or(isNotNull(jobs.inputKey), isNotNull(jobs.outputKey))
      )
    )
    .limit(200);

  let objectsDeleted = 0;

  for (const job of expiredJobs) {
    const keysToDelete = new Set<string>();
    if (job.inputKey) keysToDelete.add(job.inputKey);
    if (job.outputKey) keysToDelete.add(job.outputKey);

    let parsedParams: JobParams = {};
    try {
      parsedParams = JSON.parse(job.params || "{}") as JobParams;
    } catch {
      parsedParams = {};
    }

    if (parsedParams.outputKeyPng) keysToDelete.add(parsedParams.outputKeyPng);
    if (parsedParams.outputKeyJpg) keysToDelete.add(parsedParams.outputKeyJpg);

    const keys = Array.from(keysToDelete);
    if (keys.length > 0) {
      try {
        await deletePrivateFiles(env, keys);
        objectsDeleted += keys.length;
      } catch (err) {
        console.error(`[Cron] Failed to delete objects for job ${job.id}:`, err);
        continue;
      }
    }

    delete parsedParams.outputKeyPng;
    delete parsedParams.outputKeyJpg;

    await db
      .update(jobs)
      .set({
        inputKey: null,
        outputKey: null,
        params: JSON.stringify(parsedParams),
      })
      .where(eq(jobs.id, job.id));
  }

  await purgeExpiredFallbackFiles(env).catch(() => {});

  return {
    jobsProcessed: expiredJobs.length,
    objectsDeleted,
  };
}
