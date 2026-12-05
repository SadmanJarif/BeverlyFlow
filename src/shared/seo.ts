import { BRAND } from "./config";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SeoPageConfig {
  path: string;
  title: string;
  description: string;
  h1: string;
  subhead: string;
  defaultToolTab: "scan" | "metadata" | "logo_remove" | "deep_clean" | "text";
  highlights: string[];
  faqs: FaqItem[];
  relatedLinks: { path: string; label: string }[];
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "Does BeverlyFlow guarantee invisible watermarks like SynthID become undetectable?",
    answer:
      "No tool can honestly guarantee 100% undetectability across future detectors. BeverlyFlow's Deep Clean runs a light image-to-image regeneration pass that disrupts statistical invisible watermarks while preserving visual fidelity, alongside full C2PA, EXIF, and XMP stripping and visible logo removal.",
  },
  {
    question: "Is Metadata Strip really free with zero quality loss?",
    answer:
      "Yes. Metadata Strip runs 100% inside your browser by redrawing the image pixels onto a fresh HTML5 canvas and exporting clean PNG or high-quality JPG (95%). No server round-trip is required, and you get 3 free strips per day per IP with no account needed.",
  },
  {
    question: "How does BeverlyFlow handle privacy and uploaded images?",
    answer:
      "Uploaded files are stored in a private Cloudflare R2 bucket that is never publicly accessible. Downloads are served only through short-lived HMAC-signed URLs from our Worker, you can click Delete Now anytime in your Dashboard, and an automated hourly Cron Trigger permanently purges all files after 24 hours.",
  },
  {
    question: "How do free credits and daily refills work?",
    answer:
      "Every new account receives 5 free credits immediately upon sign-up, plus a free daily refill of 1 credit each day you visit. Metadata stripping costs 0 credits, Visible Logo Remove costs 1 credit, Deep Clean costs 3 credits, and AI Text Rewrite costs 1 credit per 500 words.",
  },
  {
    question: "What content is allowed under BeverlyFlow's Acceptable Use Policy?",
    answer:
      "You must own or have legal rights to every image or text you process. BeverlyFlow strictly prohibits fraud, impersonation, non-consensual deepfakes, copyright infringement, or evading legally mandated AI disclosure obligations.",
  },
];

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  "/": {
    path: "/",
    title: "BeverlyFlow — Clean Your AI Images in Seconds",
    description:
      "Strip C2PA, EXIF, and XMP AI metadata, remove visible Gemini & Nano Banana sparkle watermarks, and run light AI regeneration to disrupt invisible watermarks. Files auto-deleted in 24h.",
    h1: "Clean your AI images in seconds",
    subhead:
      "Inspect AI provenance tags, strip C2PA/EXIF/XMP metadata in your browser, erase corner sparkle logos, and run light AI regeneration that disrupts invisible watermarks—privately on Cloudflare.",
    defaultToolTab: "scan",
    highlights: [
      "Files auto-deleted in 24h",
      "Zero quality loss on metadata strip",
      "Private signed delivery",
    ],
    faqs: HOME_FAQS,
    relatedLinks: [
      { path: "/gemini-watermark-remover", label: "Gemini Watermark Remover" },
      { path: "/nano-banana-watermark-remover", label: "Nano Banana Watermark Remover" },
      { path: "/c2pa-metadata-remover", label: "C2PA Metadata Remover" },
      { path: "/ai-image-metadata-remover", label: "AI Image Metadata Remover" },
      { path: "/chatgpt-image-metadata", label: "ChatGPT Image Metadata Remover" },
      { path: "/ai-text-rewriter", label: "AI Text Rewriter" },
    ],
  },
  "/gemini-watermark-remover": {
    path: "/gemini-watermark-remover",
    title: "Gemini Watermark Remover — Remove Sparkle & AI Metadata | BeverlyFlow",
    description:
      "Remove the visible bottom-right Gemini sparkle watermark, strip 'Made with Google AI' metadata, and run a light regeneration pass that disrupts invisible SynthID signals.",
    h1: "Remove Gemini sparkle watermarks & AI metadata",
    subhead:
      "Automatically mask and cleanly inpaint the bottom-right Gemini star icon, strip Google AI XMP/C2PA tags, and optionally run a low-strength regeneration pass to disrupt invisible watermarks.",
    defaultToolTab: "logo_remove",
    highlights: [
      "Auto-targets bottom-right Gemini sparkle",
      "Adjustable mask size % + brush editor",
      "Strips 'Made with Google AI' tags",
    ],
    faqs: [
      {
        question: "How does BeverlyFlow remove the Gemini bottom-right sparkle icon?",
        answer:
          "Our Visible Logo Remove tool automatically positions an adjustable mask over the bottom-right sparkle region (default 12% size, customizable with a slider and precision brush), then uses Cloudflare Workers AI inpainting to reconstruct the underlying background seamlessly.",
      },
      {
        question: "Does removing the visible sparkle also address SynthID?",
        answer:
          "No—erasing the visible corner sparkle only cleans the corner pixels. If you also want to disrupt invisible watermarks such as SynthID, use Deep Clean, which adds a light low-strength AI regeneration pass across the image. Note that Deep Clean disrupts invisible signals rather than claiming guaranteed undetectability.",
      },
      {
        question: "Will my Gemini image keep its original resolution?",
        answer:
          "Yes. Visible Logo Remove composites the repaired corner cleanly onto your full-resolution original, and Deep Clean upscales outputs back to your original image dimensions while preserving aspect ratio.",
      },
    ],
    relatedLinks: [
      { path: "/nano-banana-watermark-remover", label: "Nano Banana Watermark Remover" },
      { path: "/c2pa-metadata-remover", label: "C2PA Metadata Remover" },
      { path: "/ai-image-metadata-remover", label: "AI Image Metadata Remover" },
      { path: "/chatgpt-image-metadata", label: "ChatGPT Image Metadata" },
    ],
  },
  "/nano-banana-watermark-remover": {
    path: "/nano-banana-watermark-remover",
    title: "Nano Banana Watermark Remover — Clean Sparkle & SynthID | BeverlyFlow",
    description:
      "Clean Nano Banana / Gemini Flash Image exports in seconds. Erase the bottom-right sparkle badge, strip Google AI metadata, and run light regeneration to disrupt invisible watermarks.",
    h1: "Nano Banana watermark & metadata cleaner",
    subhead:
      "Built specifically for Nano Banana / Gemini image outputs: detect the bottom-right sparkle badge, refine the mask with a brush, strip embedded Google AI metadata, and export clean PNG or JPG.",
    defaultToolTab: "logo_remove",
    highlights: [
      "One-click bottom-right sparkle mask",
      "Preserves original aspect ratio & sharpness",
      "Private 24h auto-purge on Cloudflare R2",
    ],
    faqs: [
      {
        question: "Why do Nano Banana images have both a sparkle logo and metadata?",
        answer:
          "Google's Nano Banana / Gemini image pipeline embeds a visible four-point sparkle in the bottom-right corner, IPTC/XMP 'Made with Google AI' metadata, and statistical SynthID pixel patterns. BeverlyFlow's scanner flags each layer so you can choose Metadata Strip, Logo Remove, or Deep Clean.",
      },
      {
        question: "Can I refine the automatic corner mask if the sparkle is larger or smaller?",
        answer:
          "Yes. Use the Mask Size % slider (5%–30%) to resize the automatic bottom-right region, then paint or erase directly on the canvas before running inpainting.",
      },
      {
        question: "How many Nano Banana images can I clean for free?",
        answer:
          "You can run up to 3 browser-side metadata strips per day with no login, and signed-in accounts start with 5 free credits plus 1 free daily credit refill.",
      },
    ],
    relatedLinks: [
      { path: "/gemini-watermark-remover", label: "Gemini Watermark Remover" },
      { path: "/c2pa-metadata-remover", label: "C2PA Metadata Remover" },
      { path: "/ai-image-metadata-remover", label: "AI Image Metadata Remover" },
      { path: "/ai-text-rewriter", label: "AI Text Rewriter" },
    ],
  },
  "/c2pa-metadata-remover": {
    path: "/c2pa-metadata-remover",
    title: "C2PA Metadata Remover — Strip Content Credentials Free | BeverlyFlow",
    description:
      "Inspect and strip C2PA Content Credentials (JUMBF manifests), IPTC DigitalSourceType, EXIF, and XMP tags directly in your browser with zero quality loss.",
    h1: "Strip C2PA Content Credentials in your browser",
    subhead:
      "Detect embedded JUMBF / C2PA manifests from ChatGPT, Gemini, Firefly, and Midjourney, then remove every provenance block locally by re-encoding clean PNG or 95% JPG pixels.",
    defaultToolTab: "metadata",
    highlights: [
      "Instant JUMBF / C2PA binary detector",
      "100% browser-side canvas re-encoding",
      "3 free strips/day without signing up",
    ],
    faqs: [
      {
        question: "What is C2PA metadata in AI-generated images?",
        answer:
          "C2PA (Coalition for Content Provenance and Authenticity) embeds cryptographic JUMBF manifests inside PNG, JPEG, and WebP containers recording which AI tool generated or edited the asset. BeverlyFlow's scanner parses those binary segments and shows you every detected claim.",
      },
      {
        question: "How does BeverlyFlow remove C2PA manifests without uploading my file?",
        answer:
          "In Metadata Strip mode, your browser decodes only the visible RGBA pixel buffer onto a fresh canvas and encodes a brand-new PNG or JPG (quality 95). All JUMBF boxes, XMP packets, EXIF headers, and PNG tEXt/iTXt chunks are discarded automatically.",
      },
      {
        question: "When should I avoid stripping C2PA credentials?",
        answer:
          "Per our Acceptable Use Policy, never strip provenance metadata to commit fraud, impersonate people, distribute deceptive deepfakes, or evade legal or platform disclosure requirements.",
      },
    ],
    relatedLinks: [
      { path: "/ai-image-metadata-remover", label: "AI Image Metadata Remover" },
      { path: "/chatgpt-image-metadata", label: "ChatGPT Image Metadata" },
      { path: "/gemini-watermark-remover", label: "Gemini Watermark Remover" },
      { path: "/nano-banana-watermark-remover", label: "Nano Banana Watermark Remover" },
    ],
  },
  "/ai-image-metadata-remover": {
    path: "/ai-image-metadata-remover",
    title: "AI Image Metadata Remover — Clean EXIF, XMP & PNG Prompts | BeverlyFlow",
    description:
      "Free online AI image metadata scanner and remover. Strip Stable Diffusion prompts, ComfyUI workflows, EXIF camera tags, XMP, and C2PA manifests locally in seconds.",
    h1: "Remove EXIF, XMP & AI prompt metadata instantly",
    subhead:
      "Scan PNG, JPEG, and WebP files for hidden prompts, workflow graphs, C2PA claims, and generator tags—then strip every metadata header cleanly with zero server upload.",
    defaultToolTab: "metadata",
    highlights: [
      "Detects ComfyUI, A1111, Midjourney, OpenAI & Google tags",
      "Exports clean PNG or JPG (quality 95)",
      "Re-scans output to confirm 0 metadata tags",
    ],
    faqs: [
      {
        question: "Which AI metadata formats does the scanner detect?",
        answer:
          "BeverlyFlow inspects C2PA/JUMBF boxes, EXIF IFD tags, Adobe XMP XML packets, IPTC DigitalSourceType (`trainedAlgorithmicMedia`), PNG tEXt/iTXt/zTXt chunks (such as Stable Diffusion `parameters` and ComfyUI `workflow`/`prompt` JSON), and JPEG comment blocks.",
      },
      {
        question: "Does stripping metadata compress or blur my image?",
        answer:
          "If you export as PNG, pixel output is lossless. If you export as JPG, we encode at quality 95% for virtually indistinguishable visual fidelity and smaller file size.",
      },
      {
        question: "Can I clean up to 10 images at once?",
        answer:
          "Yes—paid credit packs and monthly plans unlock our 10-image Batch Queue for sequential automated cleaning with per-file progress and downloads.",
      },
    ],
    relatedLinks: [
      { path: "/c2pa-metadata-remover", label: "C2PA Metadata Remover" },
      { path: "/chatgpt-image-metadata", label: "ChatGPT Image Metadata" },
      { path: "/gemini-watermark-remover", label: "Gemini Watermark Remover" },
      { path: "/ai-text-rewriter", label: "AI Text Rewriter" },
    ],
  },
  "/chatgpt-image-metadata": {
    path: "/chatgpt-image-metadata",
    title: "ChatGPT & DALL·E Image Metadata Remover — Clean C2PA Tags | BeverlyFlow",
    description:
      "Detect and strip OpenAI / ChatGPT / GPT-Image-1 / DALL·E C2PA Content Credentials and EXIF/XMP tags in one click directly in your browser.",
    h1: "Clean ChatGPT & OpenAI image metadata",
    subhead:
      "Images exported from ChatGPT and DALL·E include signed C2PA manifests identifying OpenAI's generator. Scan what's embedded and strip all headers cleanly in seconds.",
    defaultToolTab: "scan",
    highlights: [
      "Flags OpenAI & ChatGPT C2PA manifests",
      "Free browser-only metadata removal",
      "Optional Deep Clean regeneration pass",
    ],
    faqs: [
      {
        question: "What metadata does ChatGPT add to generated images?",
        answer:
          "ChatGPT (GPT-Image-1 / DALL·E 3) embeds a C2PA JUMBF manifest containing OpenAI's claim generator string, creation action assertions, and `trainedAlgorithmicMedia` digital source classification.",
      },
      {
        question: "How do I check if my ChatGPT image still has metadata?",
        answer:
          "Drop the image into the Free Scan box above—no login required. BeverlyFlow immediately displays whether C2PA, EXIF, or XMP tags are present and lets you strip them in one click.",
      },
      {
        question: "Are my ChatGPT images stored on your servers during a metadata strip?",
        answer:
          "No. Metadata stripping runs exclusively in your browser's canvas engine. Files are only uploaded to private 24h Cloudflare R2 storage if you explicitly run AI Logo Remove or Deep Clean.",
      },
    ],
    relatedLinks: [
      { path: "/c2pa-metadata-remover", label: "C2PA Metadata Remover" },
      { path: "/ai-image-metadata-remover", label: "AI Image Metadata Remover" },
      { path: "/gemini-watermark-remover", label: "Gemini Watermark Remover" },
      { path: "/ai-text-rewriter", label: "AI Text Rewriter" },
    ],
  },
  "/ai-text-rewriter": {
    path: "/ai-text-rewriter",
    title: "AI Text Rewriter — Natural Sentence-by-Sentence Humanizer | BeverlyFlow",
    description:
      "Rewrite stiff AI drafts sentence by sentence into natural, clear human prose while keeping your exact meaning. Side-by-side diff view, up to 2,000 words.",
    h1: "Rewrite AI drafts into clear, natural prose",
    subhead:
      "Paste up to 2,000 words and polish sentence by sentence while preserving meaning, facts, and structure—complete with word-level diff view and transparent credit pricing.",
    defaultToolTab: "text",
    highlights: [
      "Sentence-by-sentence meaning preservation",
      "Interactive word-level diff view",
      "1 credit per 500 words (up to 2,000 words)",
    ],
    faqs: [
      {
        question: "How does BeverlyFlow's AI Text Rewriter work?",
        answer:
          "We segment your draft into sentences and rewrite them with natural cadence, varied sentence length, and plain vocabulary—removing robotic filler phrases without inventing facts or altering your intended meaning.",
      },
      {
        question: "What AI models power the text rewriter?",
        answer:
          "BeverlyFlow routes text rewrites through NVIDIA Nemotron on OpenRouter when configured, with automatic zero-downtime fallback to Cloudflare Workers AI Llama 3.1 Instruct whenever OpenRouter is rate-limited or not configured.",
      },
      {
        question: "How many credits does text rewriting cost?",
        answer:
          "Text rewriting costs 1 credit per 500 words (rounded up), up to 2,000 words per request (4 credits max). New accounts start with 5 free credits plus 1 free credit daily.",
      },
    ],
    relatedLinks: [
      { path: "/gemini-watermark-remover", label: "Gemini Watermark Remover" },
      { path: "/c2pa-metadata-remover", label: "C2PA Metadata Remover" },
      { path: "/ai-image-metadata-remover", label: "AI Image Metadata Remover" },
      { path: "/pricing", label: "View Credit Packs" },
    ],
  },
};

export const SEO_LANDING_PATHS = [
  "/gemini-watermark-remover",
  "/nano-banana-watermark-remover",
  "/c2pa-metadata-remover",
  "/ai-image-metadata-remover",
  "/ai-text-rewriter",
  "/chatgpt-image-metadata",
] as const;

export function buildFaqJsonLd(config: SeoPageConfig): string {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: `${BRAND.name} — ${config.h1}`,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Web",
        url: `${BRAND.url}${config.path === "/" ? "" : config.path}`,
        description: config.description,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: config.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
  return JSON.stringify(graph);
}
