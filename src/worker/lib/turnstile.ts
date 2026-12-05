import type { WorkerEnv } from "../env";

const CLOUDFLARE_TEST_SECRET = "1x0000000000000000000000000000000AA";

export interface TurnstileResult {
  ok: boolean;
  error?: string;
}

/**
 * Verifies a Cloudflare Turnstile response token against Cloudflare's siteverify endpoint.
 * In local development with no TURNSTILE_SECRET_KEY or with Cloudflare's official test secret,
 * allows graceful dev flows when token is omitted or test token is passed.
 */
export async function verifyTurnstileToken(
  env: WorkerEnv,
  token: string | null | undefined,
  remoteIp?: string
): Promise<TurnstileResult> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();

  // If no secret is configured (local dev without Turnstile credentials), allow requests through.
  if (!secret) {
    return { ok: true };
  }

  // Official Cloudflare always-pass testing secret in local dev:
  if (secret === CLOUDFLARE_TEST_SECRET && (!token || token === "dev-bypass")) {
    return { ok: true };
  }

  if (!token || !token.trim()) {
    return { ok: false, error: "Please complete the human verification check." };
  }

  try {
    const formData = new FormData();
    formData.append("secret", secret);
    formData.append("response", token.trim());
    if (remoteIp && remoteIp !== "127.0.0.1" && remoteIp !== "::1") {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      return { ok: false, error: "Turnstile verification service unavailable." };
    }

    const data = (await res.json()) as {
      success: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      return {
        ok: false,
        error: `Verification failed (${(data["error-codes"] ?? ["invalid"]).join(", ")}). Please retry.`,
      };
    }

    return { ok: true };
  } catch {
    // If local sandbox has no outbound access to challenges.cloudflare.com while using test key
    if (secret === CLOUDFLARE_TEST_SECRET) {
      return { ok: true };
    }
    return { ok: false, error: "Could not reach Turnstile verification service." };
  }
}
