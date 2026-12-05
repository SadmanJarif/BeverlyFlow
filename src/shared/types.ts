import type { BillingInterval, DeepCleanStrengthKey, PlanId } from "./config";

export type JobType = "metadata" | "logo_remove" | "deep_clean" | "text_rewrite";
export type JobStatus = "queued" | "processing" | "completed" | "failed" | "deleted";

export interface MetadataFinding {
  category: "c2pa" | "exif" | "xmp" | "png_chunk" | "sparkle" | "jpeg_comment";
  key: string;
  value: string;
  severity: "high" | "medium" | "info";
}

export interface SparkleHeuristic {
  likelyDetected: boolean;
  confidence: number;
  regionPercent: number;
  reason: string;
}

export interface ScanReport {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
  hasC2pa: boolean;
  c2paIssuer?: string | null;
  hasExif: boolean;
  hasXmp: boolean;
  hasGoogleAiSignature: boolean;
  hasOpenAiSignature: boolean;
  hasOtherAiSignature: boolean;
  detectedGenerator: string | null;
  sparkleHeuristic: SparkleHeuristic;
  findings: MetadataFinding[];
  riskLevel: "clean" | "low" | "detected";
  summary: string;
  recommendedAction: "none" | "metadata" | "logo_remove" | "deep_clean";
  remainingFreeStripsToday?: number;
}

export interface JobParams {
  originalFileName?: string;
  originalMimeType?: string;
  originalWidth?: number;
  originalHeight?: number;
  outputWidth?: number;
  outputHeight?: number;
  strength?: DeepCleanStrengthKey;
  removeLogo?: boolean;
  maskPercent?: number;
  customMaskPainted?: boolean;
  outputKeyPng?: string;
  outputKeyJpg?: string;
  modelUsed?: string;
  aiMode?: "workers_ai" | "local_mock";
  wordCount?: number;
  tone?: string;
  provider?: string;
  locked?: boolean;
}

export interface JobRecord {
  id: string;
  userId: string | null;
  type: JobType;
  status: JobStatus;
  inputKey: string | null;
  outputKey: string | null;
  params: JobParams;
  cost: number;
  error: string | null;
  createdAt: string;
  expiresAt: string;
  signedInputUrl?: string | null;
  signedOutputUrl?: string | null;
  signedPngUrl?: string | null;
  signedJpgUrl?: string | null;
  filesExpired?: boolean;
  locked?: boolean;
}

export interface ApiKeyRow {
  id: string;
  name: string;
  prefix: string;
  scopes?: string[];
  requestCount?: number;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface AuthMeResponse {
  authenticated: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    createdAt: string;
  } | null;
  plan: {
    id: PlanId | "free";
    name: string;
    billingInterval: BillingInterval;
    status: string;
    trialEndsAt: string | null;
    currentPeriodEnd?: string | null;
    cancelAtPeriodEnd?: boolean;
    scheduledPlanId?: PlanId | null;
  };
  credits: number;
  dailyRefillGrantedToday: boolean;
  isPaidUser: boolean;
  isAdmin: boolean;
  paymentsEnabled: boolean;
  creemEnabled: boolean;
  nowPaymentsEnabled: boolean;
  turnstileSiteKey: string;
  googleAuthEnabled: boolean;
  resendEnabled: boolean;
}

export interface InvoiceRecord {
  id: string;
  paymentId: string;
  invoiceNumber: string;
  planId: string | null;
  billingInterval: string | null;
  description: string;
  amountCents: number;
  credits: number;
  currency: string;
  status: string;
  periodStart: string | null;
  periodEnd: string | null;
  createdAt: string;
  receiptUrl: string;
}

export interface BillingOverviewResponse {
  plan: {
    id: PlanId | "free";
    name: string;
    billingInterval: BillingInterval;
    status: "active" | "trialing" | "canceled_at_period_end" | "expired" | "free";
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    daysRemaining: number;
    cancelAtPeriodEnd: boolean;
    cancelReason: string | null;
    scheduledPlanId: PlanId | null;
    scheduledInterval: BillingInterval | null;
    renewalReminderDue: boolean;
  };
  credits: number;
  creditsUsedThisMonth: number;
  jobsThisMonth: number;
  refundPolicyDays: number;
  refundEligible: boolean;
  payments: (PaymentRecord & {
    description?: string;
    invoiceUrl?: string | null;
    invoiceId?: string | null;
    invoiceNumber?: string | null;
  })[];
  invoices: InvoiceRecord[];
}

export interface PaymentRecord {
  id: string;
  provider: string;
  providerRef: string;
  userId: string;
  userEmail?: string;
  amount: number;
  credits: number;
  status: string;
  createdAt: string;
}

export interface CreditsLedgerEntry {
  id: string;
  userId: string;
  delta: number;
  reason: string;
  ref: string | null;
  createdAt: string;
}

export interface CreditsResponse {
  balance: number;
  dailyRefillGrantedToday: boolean;
  isPaidUser: boolean;
  usageToday: {
    logoRemove: number;
    logoRemoveLimit: number;
    deepClean: number;
    textRewrite: number;
  };
  ledger: CreditsLedgerEntry[];
}

export type RewriteTone = "natural" | "professional" | "conversational" | "concise";

export interface TextRewriteResponse {
  jobId: string;
  originalText: string;
  rewrittenText: string;
  wordCount: number;
  sentenceCount: number;
  creditsCharged: number;
  remainingCredits: number;
  provider: "openrouter" | "workers_ai" | "local_mock";
  model: string;
}

export interface CheckoutRequest {
  planId: PlanId;
  interval: BillingInterval;
  trial?: boolean;
}

export interface CheckoutResponse {
  checkoutUrl: string;
  provider: "nowpayments";
  paymentId: string;
}

export interface AdminStatsResponse {
  totalUsers: number;
  totalJobs: number;
  jobsLast24h: number;
  jobsLast30d: number;
  activeFilesCount: number;
  waitlistCount: number;
  totalCreditsGranted: number;
  totalCreditsSpent: number;
  completedPaymentsUsd: number;
  jobsByType: Record<string, number>;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  credits: number;
  jobCount: number;
  isPaid: boolean;
}
