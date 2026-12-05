/**
 * Central BeverlyFlow configuration.
 * Keep Cloudflare Workers AI model IDs, credit costs, rate limits, and pricing packs here
 * so you can update them in one place without touching route or UI code.
 */

export const BRAND = {
  name: "BeverlyFlow",
  domain: "beverlyflow.xyz",
  url: "https://beverlyflow.xyz",
  supportEmail: "support@beverlyflow.xyz",
  tagline: "Clean your AI images in seconds",
} as const;

/**
 * AI Model IDs (verified against Cloudflare Workers AI & OpenRouter catalogs).
 *
 * NOTE on Cloudflare Workers AI image models:
 * Cloudflare deprecated `@cf/runwayml/stable-diffusion-v1-5-inpainting` on 2026-11-20
 * and retired `@cf/runwayml/stable-diffusion-v1-5-img2img` from the live catalog.
 * The active Cloudflare Workers AI image editing/regeneration model is
 * `@cf/black-forest-labs/flux-2-klein-4b` (multipart form-data with `input_image_0`).
 *
 * Our Worker adapter (`src/worker/lib/ai-image.ts`) supports BOTH:
 * - FLUX.2 models (`@cf/black-forest-labs/flux-2-klein-4b`, `@cf/black-forest-labs/flux-2-dev`, `@cf/black-forest-labs/flux-2-klein-9b`)
 * - Legacy Stable Diffusion models (`@cf/runwayml/stable-diffusion-v1-5-img2img`, `@cf/runwayml/stable-diffusion-v1-5-inpainting`)
 * Swap the model IDs below at any time without changing application code.
 */
export const AI_MODELS = {
  /** Image-to-image regeneration pass for Deep Clean (swappable, e.g. @cf/black-forest-labs/flux-2-klein-4b) */
  img2img: "@cf/runwayml/stable-diffusion-v1-5-img2img",
  /** Visible logo removal / masked region inpainting (swappable, e.g. @cf/black-forest-labs/flux-2-klein-4b) */
  inpaint: "@cf/runwayml/stable-diffusion-v1-5-inpainting",
  /** Primary OpenRouter free model for AI Text Rewriter (falls back on 429 or missing key) */
  openRouterText: "nvidia/nemotron-3.5-lightning:free",
  /** Fallback Cloudflare Workers AI Llama instruct model (free daily neuron allowance) */
  workersAiTextFallback: "@cf/meta/llama-3.1-8b-instruct-fp8",
} as const;

export type DeepCleanStrengthKey = "low" | "medium" | "high";

export const DEEP_CLEAN_STRENGTHS: Record<
  DeepCleanStrengthKey,
  {
    label: string;
    description: string;
    /** Used for Stable Diffusion img2img models (0.0 - 1.0) */
    sdStrength: number;
    /** Used for FLUX.2 guidance parameter */
    fluxGuidance: number;
    /** Prompt guidance for faithful regeneration */
    prompt: string;
  }
> = {
  low: {
    label: "Low",
    description: "Recommended — preserves original appearance while lightly re-synthesizing micro-textures.",
    sdStrength: 0.18,
    fluxGuidance: 2.6,
    prompt:
      "Faithfully reproduce input image 0 with identical subject, composition, proportions, colors, and lighting. Keep every visual detail virtually indistinguishable while re-rendering clean natural textures without any corner logos or watermarks.",
  },
  medium: {
    label: "Medium",
    description: "Balanced regeneration pass for stronger disruption of invisible watermarks.",
    sdStrength: 0.32,
    fluxGuidance: 3.5,
    prompt:
      "Recreate input image 0 faithfully preserving the exact subject, layout, palette, and framing while cleanly re-synthesizing fine photographic grain and surface details, with zero logos or watermarks.",
  },
  high: {
    label: "High",
    description: "Maximum regeneration pass — strongest disruption; subtle texture variations may appear.",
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
  text_per_500_words: 1,
} as const;

export const CREDITS_POLICY = {
  /** Free credits granted automatically when a new user signs up */
  signupBonus: 5,
  /** Free daily refill granted once per UTC day to signed-in users */
  dailyFreeRefill: 1,
} as const;

export const LIMITS = {
  /** Maximum uploaded image file size (15 MB) */
  maxImageBytes: 15 * 1024 * 1024,
  /** Allowed image MIME types */
  allowedImageTypes: ["image/png", "image/jpeg", "image/webp"] as readonly string[],
  /** Free metadata strips per day per IP (no login required) */
  metadataStripPerDayPerIp: 3,
  /** Free scans per day per IP */
  scanPerDayPerIp: 30,
  /** Visible logo removals per day for free users */
  logoRemovePerDayFree: 5,
  /** Visible logo removals per day for paid users */
  logoRemovePerDayPaid: 100,
  /** Deep clean jobs per day per user */
  deepCleanPerDayPerUser: 100,
  /** Text rewrites per day per user */
  textRewritesPerDayPerUser: 60,
  /** Maximum images per batch for paid users */
  maxBatchPaid: 10,
  /** Maximum images per batch for free users */
  maxBatchFree: 1,
  /** Maximum word count for AI Text Rewrite */
  maxTextWords: 2000,
  /** Hours before R2 input/output files are automatically deleted by Cron */
  fileExpiryHours: 24,
  /** Signed R2 URL expiration in seconds (15 minutes) */
  signedUrlTtlSeconds: 900,
  /** Days of job metadata retained in user Dashboard */
  jobHistoryDays: 30,
  /** Default bottom-right sparkle mask size percentage */
  defaultMaskPercent: 12,
  minMaskPercent: 5,
  maxMaskPercent: 30,
} as const;

export type PackId = "starter" | "pro" | "studio" | "monthly";

export interface PricingPack {
  id: PackId;
  name: string;
  priceUsd: number;
  priceCents: number;
  credits: number;
  billing: "one_time" | "monthly";
  badge?: string;
  neverExpires: boolean;
  features: string[];
  description: string;
}

export const PRICING_PACKS: readonly PricingPack[] = [
  {
    id: "starter",
    name: "Starter",
    priceUsd: 4.99,
    priceCents: 499,
    credits: 50,
    billing: "one_time",
    neverExpires: true,
    description: "Flexible pay-as-you-go pack for occasional cleanups.",
    features: [
      "50 credits (never expire)",
      "Up to 16 Deep Cleans or 50 Logo Removals",
      "Unlocks 10-image Batch Upload",
      "PNG + JPG full-resolution exports",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceUsd: 14.99,
    priceCents: 1499,
    credits: 200,
    billing: "one_time",
    badge: "Most Popular",
    neverExpires: true,
    description: "Built for creators shipping AI visuals every week.",
    features: [
      "200 credits (never expire)",
      "Up to 66 Deep Cleans or 200 Logo Removals",
      "10-image Batch Queue unlocked",
      "AI Text Rewriter included (1 credit / 500 words)",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    priceUsd: 39.99,
    priceCents: 3999,
    credits: 600,
    billing: "one_time",
    badge: "Best Value",
    neverExpires: true,
    description: "High-volume credit pack for design teams and agencies.",
    features: [
      "600 credits (never expire)",
      "Lowest cost per Deep Clean ($0.20/image)",
      "10-image Batch Queue unlocked",
      "Priority Cloudflare edge processing",
    ],
  },
  {
    id: "monthly",
    name: "Creator Monthly",
    priceUsd: 9.99,
    priceCents: 999,
    credits: 150,
    billing: "monthly",
    badge: "Subscription",
    neverExpires: false,
    description: "Predictable monthly allowance billed through Creem.",
    features: [
      "150 credits every month",
      "10-image Batch Queue unlocked",
      "Includes daily +1 free credit bonus",
      "Cancel anytime from billing link",
    ],
  },
] as const;

export function getPackById(id: string): PricingPack | undefined {
  return PRICING_PACKS.find((p) => p.id === id);
}

export function calculateTextCredits(wordCount: number): number {
  if (wordCount <= 0) return 0;
  return Math.ceil(wordCount / 500) * CREDIT_COSTS.text_per_500_words;
}
