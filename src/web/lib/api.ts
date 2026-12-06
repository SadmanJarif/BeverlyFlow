import type {
  AdminStatsResponse,
  AdminUserRow,
  ApiKeyRow,
  AuthMeResponse,
  CheckoutResponse,
  CreditsResponse,
  JobRecord,
  PaymentRecord,
  RewriteTone,
  ScanReport,
  TextRewriteResponse,
} from "../../shared/types";
import type { BillingInterval, CreditPackId, PlanId } from "../../shared/config";

export class ApiError extends Error {
  status: number;
  data?: Record<string, unknown>;
  constructor(message: string, status: number, data?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      String(data.error || data.message || `Request failed (${res.status})`),
      res.status,
      data
    );
  }
  return data as T;
}

export const api = {
  async getMe(): Promise<AuthMeResponse> {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    return parseResponse<AuthMeResponse>(res);
  },

  async signOut(): Promise<void> {
    await fetch("/api/auth/sign-out", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
  },

  async sendEmailOtp(email: string, turnstileToken?: string): Promise<void> {
    const res = await fetch("/api/auth/email-otp/send-verification-otp", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(turnstileToken ? { "x-turnstile-token": turnstileToken } : {}),
      },
      body: JSON.stringify({ email, type: "sign-in" }),
    });
    await parseResponse(res);
  },

  async verifyEmailOtp(email: string, otp: string): Promise<void> {
    const res = await fetch("/api/auth/sign-in/email-otp", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });
    await parseResponse(res);
  },

  async signInWithPassword(email: string, password: string): Promise<void> {
    const res = await fetch("/api/auth/sign-in/email", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    await parseResponse(res);
  },

  async signUpWithPassword(
    name: string,
    email: string,
    password: string,
    turnstileToken?: string
  ): Promise<void> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (turnstileToken) headers["x-turnstile-token"] = turnstileToken;
    const res = await fetch("/api/auth/sign-up/email", {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify({ name, email, password }),
    });
    await parseResponse(res);
  },

  async signInWithGoogle(callbackURL: string = "/dashboard"): Promise<void> {
    const res = await fetch("/api/auth/sign-in/social", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL }),
    });
    const data = await parseResponse<{ url?: string }>(res);
    if (data.url) window.location.href = data.url;
  },

  async requestPasswordReset(email: string, turnstileToken?: string): Promise<void> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (turnstileToken) headers["x-turnstile-token"] = turnstileToken;
    const redirectTo = `${window.location.origin}/reset-password`;
    const res = await fetch("/api/auth/request-password-reset", {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify({ email, redirectTo }),
    });
    await parseResponse(res);
  },

  async resetPassword(newPassword: string, token: string): Promise<void> {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword, token }),
    });
    await parseResponse(res);
  },

  async deleteAccount(): Promise<{ deleted: boolean }> {
    const res = await fetch("/api/auth/account", {
      method: "DELETE",
      credentials: "include",
    });
    return parseResponse(res);
  },

  async listApiKeys(): Promise<{ keys: ApiKeyRow[]; limit: number }> {
    const res = await fetch("/api/keys", { credentials: "include" });
    return parseResponse(res);
  },

  async createApiKey(name: string, scopes?: string[]): Promise<{ key: ApiKeyRow; rawKey: string }> {
    const res = await fetch("/api/keys", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, scopes }),
    });
    return parseResponse(res);
  },

  async deleteApiKey(id: string): Promise<{ deleted: boolean }> {
    const res = await fetch(`/api/keys/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
    });
    return parseResponse(res);
  },

  async scanImage(formData: FormData): Promise<{
    report: ScanReport;
    scansRemainingToday: number;
  }> {
    const res = await fetch("/api/scan", {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    return parseResponse(res);
  },

  async consumeMetadataStripQuota(payload: {
    turnstileToken?: string;
    fileName?: string;
    width?: number;
    height?: number;
  }): Promise<{ allowed: boolean; remaining: number; limit: number; signedIn: boolean }> {
    const res = await fetch("/api/scan/metadata-quota", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return parseResponse(res);
  },

  async createImageJob(formData: FormData): Promise<{
    job: JobRecord;
    creditsRemaining: number;
    locked?: boolean;
  }> {
    const res = await fetch("/api/jobs", {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    return parseResponse(res);
  },

  async uploadJobVariants(jobId: string, pngBlob: Blob, jpgBlob: Blob): Promise<{ job: JobRecord }> {
    const fd = new FormData();
    fd.append("png", pngBlob, "clean.png");
    fd.append("jpg", jpgBlob, "clean.jpg");
    const res = await fetch(`/api/jobs/${encodeURIComponent(jobId)}/variants`, {
      method: "POST",
      credentials: "include",
      body: fd,
    });
    return parseResponse(res);
  },

  async listJobs(): Promise<{ jobs: JobRecord[] }> {
    const res = await fetch("/api/jobs", { credentials: "include" });
    return parseResponse(res);
  },

  async deleteJob(jobId: string): Promise<{ deleted: boolean }> {
    const res = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`, {
      method: "DELETE",
      credentials: "include",
    });
    return parseResponse(res);
  },

  async rewriteText(text: string, tone: RewriteTone): Promise<TextRewriteResponse> {
    const res = await fetch("/api/text", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, tone }),
    });
    return parseResponse<TextRewriteResponse>(res);
  },

  async getCredits(): Promise<CreditsResponse> {
    const res = await fetch("/api/credits", { credentials: "include" });
    return parseResponse<CreditsResponse>(res);
  },

  async listPayments(): Promise<{ payments: PaymentRecord[] }> {
    const res = await fetch("/api/payments", { credentials: "include" });
    return parseResponse(res);
  },

  async startNowPaymentsCheckout(
    planId: PlanId,
    interval: BillingInterval = "monthly",
    trial: boolean = true
  ): Promise<CheckoutResponse> {
    const res = await fetch("/api/pay/nowpayments", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, interval, trial }),
    });
    return parseResponse<CheckoutResponse>(res);
  },

  async startTopupCheckout(topupPackId: CreditPackId): Promise<CheckoutResponse> {
    const res = await fetch("/api/pay/nowpayments", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topupPackId, trial: false }),
    });
    return parseResponse<CheckoutResponse>(res);
  },

  async getBillingOverview(): Promise<import("../../shared/types").BillingOverviewResponse> {
    const res = await fetch("/api/billing/overview", { credentials: "include" });
    return parseResponse(res);
  },

  async cancelBillingPlan(reason?: string): Promise<{
    ok: boolean;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: string | null;
  }> {
    const res = await fetch("/api/billing/cancel", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    return parseResponse(res);
  },

  async resumeBillingPlan(): Promise<{ ok: boolean; cancelAtPeriodEnd: boolean }> {
    const res = await fetch("/api/billing/resume", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    return parseResponse(res);
  },

  async changeBillingPlan(
    targetPlanId: PlanId,
    interval: BillingInterval = "monthly"
  ): Promise<
    | { action: "downgrade_scheduled"; scheduledPlanId: PlanId; scheduledInterval: BillingInterval; effectiveAt: string | null }
    | { action: "checkout"; checkoutUrl: string; chargeUsd: number; creditDelta: number; paymentId: string }
  > {
    const res = await fetch("/api/billing/change-plan", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetPlanId, interval }),
    });
    return parseResponse(res);
  },

  async getMyReferral(): Promise<{
    code: string;
    shareUrl: string;
    rewardCredits: number;
    invitedCount: number;
    earnedCredits: number;
    hasClaimed: boolean;
    claimedCode: string | null;
  }> {
    const res = await fetch("/api/referrals/me", { credentials: "include" });
    return parseResponse(res);
  },

  async claimReferral(code: string): Promise<{ ok: boolean; creditsGranted: number; code: string }> {
    const res = await fetch("/api/referrals/claim", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    return parseResponse(res);
  },

  async fetchImageFromUrl(url: string): Promise<File> {
    const res = await fetch("/api/jobs/fetch-url", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new ApiError(data.error || `Could not fetch image (${res.status})`, res.status);
    }
    const blob = await res.blob();
    const rawName = res.headers.get("X-Filename");
    const fileName = rawName ? decodeURIComponent(rawName) : "imported-image.png";
    return new File([blob], fileName, { type: blob.type || "image/png" });
  },

  async getPublicStats(): Promise<{ imagesProcessed: number; accounts: number }> {
    const res = await fetch("/api/stats/public");
    return parseResponse(res);
  },

  async adminStats(): Promise<{ stats: AdminStatsResponse }> {
    const res = await fetch("/api/admin/stats", { credentials: "include" });
    return parseResponse(res);
  },

  async adminUsers(): Promise<{ users: AdminUserRow[] }> {
    const res = await fetch("/api/admin/users", { credentials: "include" });
    return parseResponse(res);
  },

  async adminJobs(): Promise<{
    jobs: {
      id: string;
      userId: string | null;
      userEmail: string;
      type: string;
      status: string;
      cost: number;
      error: string | null;
      createdAt: string;
      expiresAt: string;
      hasFiles: boolean;
    }[];
  }> {
    const res = await fetch("/api/admin/jobs", { credentials: "include" });
    return parseResponse(res);
  },

  async adminPayments(): Promise<{ payments: PaymentRecord[] }> {
    const res = await fetch("/api/admin/payments", { credentials: "include" });
    return parseResponse(res);
  },

  async adminWaitlist(): Promise<{ waitlist: { email: string; createdAt: string }[] }> {
    const res = await fetch("/api/admin/waitlist", { credentials: "include" });
    return parseResponse(res);
  },

  async adminGrantCredits(
    userId: string,
    delta: number,
    reason: string
  ): Promise<{ ok: boolean; newBalance: number }> {
    const res = await fetch("/api/admin/credits", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, delta, reason }),
    });
    return parseResponse(res);
  },
};
