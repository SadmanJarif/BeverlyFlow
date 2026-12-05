/** Deterministic, URL-safe referral code per user ID */
export function buildReferralCode(userId: string): string {
  const clean = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `BF-${clean.slice(0, 8)}`;
}

export function isValidReferralCode(raw: string): boolean {
  return /^BF-[A-Z0-9]{6,12}$/.test(raw.trim().toUpperCase());
}
