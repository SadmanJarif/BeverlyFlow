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
    question: "Is invisible watermark (SynthID) removal guaranteed?",
    answer:
      "No. We disrupt SynthID-class signals; removal is not guaranteed. Invisible watermarks are designed to survive edits and detectors evolve over time. Always keep your original file and validate results with any detector you rely on.",
  },
  {
    question: "What is the difference between a visible logo, C2PA metadata, and SynthID?",
    answer:
      "A visible logo is the corner sparkle icon rendered into pixels (e.g. Gemini / Nano Banana). C2PA / EXIF / XMP are file-header provenance tags attached to the container. SynthID is an imperceptible statistical signal woven across the image's pixel and frequency structure. Each layer requires its own cleaning step.",
  },
  {
    question: "What image formats and sizes are supported?",
    answer:
      "BeverlyFlow supports PNG, JPEG/JPG, and WebP images up to 15 MB. You can drag and drop, click to browse, or paste directly from your clipboard (Ctrl+V / Cmd+V).",
  },
  {
    question: "Will cleaning reduce my image quality or resolution?",
    answer:
      "Browser-side Metadata Strip is 100% lossless in PNG (and 95% quality in JPG) with zero pixel degradation. Visible Logo Remove edits only the masked corner. Deep Clean uses a low-strength default pass and upscales outputs back to your exact original resolution while preserving aspect ratio.",
  },
  {
    question: "How much does a scan cost?",
    answer:
      "Scanning is always free with no login and no credit card needed. You see every detected layer (visible logo, C2PA/EXIF/XMP metadata, and SynthID-class risk) before spending a single credit. You pay only for the pixel pass.",
  },
  {
    question: "How many free credits do I get on signup?",
    answer:
      "Every new account starts with 3 free credits immediately—no credit card required—plus 1 free daily refill credit on subsequent days. Metadata stripping costs 0 credits, Visible Logo Remove costs 1 credit, Deep Clean costs 3 credits, and AI Text Rewrite costs 1 credit per 500 words.",
  },
  {
    question: "Do one-time credit packs expire?",
    answer:
      "No. Credits purchased in Starter ($4.99 / 25 cr), Plus ($14.99 / 120 cr), and Max ($49 / 500 cr) packs never expire. Monthly plans (Creator, Pro, Studio) can be billed one month at a time via crypto invoice with zero auto-renewal surprises.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept cryptocurrency payments live via NOWPayments (BTC, ETH, USDT, USDC, SOL, LTC, and 150+ coins) with instant automatic credit delivery on confirmation. Card subscriptions via Creem are coming soon.",
  },
  {
    question: "What is your refund policy?",
    answer:
      "If any paid processing job fails on our servers, your credits are automatically refunded to your balance immediately. Unused credit packs purchased within 7 days may be refunded on request—see our Refund Policy or email sadmanmubassir@gmail.com.",
  },
  {
    question: "Is watermark removal legal?",
    answer:
      "Legality depends on your jurisdiction, platform rules, and intended use. You may only process images you own or have rights to edit. Using BeverlyFlow for fraud, impersonation, non-consensual deepfakes, or evading legally mandated AI disclosures is strictly prohibited.",
  },
  {
    question: "Can I undo a clean or recover the original file?",
    answer:
      "Cleaning creates a brand-new output file and never modifies your local original. You cannot reverse a cleaned image back into the original watermarked file, so always keep a copy of your original.",
  },
  {
    question: "How does BeverlyFlow protect my privacy?",
    answer:
      "Browser Metadata Strip never uploads your pixels. Server-side AI jobs store files privately with short-lived HMAC-signed download URLs, you can click Delete Now anytime in Dashboard History, and an hourly cron automatically purges all stored files after 24 hours.",
  },
  {
    question: "Can I clean multiple AI images in a batch?",
    answer:
      "Yes. Any credit pack or monthly pass unlocks our 10-image Batch Queue so you can process up to 10 images sequentially with per-file progress and full-resolution PNG + JPG downloads.",
  },
  {
    question: "Does BeverlyFlow work on edited or heavily compressed images?",
    answer:
      "Yes, though best results come from uploading the original export straight from ChatGPT, Gemini, Nano Banana, Imagen, or Veo stills before social media re-compression.",
  },
  {
    question: "Is BeverlyFlow affiliated with Google or OpenAI?",
    answer:
      "No. BeverlyFlow is an independent software tool and is not affiliated with, endorsed by, or sponsored by Google, DeepMind, or OpenAI.",
  },
];

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  "/": {
    path: "/",
    title: "BeverlyFlow — Stop Platforms Flagging Your AI Images",
    description:
      "Free AI image scan for C2PA/EXIF/XMP metadata, visible Gemini/Nano Banana sparkles, and SynthID-class signals. Browser metadata strip, logo inpainting, and Deep Clean pixel pass.",
    h1: "Stop platforms flagging your AI images",
    subhead:
      "Scan any AI image free in seconds. Strip C2PA/EXIF/XMP metadata in your browser, erase visible corner sparkles, and run a low-strength pixel pass to disrupt SynthID-class signals.",
    defaultToolTab: "scan",
    highlights: [
      "Free scan — pay only for the pixel pass",
      "3 free credits on signup, no card",
      "Private 24h auto-delete",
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
