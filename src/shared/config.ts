/**
 * Central BeverlyFlow configuration.
 * Keep Cloudflare Workers AI model IDs, credit costs, rate limits, and pricing packs here
 * so you can update them in one place without touching route or UI code.
 */

export const BRAND = {
  name: "BeverlyFlow",
  domain: "beverlyflow.xyz",
  url: "https://beverlyflow.xyz",
  supportEmail: "sadmanmubassir@gmail.com",
  tagline: "Stop platforms flagging your AI images",
  honestDisclaimer:
    "We disrupt SynthID-class signals; removal is not guaranteed. Keep your original.",
} as const;

/**
 * AI Model IDs (swappable in one place or via env vars AI_IMG2IMG_MODEL / AI_INPAINT_MODEL).
 * If Cloudflare returns 410/deprecated on SD v1.5, `src/worker/lib/ai-image.ts` automatically
 * falls back to `flux2Fallback` (@cf/black-forest-labs/flux-2-klein-4b) so jobs stay live.
 */
export const AI_MODELS = {
  /** Image-to-image regeneration pass for Deep Clean */
  img2img: "@cf/runwayml/stable-diffusion-v1-5-img2img",
  /** Visible logo removal / masked region inpainting */
  inpaint: "@cf/runwayml/stable-diffusion-v1-5-inpainting",
  /** Active Cloudflare Workers AI image editing fallback when SD v1.5 returns 410 Gone */
  flux2Fallback: "@cf/black-forest-labs/flux-2-klein-4b",
  /** Primary OpenRouter free model for AI Text Rewriter (falls back on 429 or missing key) */
  openRouterText: "nvidia/nemotron-3.5-lightning:free",
  /** Fallback Cloudflare Workers AI Llama instruct model (free daily neuron allowance) */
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
      "Recommended — preserves original appearance while lightly re-synthesizing micro-textures.",
    sdStrength: 0.18,
    fluxGuidance: 2.6,
    prompt:
      "Faithfully reproduce input image 0 with identical subject, composition, proportions, colors, and lighting. Keep every visual detail virtually indistinguishable while re-rendering clean natural textures without any corner logos or watermarks.",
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
  text_per_500_words: 1,
} as const;

export const CREDITS_POLICY = {
  /** Free credits granted automatically on signup (no card needed) */
  signupBonus: 3,
  /** Free daily refill granted once per UTC day to signed-in users */
  dailyFreeRefill: 1,
} as const;

export const LIMITS = {
  maxImageBytes: 15 * 1024 * 1024,
  allowedImageTypes: ["image/png", "image/jpeg", "image/webp"] as readonly string[],
  metadataStripPerDayPerIp: 3,
  scanPerDayPerIp: 40,
  logoRemovePerDayFree: 5,
  logoRemovePerDayPaid: 100,
  deepCleanPerDayPerUser: 100,
  textRewritesPerDayPerUser: 60,
  maxBatchPaid: 10,
  maxBatchFree: 1,
  maxTextWords: 2000,
  fileExpiryHours: 24,
  signedUrlTtlSeconds: 900,
  jobHistoryDays: 30,
  defaultMaskPercent: 12,
  minMaskPercent: 5,
  maxMaskPercent: 30,
} as const;

export type PackId = "starter" | "plus" | "max" | "creator" | "pro" | "studio";

export interface PricingPack {
  id: PackId;
  name: string;
  priceUsd: number;
  priceCents: number;
  credits: number;
  billing: "one_time" | "monthly";
  badge?: string;
  neverExpires: boolean;
  cryptoSupported: boolean;
  features: string[];
  description: string;
}

export const PRICING_PACKS: readonly PricingPack[] = [
  {
    id: "starter",
    name: "Starter Pack",
    priceUsd: 4.99,
    priceCents: 499,
    credits: 25,
    billing: "one_time",
    neverExpires: true,
    cryptoSupported: true,
    description: "Pay once, use anytime. Great for testing Deep Clean & logo removal.",
    features: [
      "25 credits (never expire)",
      "Up to 8 Deep Cleans or 25 Logo Removals",
      "Unlocks 10-image Batch Queue",
      "Full-resolution PNG + JPG exports",
    ],
  },
  {
    id: "plus",
    name: "Plus Pack",
    priceUsd: 14.99,
    priceCents: 1499,
    credits: 120,
    billing: "one_time",
    badge: "Most Popular",
    neverExpires: true,
    cryptoSupported: true,
    description: "Best balance for creators shipping AI visuals every week.",
    features: [
      "120 credits (never expire)",
      "40 Deep Cleans or 120 Logo Removals",
      "10-image Batch Queue unlocked",
      "AI Text Rewriter included (1 cr / 500 words)",
    ],
  },
  {
    id: "max",
    name: "Max Pack",
    priceUsd: 49.0,
    priceCents: 4900,
    credits: 500,
    billing: "one_time",
    badge: "Best Value",
    neverExpires: true,
    cryptoSupported: true,
    description: "High-volume credit pack for studios, agencies, and heavy workflows.",
    features: [
      "500 credits (never expire)",
      "Lowest per-credit rate ($0.098 / credit)",
      "10-image Batch Queue unlocked",
      "Priority Cloudflare edge processing",
    ],
  },
  {
    id: "creator",
    name: "Creator",
    priceUsd: 9.0,
    priceCents: 900,
    credits: 100,
    billing: "monthly",
    neverExpires: false,
    cryptoSupported: true,
    description: "100 credits for 30 days. Billed one month at a time via crypto invoice.",
    features: [
      "100 credits (1-month pass)",
      "No auto-renewal surprise charges",
      "10-image Batch Queue unlocked",
      "Card auto-billing coming soon",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceUsd: 19.0,
    priceCents: 1900,
    credits: 250,
    billing: "monthly",
    badge: "Popular Plan",
    neverExpires: false,
    cryptoSupported: true,
    description: "250 credits for active publishers and agencies. Pay 1 month via crypto.",
    features: [
      "250 credits (1-month pass)",
      "No auto-renewal lock-in",
      "10-image Batch Queue unlocked",
      "Card auto-billing coming soon",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    priceUsd: 49.0,
    priceCents: 4900,
    credits: 750,
    billing: "monthly",
    neverExpires: false,
    cryptoSupported: true,
    description: "750 credits for production teams. Pay 1 month at a time via crypto.",
    features: [
      "750 credits (1-month pass)",
      "Lowest monthly cost per Deep Clean",
      "10-image Batch Queue unlocked",
      "Card auto-billing coming soon",
    ],
  },
] as const;

export const SUPPORTED_MODEL_CHIPS = [
  "ChatGPT",
  "GPT Image",
  "Gemini",
  "Nano Banana",
  "Nano Banana Pro",
  "Imagen",
  "Veo",
] as const;

export function getPackById(id: string): PricingPack | undefined {
  return PRICING_PACKS.find((p) => p.id === id);
}

export function calculateTextCredits(wordCount: number): number {
  if (wordCount <= 0) return 0;
  return Math.ceil(wordCount / 500) * CREDIT_COSTS.text_per_500_words;
}
