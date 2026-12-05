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
import type { BillingInterval, PlanId } from "../../shared/config";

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
