import assert from "node:assert/strict";
import { CREDIT_PACKS, getCreditPackById, LIMITS, REFERRAL_REWARD_CREDITS } from "../src/shared/config.ts";
import { validateSafePublicImageUrl } from "../src/worker/lib/safe-url.ts";
import { buildReferralCode, isValidReferralCode } from "../src/shared/referrals.ts";

// 1. Safe URL SSRF protection tests
const blockedUrls = [
  "",
  "http://example.com/a.png",
  "file:///etc/passwd",
  "https://localhost/a.png",
  "https://127.0.0.1/a.png",
  "https://169.254.169.254/latest/meta-data/",
  "https://10.0.0.1/image.png",
  "https://192.168.1.1/image.png",
  "https://172.16.0.1/image.png",
  "https://[::1]/image.png",
  "https://user:pass@example.com/a.png",
  "https://internal.local/a.png",
];
for (const u of blockedUrls) {
  const res = validateSafePublicImageUrl(u);
  assert.equal(res.ok, false, `Expected blocked URL: ${u}`);
}

const allowedUrls = [
  "https://example.com/photo.png",
  "https://cdn.beverlyflow.xyz/uploads/test.webp?v=1",
];
for (const u of allowedUrls) {
  const res = validateSafePublicImageUrl(u);
  assert.equal(res.ok, true, `Expected allowed URL: ${u}`);
}

// 2. Referral code formatting
const code = buildReferralCode("abc12345-def6-7890");
assert.equal(code, "BF-ABC12345");
assert.equal(REFERRAL_REWARD_CREDITS, 5);

// 3. Batch limit & credit packs
assert.equal(LIMITS.maxBatchPaid, 20);
assert.equal(CREDIT_PACKS.length, 3);
assert.equal(getCreditPackById("pack_150")?.credits, 150);
assert.equal(getCreditPackById("unknown"), undefined);

console.log(`enhancements tests: ${blockedUrls.length + allowedUrls.length + 6} assertions passed`);
