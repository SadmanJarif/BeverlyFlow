import { LIMITS } from "../../shared/config";

const encoder = new TextEncoder();

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time string comparison to avoid timing side-channels */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const aLower = a.trim().toLowerCase();
  const bLower = b.trim().toLowerCase();
  if (aLower.length !== bLower.length) return false;
  let diff = 0;
  for (let i = 0; i < aLower.length; i++) {
    diff |= aLower.charCodeAt(i) ^ bLower.charCodeAt(i);
  }
  return diff === 0;
}

export async function hmacHex(
  algorithm: "SHA-256" | "SHA-512",
  secret: string,
  message: string
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return bufferToHex(sig);
}

/**
 * Create a short-lived signed URL for private R2 file retrieval via `/api/files/:key`.
 * Key is URL-encoded safely as a single path segment or wildcard segment.
 */
export async function createSignedFileUrl(
  key: string,
  secret: string,
  ttlSeconds: number = LIMITS.signedUrlTtlSeconds,
  downloadName?: string
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${key}:${exp}`;
  const sig = await hmacHex("SHA-256", secret, payload);
  const params = new URLSearchParams({
    exp: String(exp),
    sig,
  });
  if (downloadName) {
    params.set("download", downloadName);
  }
  return `/api/files/${encodeURIComponent(key)}?${params.toString()}`;
}

export async function verifySignedFileUrl(
  key: string,
  expStr: string | undefined,
  sig: string | undefined,
  secret: string
): Promise<{ valid: boolean; reason?: string }> {
  if (!expStr || !sig) {
    return { valid: false, reason: "Missing signature or expiration" };
  }
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return { valid: false, reason: "Signed URL has expired" };
  }
  const expected = await hmacHex("SHA-256", secret, `${key}:${exp}`);
  if (!timingSafeEqualStr(expected, sig)) {
    return { valid: false, reason: "Invalid signature" };
  }
  return { valid: true };
}

/**
 * Recursively sort object keys alphabetically for NOWPayments IPN HMAC-SHA512 verification.
 */
export function sortObjectDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectDeep);
  }
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(obj).sort()) {
      sorted[k] = sortObjectDeep(obj[k]);
    }
    return sorted;
  }
  return value;
}

/** Verify Creem webhook HMAC-SHA256 (`creem-signature` header over raw body) */
export async function verifyCreemSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  webhookSecret: string
): Promise<boolean> {
  if (!signatureHeader || !webhookSecret) return false;
  const expected = await hmacHex("SHA-256", webhookSecret, rawBody);
  return timingSafeEqualStr(expected, signatureHeader);
}

/** Verify NOWPayments IPN HMAC-SHA512 (`x-nowpayments-sig` over alphabetically sorted JSON) */
export async function verifyNowPaymentsSignature(
  parsedBody: Record<string, unknown>,
  signatureHeader: string | undefined,
  ipnSecret: string
): Promise<boolean> {
  if (!signatureHeader || !ipnSecret) return false;
  const sortedJson = JSON.stringify(sortObjectDeep(parsedBody));
  const expected = await hmacHex("SHA-512", ipnSecret, sortedJson);
  return timingSafeEqualStr(expected, signatureHeader);
}
