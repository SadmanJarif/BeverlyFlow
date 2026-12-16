/**
 * Central BeverlyFlow configuration.
 * Swappable Workers AI & OpenRouter model IDs, unified 3 free signup credits,
 * 4-tier plans (Starter, Grow, Scale, Pro) with $1 1-day trial via NOWPayments,
 * and REST API / MCP limits.
 */

export const BRAND = {
  name: "BeverlyFlow",
  domain: "beverlyflow.xyz",
  url: "https://beverlyflow.xyz",
  supportEmail: "sadmanmubassir@gmail.com",
  tagline: "Strip C2PA metadata and disrupt invisible AI watermarks cleanly.",
  honestDisclaimer:
    "BeverlyFlow uses diffusion-based regeneration and real C2PA/XMP stripping to disrupt SynthID-class signals; removal is not guaranteed across every detector. Keep your original file.",
} as const;

/** Real social handles only — leave empty until supplied by the owner. */
export const SOCIALS: readonly { label: string; href: string }[] = [
  { label: "Instagram", href: "https://www.instagram.com/beverlyflow.xyz/" },
  { label: "YouTube", href: "https://www.youtube.com/@beverlyflow" },
  { label: "TikTok", href: "https://www.tiktok.com/@jitu82k" },
];

export const AI_MODELS = {
  /** Image-to-image regeneration pass for Deep Clean */
  img2img: "@cf/runwayml/stable-diffusion-v1-5-img2img",
  /** Visible logo removal / masked region inpainting */
  inpaint: "@cf/runwayml/stable-diffusion-v1-5-inpainting",
  /** Active Cloudflare Workers AI image editing fallback when SD v1.5 returns 410 Gone */
  flux2Fallback: "@cf/black-forest-labs/flux-2-klein-4b",
  /** Primary OpenRouter free model for AI Text Rewriter (falls back on 429 or missing key) */
  openRouterText: "nvidia/nemotron-3.5-lightning:free",
  /** Active Cloudflare Workers AI Llama instruct fallback */
  workersAiTextFallback: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
} as const;

export type DeepCleanStrengthKey = "low" | "medium" | "high";

export const DEEP_CLEAN_STRENGTHS: Record<
  DeepCleanStrengthKey,
  {
    label: string;
    description: string;
    sdStrength: number;
    fluxGuidance: number;
    prompt: string;
  }
> = {
  low: {
    label: "Low",
    description:
      "Recommended — stays closest to the original while lightly re-synthesizing micro-textures.",
    sdStrength: 0.18,
    fluxGuidance: 2.6,
    prompt:
      "Faithfully reproduce input image 0 with identical subject, composition, proportions, colors, and lighting. Keep every visual detail as close to the source as possible while re-rendering clean natural textures without any corner watermarks.",
  },
  medium: {
    label: "Medium",
    description: "Balanced regeneration pass for stronger disruption of SynthID-class signals.",
    sdStrength: 0.32,
    fluxGuidance: 3.5,
    prompt:
      "Recreate input image 0 faithfully preserving the exact subject, layout, palette, and framing while cleanly re-synthesizing fine photographic grain and surface details, with zero logos or watermarks.",
  },
  high: {
    label: "High",
    description:
      "Maximum regeneration pass — strongest disruption; subtle texture variations may appear.",
    sdStrength: 0.46,
    fluxGuidance: 4.6,
    prompt:
      "Re-render input image 0 cleanly as a fresh high-resolution photograph keeping the same subject, scene, and colors while fully re-synthesizing surface micro-details and ensuring no logos or corner marks exist.",
  },
};

export const CREDIT_COSTS = {
  scan: 0,
  metadata: 0,
  logo_remove: 1,
  deep_clean: 3,
  api_image: 5,
  api_audio_per_minute: 5,
  api_video_per_second: 15,
  text_per_500_words: 1,
} as const;

export const CREDITS_POLICY = {
  /** Free credits granted automatically on signup (unified everywhere: 3) */
  signupBonus: 3,
  /** Free daily refill granted once per UTC day after signup day */
  dailyFreeRefill: 1,
} as const;

export const LIMITS = {
  maxImageBytes: 50 * 1024 * 1024, // 50 MB image
  maxAudioBytes: 30 * 1024 * 1024, // 30 MB audio
  maxVideoBytes: 100 * 1024 * 1024, // 100 MB video
  maxBatchBytes: 200 * 1024 * 1024, // 200 MB batch
  allowedImageTypes: ["image/png", "image/jpeg", "image/webp"] as readonly string[],
  allowedAudioTypes: [
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav",
    "audio/mp4",
    "audio/x-m4a",
  ] as readonly string[],
  allowedVideoTypes: ["video/mp4", "video/quicktime"] as readonly string[],
  metadataStripPerDayPerIp: 3,
  scanPerDayPerIp: 60,
  logoRemovePerDayFree: 5,
  logoRemovePerDayPaid: 200,
  deepCleanPerDayPerUser: 200,
  textRewritesPerDayPerUser: 60,
  maxBatchPaid: 20,
  maxBatchFree: 20,
  maxTextWords: 2000,
  maxApiKeysPerUser: 10,
  v1UploadsPer10Min: 60,
  fileExpiryHours: 24,
  v1ResultRetentionDays: 7,
  signedUrlTtlSeconds: 3600,
  jobHistoryDays: 30,
  defaultMaskPercent: 12,
  minMaskPercent: 5,
  maxMaskPercent: 30,
} as const;

export const REFERRAL_REWARD_CREDITS = 5;

export type CreditPackId = "pack_50" | "pack_150" | "pack_400";

export interface CreditPack {
  id: CreditPackId;
  name: string;
  credits: number;
  priceUsd: number;
  badge?: string;
  description: string;
}

export const CREDIT_PACKS: readonly CreditPack[] = [
  {
    id: "pack_50",
    name: "50 Credits",
    credits: 50,
    priceUsd: 9,
    description: "One-time top-up · 10 full diffusion cleanings or 50 logo/text passes.",
  },
  {
    id: "pack_150",
    name: "150 Credits",
    credits: 150,
    priceUsd: 22,
    badge: "Best value",
    description: "One-time top-up · Never expires while your account is active.",
  },
  {
    id: "pack_400",
    name: "400 Credits",
    credits: 400,
    priceUsd: 49,
    description: "Bulk one-time pack for burst batches, API jobs, and studio exports.",
  },
] as const;

export function getCreditPackById(id: string): CreditPack | undefined {
  return CREDIT_PACKS.find((p) => p.id === id);
}

export type PlanId = "starter" | "grow" | "scale" | "pro";
export type PackId = PlanId;
export type BillingInterval = "monthly" | "yearly";

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  monthlyUsd: number;
  yearlyMonthlyUsd: number; // per-month equivalent billed yearly (~26% off)
  yearlyTotalUsd: number;
  trialUsd: number;
  credits: number;
  capacityLabel: string;
  badge?: string;
  featured?: boolean;
  description: string;
  features: string[];
}

export const PLANS: readonly SubscriptionPlan[] = [
  {
    id: "starter",
    name: "Starter",
    monthlyUsd: 9,
    yearlyMonthlyUsd: 7,
    yearlyTotalUsd: 84,
    trialUsd: 1,
    credits: 500,
    capacityLabel: "Up to 100 AI image cleanings / month",
    description: "Reliable monthly credit allowance for individual creators.",
    features: [
      "500 credits / month",
      "Diffusion regeneration & C2PA stripping",
      "REST API, MCP server & 1080p video cleaner",
      "Batch up to 20 images at once",
      "PNG output preserved for PNG inputs",
      "Email support",
    ],
  },
  {
    id: "grow",
    name: "Grow",
    monthlyUsd: 19,
    yearlyMonthlyUsd: 14,
    yearlyTotalUsd: 168,
    trialUsd: 1,
    credits: 1000,
    capacityLabel: "Up to 200 AI image cleanings / month",
    badge: "Most popular",
    featured: true,
    description: "Higher volume across images, API, and MCP workflows for serious publishing.",
    features: [
      "1,000 credits / month",
      "Priority Cloudflare Workers AI queue",
      "Everything in Starter included",
      "Batch up to 20 images + ZIP export",
      "REST API & MCP server access",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    monthlyUsd: 39,
    yearlyMonthlyUsd: 29,
    yearlyTotalUsd: 348,
    trialUsd: 1,
    credits: 2000,
    capacityLabel: "Up to 400 AI image cleanings / month",
    description: "Built for studios and content pipelines running daily batches.",
    features: [
      "2,000 credits / month",
      "Priority processing & higher rate limits",
      "Up to 10 API keys for teams & CI",
      "7-day result retention on API & MCP",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyUsd: 79,
    yearlyMonthlyUsd: 58,
    yearlyTotalUsd: 696,
    trialUsd: 1,
    credits: 4000,
    capacityLabel: "Up to 800 AI image cleanings / month",
    description: "Maximum monthly capacity for agencies and automated pipelines.",
    features: [
      "4,000 credits / month",
      "Lowest effective cost per credit",
      "Full REST API + MCP server integration",
      "Direct email support",
    ],
  },
] as const;

export const SUPPORTED_MODEL_CHIPS = [
  { name: "ChatGPT", mark: "O", bold: false },
  { name: "GPT Image 2", mark: "G2", bold: true },
  { name: "Gemini", mark: "✦", bold: false },
  { name: "Nano Banana 2", mark: "✦", bold: true },
  { name: "Nano Banana Pro", mark: "✦", bold: true },
  { name: "Gemini Omni", mark: "G", bold: false },
  { name: "Seedance 2.5", mark: "S", bold: false },
] as const;

export function getPlanById(id: string): SubscriptionPlan | undefined {
  return PLANS.find((p) => p.id === id);
}

export function getPlanPriceUsd(
  plan: SubscriptionPlan,
  interval: BillingInterval,
  isTrial: boolean
): number {
  if (isTrial) return plan.trialUsd;
  return interval === "yearly" ? plan.yearlyTotalUsd : plan.monthlyUsd;
}

export function calculateTextCredits(wordCount: number): number {
  if (wordCount <= 0) return 0;
  return Math.ceil(wordCount / 500) * CREDIT_COSTS.text_per_500_words;
}
