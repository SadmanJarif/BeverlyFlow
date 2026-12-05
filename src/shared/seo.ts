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
  highlight?: string;
  eyebrow?: string;
  subhead: string;
  mediaTabs?: ("image" | "video" | "audio")[];
  c2paFirst?: boolean;
  faqs: FaqItem[];
  relatedLinks: { path: string; label: string; desc: string }[];
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "Is watermark removal guaranteed to pass every detector?",
    answer:
      "No. BeverlyFlow uses diffusion-based regeneration and real C2PA/XMP/EXIF stripping to disrupt SynthID-class signals and remove container credentials. Because invisible watermarks are engineered for robustness and detection models evolve, removal is never guaranteed. Always keep your original file and verify outputs with the tools you rely on.",
  },
  {
    question: "Does Google Gemini embed invisible SynthID watermarks?",
    answer:
      "Yes. Gemini, Imagen, and Nano Banana pipelines can embed both C2PA/XMP metadata and imperceptible SynthID pixel patterns. Simple re-saves or crops remove file headers, whereas disrupting pixel-level patterns requires re-synthesizing image textures.",
  },
  {
    question: "How does BeverlyFlow clean images?",
    answer:
      "First, BeverlyFlow scans your file locally in the browser for real C2PA JUMBF boxes, XMP packets, EXIF headers, and corner sparkle marks. Metadata stripping happens 100% in your browser. When you run a full cleaning pass, BeverlyFlow combines mask-respecting logo inpainting with a low-strength Cloudflare Workers AI diffusion pass to disrupt invisible signals while keeping your composition intact.",
  },
  {
    question: "What formats and file sizes are supported?",
    answer:
      "Images: JPEG, PNG, and WebP up to 50 MB (animated PNG and animated WebP are rejected because cleaning would flatten animation). PNG inputs export as lossless PNG. Videos: MP4, MOV, and WebM up to 100 MB cleaned locally in your browser via FFmpeg WebAssembly.",
  },
  {
    question: "How many free credits do new accounts receive?",
    answer:
      "Every new BeverlyFlow account starts with 3 free credits—no credit card required—plus 1 free daily refill credit on subsequent days. Browser-side scanning and C2PA metadata stripping are free (up to 3 anonymous strips per day per IP, or unlimited when signed in).",
  },
  {
    question: "How do credits work across the website, REST API, and MCP server?",
    answer:
      "On the website, visible logo removal costs 1 credit, Deep Clean costs 3 credits, and browser-local video cleaning uses 10 credits per clip (up to 60s 1080p on paid plans). Paid image passes on the REST API and MCP server use 5 credits per image. Failed removals automatically refund their credits.",
  },
  {
    question: "Will diffusion regeneration change my image quality?",
    answer:
      "Browser-side C2PA and metadata stripping preserves your visible pixels cleanly (lossless PNG for PNG inputs). Diffusion regeneration re-synthesizes fine pixel micro-textures at low strength by default so framing, subject, and palette stay faithful, though tiny surface differences can appear at high zoom.",
  },
  {
    question: "Are my files uploaded during the initial scan?",
    answer:
      "No. Credential inspection (C2PA/XMP/EXIF) and corner sparkle checks run locally in your browser before any upload occurs. Files are only sent to BeverlyFlow's private Worker storage when you start a server-side cleaning pass.",
  },
  {
    question: "How long are processed files kept?",
    answer:
      "Website jobs auto-delete after 24 hours via an hourly Cloudflare Cron Trigger, and API/MCP results are kept for up to 7 days. Every download uses a short-lived signed URL, and you can delete your account and files anytime from Account settings.",
  },
  {
    question: "Can I clean multiple images in one batch?",
    answer:
      "Yes. Drop or select up to 10 images at once (200 MB batch cap). BeverlyFlow processes them sequentially, lets you download each file individually, or bundles the entire batch into a single ZIP archive.",
  },
  {
    question: "What payment methods does BeverlyFlow accept?",
    answer:
      "BeverlyFlow accepts cryptocurrency payments live through NOWPayments (BTC, ETH, USDT, USDC, SOL, LTC, and 150+ coins), including $1 one-day plan trials and monthly/yearly subscriptions. Credits unlock automatically on payment confirmation.",
  },
  {
    question: "What is your refund policy?",
    answer:
      "Failed jobs refund their credits automatically. For plan trials or unused billing periods, you can request a refund within 3 days by emailing sadmanmubassir@gmail.com—see our Refund Policy for details.",
  },
  {
    question: "What is the difference between SynthID and C2PA?",
    answer:
      "C2PA Content Credentials are signed metadata manifests stored inside file headers (such as PNG caBX or JPEG APP11 JUMBF boxes). SynthID embeds statistical patterns directly across pixel frequencies. Stripping C2PA removes provenance headers; disrupting SynthID requires pixel regeneration.",
  },
  {
    question: "Is watermark removal legal?",
    answer:
      "Legality depends on your jurisdiction, platform terms, and intended use. You must own or hold rights to every file you process. Never use BeverlyFlow for fraud, impersonation, non-consensual deepfakes, or evading legally mandated AI disclosures.",
  },
  {
    question: "Can I undo a removal?",
    answer:
      "Cleaning produces a new output file and never modifies the file on your device. Because pixel regeneration cannot be reversed on the cleaned copy, always retain your original export.",
  },
  {
    question: "Does BeverlyFlow work with Claude Code, Codex, and Cursor?",
    answer:
      "Yes. Connect our remote Streamable-HTTP MCP server at https://beverlyflow.xyz/api/mcp with a personal bf_ API key from your Account page, or call our REST API at /api/v1 directly.",
  },
];

export const TOOL_LANDING_LINKS = [
  {
    path: "/",
    label: "SynthID & Watermark Remover",
    desc: "Scan C2PA, remove corner logos, and disrupt invisible pixel watermarks.",
  },
  {
    path: "/humanize-ai-image",
    label: "AI Image Humanizer",
    desc: "Clean hidden metadata and re-synthesize overly synthetic AI textures.",
  },
  {
    path: "/remove-ai-info-from-instagram-post",
    label: "Remove AI Info from Instagram Post",
    desc: "Inspect and strip C2PA & EXIF tags before publishing Instagram feed posts.",
  },
  {
    path: "/remove-ai-info-from-instagram-story",
    label: "Remove AI Info from Instagram Story",
    desc: "Clear hidden AI provenance headers before uploading Instagram Stories.",
  },
  {
    path: "/remove-ai-info-from-instagram-reels",
    label: "Remove AI Info from Instagram Reels",
    desc: "Inspect Reels covers, clips, and audio for embedded AI metadata.",
  },
  {
    path: "/remove-ai-generated-content-from-tiktok",
    label: "Remove AI Generated Content from TikTok",
    desc: "Strip C2PA Content Credentials and metadata before posting to TikTok.",
  },
];

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  "/": {
    path: "/",
    title: "BeverlyFlow — Clean Hidden AI Watermarks & C2PA Metadata",
    description:
      "Inspect files in your browser, strip C2PA Content Credentials and XMP/EXIF headers, remove visible corner sparkles, and run diffusion regeneration to disrupt SynthID-class signals.",
    eyebrow: "BeverlyFlow Watermark Cleaner",
    h1: "Stop Platforms Flagging Your AI Images & Videos",
    subhead:
      "Strip C2PA Content Credentials in your browser and run low-strength diffusion regeneration to disrupt invisible AI watermarks like SynthID before publishing.",
    mediaTabs: ["image", "video", "audio"],
    faqs: HOME_FAQS,
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/pricing": {
    path: "/pricing",
    title: "Plans & Pricing | BeverlyFlow",
    description:
      "Start with 3 free credits—no card needed. Try Starter ($9/mo) or Grow ($19/mo) for $1 via NOWPayments crypto, or scale up to 4,000 credits/month.",
    h1: "Stop getting flagged as AI content.",
    highlight: "AI content.",
    eyebrow: "Pricing",
    subhead:
      "Every new account gets 3 free credits. Upgrade with a $1 one-day trial via NOWPayments crypto when you need ongoing removals, API, or MCP access.",
    faqs: [
      {
        question: "What is included for free?",
        answer:
          "Every new account receives 3 free credits on signup (no card needed) plus 1 free daily refill credit on subsequent days. Browser-side scanning and C2PA metadata stripping are free.",
      },
      {
        question: "How does the $1 one-day trial work?",
        answer:
          "Click any plan to generate a $1 NOWPayments crypto invoice. Once confirmed, your workspace unlocks that plan's credits and priority processing with zero automatic card rebilling.",
      },
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept 150+ cryptocurrencies live via NOWPayments (BTC, ETH, USDT, USDC, SOL, LTC, and more) with verified HMAC-SHA512 webhooks and automatic credit fulfillment.",
      },
      {
        question: "Is there a refund policy?",
        answer:
          "Failed removals automatically refund their credits. Unused plan purchases can be reviewed within 3 days—email sadmanmubassir@gmail.com.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/login": {
    path: "/login",
    title: "Sign in | BeverlyFlow",
    description:
      "Sign in to BeverlyFlow with a 6-digit email verification code. Every new account starts with 3 free credits.",
    h1: "Clean AI watermarks & metadata",
    subhead:
      "Sign in with a 6-digit email code to access your 3 free credits, download cleaned files, and manage API keys.",
    faqs: [],
    relatedLinks: [],
  },
  "/mcp": {
    path: "/mcp",
    title: "MCP Server & REST API | BeverlyFlow",
    description:
      "Connect BeverlyFlow's remote Streamable-HTTP MCP server in Claude Code, Codex, and Cursor, or automate watermark cleaning with the /api/v1 REST API.",
    h1: "Clean AI watermarks from inside Claude Code.",
    subhead:
      "Ask your coding agent to clean an image, audio clip, or video file via MCP—or call our REST API directly with a bf_ key.",
    faqs: [
      {
        question: "Which AI coding assistants work with BeverlyFlow MCP?",
        answer:
          "Claude Code, OpenAI Codex CLI, Cursor, and any MCP host that supports Streamable HTTP and can run curl commands to upload local files.",
      },
      {
        question: "Can my agent spend credits without confirmation?",
        answer:
          "No. Only remove_watermark charges credits, and MCP clients prompt you for approval before running it. Read-only tools like get_account and list_removals cost 0 credits.",
      },
      {
        question: "How do I authenticate with the MCP server?",
        answer:
          "Create a personal bf_ API key on your Account page (/dashboard#api-keys) and pass it as Authorization: Bearer bf_<key>.",
      },
      {
        question: "How long are API and MCP results stored?",
        answer:
          "Finished files remain downloadable for 7 days. Signed download links returned by get_removal stay valid for 1 hour—call get_removal again anytime within 7 days for a fresh link.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/docs": {
    path: "/docs",
    title: "API Reference | BeverlyFlow",
    description:
      "Interactive OpenAPI 3.1 documentation for BeverlyFlow REST API v1 (/api/v1) and MCP server (/api/mcp).",
    h1: "BeverlyFlow API Reference",
    subhead: "Interactive OpenAPI 3.1 reference for /api/v1 endpoints.",
    faqs: [],
    relatedLinks: [],
  },
  "/humanize-ai-image": {
    path: "/humanize-ai-image",
    title: "AI Image Humanizer — Clean Metadata & Disrupt Watermarks | BeverlyFlow",
    description:
      "Strip C2PA Content Credentials, remove corner sparkles, and run low-strength diffusion regeneration so your AI images read cleanly across platforms.",
    eyebrow: "AI Image Humanizer",
    h1: "Clear the AI image watermark",
    highlight: "AI image watermark",
    subhead:
      "Inspect embedded C2PA and XMP headers in your browser, strip container tags losslessly, and run a subtle diffusion pass to disrupt SynthID-class signals.",
    mediaTabs: ["image"],
    faqs: HOME_FAQS.slice(0, 8),
    relatedLinks: TOOL_LANDING_LINKS.filter((l) => l.path !== "/humanize-ai-image"),
  },
  "/remove-ai-info-from-instagram-post": {
    path: "/remove-ai-info-from-instagram-post",
    title: "How to Remove AI Info From an Instagram Post | BeverlyFlow",
    description:
      "Check your image for C2PA Content Credentials, IPTC DigitalSourceType, and EXIF/XMP tags that trigger Instagram's AI Info label, and strip them before posting.",
    eyebrow: "Instagram AI Info Cleaner · Image & Video",
    h1: "How to remove AI Info from an Instagram post",
    highlight: "AI Info",
    subhead:
      "Instagram scans uploads for C2PA manifests, IPTC trainedAlgorithmicMedia tags, and embedded AI headers. Inspect what's in your file locally and strip it cleanly before you post.",
    mediaTabs: ["image", "video"],
    c2paFirst: true,
    faqs: [
      {
        question: "Why did Instagram add an 'AI Info' label to my photo?",
        answer:
          "Meta reads industry-standard C2PA Content Credentials and IPTC DigitalSourceType metadata (for example from Photoshop Generative Fill, Lightroom AI Denoise, ChatGPT, or Gemini). Even minor AI edits can write these tags into the exported file.",
      },
      {
        question: "Can I turn off the AI Info label after posting on Instagram?",
        answer:
          "Instagram does not offer a simple toggle to remove an automatically detected AI Info tag after upload. The reliable workflow is inspecting and cleaning metadata before publishing.",
      },
      {
        question: "Does browser metadata stripping lower image sharpness?",
        answer:
          "No. For PNG files, BeverlyFlow exports a clean lossless PNG; for JPEG files, it exports at 95% quality with all C2PA, XMP, and EXIF blocks removed.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS.filter(
      (l) => l.path !== "/remove-ai-info-from-instagram-post"
    ),
  },
  "/remove-ai-info-from-instagram-story": {
    path: "/remove-ai-info-from-instagram-story",
    title: "Remove AI Info From an Instagram Story Before Sharing | BeverlyFlow",
    description:
      "Strip C2PA Content Credentials and hidden AI metadata from your vertical images before posting to Instagram Stories.",
    eyebrow: "Instagram Story Cleaner · Image & Video",
    h1: "Remove AI Info from an Instagram Story before sharing",
    highlight: "AI Info",
    subhead:
      "Check vertical exports for C2PA manifests and XMP tags right in your browser, strip container metadata free, and optionally run a diffusion pass for invisible watermarks.",
    mediaTabs: ["image", "video"],
    c2paFirst: true,
    faqs: [
      {
        question: "Why do Instagram Stories get flagged as AI Info?",
        answer:
          "Exports from AI editors, mobile generative erase tools, and Gemini/ChatGPT carry C2PA or IPTC metadata that Instagram inspects on Story upload.",
      },
      {
        question: "Will cleaning preserve my 9:16 Story aspect ratio?",
        answer:
          "Yes. BeverlyFlow preserves your exact dimensions and aspect ratio on both metadata stripping and full cleaning passes.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS.filter(
      (l) => l.path !== "/remove-ai-info-from-instagram-story"
    ),
  },
  "/remove-ai-info-from-instagram-reels": {
    path: "/remove-ai-info-from-instagram-reels",
    title: "Remove AI Info From Instagram Reels Before Uploading | BeverlyFlow",
    description:
      "Inspect Instagram Reels covers, clips, and audio for C2PA Content Credentials and hidden AI provenance tags before publishing.",
    eyebrow: "Instagram Reels Cleaner · Image, Video & Audio",
    h1: "Remove AI Info from Instagram Reels before posting",
    highlight: "AI Info",
    subhead:
      "Inspect Reels thumbnails and media for C2PA and XMP tags in your browser, strip metadata locally, and clean AI cover frames cleanly.",
    mediaTabs: ["image", "video", "audio"],
    c2paFirst: true,
    faqs: [
      {
        question: "Can a Reels cover thumbnail trigger the AI Info label?",
        answer:
          "Yes. Even if your video footage is camera-shot, an AI-edited cover frame carrying C2PA or Generative Fill metadata can cause the Reel to receive an AI Info label.",
      },
      {
        question: "How many credits do Reels assets use?",
        answer:
          "Scanning and browser C2PA stripping are free. Paid image passes use 3–5 credits, audio uses 5 credits per started minute, and video uses 15 credits per started second.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS.filter(
      (l) => l.path !== "/remove-ai-info-from-instagram-reels"
    ),
  },
  "/remove-ai-generated-content-from-tiktok": {
    path: "/remove-ai-generated-content-from-tiktok",
    title: "Remove AI Generated Content Signals From TikTok Uploads | BeverlyFlow",
    description:
      "Inspect and strip C2PA Content Credentials and AI metadata before uploading images or clips to TikTok.",
    eyebrow: "TikTok AI Signal Cleaner · Image & Video",
    h1: "Remove AI generated content signals from TikTok uploads",
    highlight: "AI generated content",
    subhead:
      "TikTok reads C2PA Content Credentials automatically to apply AI-generated labels. Scan your file locally, strip provenance headers, and run a pixel pass when needed.",
    mediaTabs: ["image", "video"],
    c2paFirst: true,
    faqs: [
      {
        question: "How does TikTok detect AI-generated uploads?",
        answer:
          "TikTok is a C2PA member and automatically reads signed Content Credentials attached by tools like OpenAI, Adobe, and Google, alongside platform-side visual and watermark checks.",
      },
      {
        question: "Does BeverlyFlow guarantee TikTok won't label my post?",
        answer:
          "No. Stripping C2PA removes metadata-based triggers, and diffusion regeneration disrupts pixel-level watermarks, but platform classifiers can still evaluate visual style independently. Follow TikTok's disclosure policies.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS.filter(
      (l) => l.path !== "/remove-ai-generated-content-from-tiktok"
    ),
  },
  "/blog": {
    path: "/blog",
    title: "BeverlyFlow Blog — Guides on AI Info Labels, C2PA & SynthID",
    description:
      "Practical technical guides explaining how C2PA Content Credentials, EXIF/XMP headers, and invisible SynthID watermarks work across social platforms.",
    eyebrow: "BeverlyFlow Blog",
    h1: "Guides for AI Info labels and hidden provenance signals",
    subhead:
      "Clear, honest breakdowns of how platforms read C2PA metadata, why labels appear on edited photos, and what cleaning can and cannot do.",
    faqs: [],
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/blog/ai-info-labels-and-synthid-guide": {
    path: "/blog/ai-info-labels-and-synthid-guide",
    title: "What Does AI Info Mean on Instagram & TikTok? C2PA vs SynthID Guide | BeverlyFlow",
    description:
      "A clear technical guide to why Instagram and TikTok attach AI Info labels, how C2PA Content Credentials differ from SynthID, and how to inspect files before uploading.",
    eyebrow: "Guide · 6 min read",
    h1: "What Does AI Info Mean on Instagram & TikTok? C2PA vs SynthID Explained",
    subhead:
      "Why minor edits trigger AI labels, the exact binary chunks platforms inspect, and how to check your exports locally before publishing.",
    faqs: [],
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/terms": {
    path: "/terms",
    title: "Terms & Conditions | BeverlyFlow",
    description: "Terms and Conditions governing your use of BeverlyFlow (beverlyflow.xyz).",
    h1: "Terms & Conditions",
    subhead: "Last updated December 2026.",
    faqs: [],
    relatedLinks: [],
  },
  "/privacy-policy": {
    path: "/privacy-policy",
    title: "Privacy Policy | BeverlyFlow",
    description: "How BeverlyFlow handles browser scans, private temporary storage, and account data.",
    h1: "Privacy Policy",
    subhead: "Last updated December 2026.",
    faqs: [],
    relatedLinks: [],
  },
  "/refund-policy": {
    path: "/refund-policy",
    title: "Refund Policy | BeverlyFlow",
    description: "BeverlyFlow 3-day refund policy, $1 trial terms, and automatic failed-job credit refunds.",
    h1: "Refund Policy",
    subhead: "Last updated December 2026.",
    faqs: [],
    relatedLinks: [],
  },
  "/cancellation-policy": {
    path: "/cancellation-policy",
    title: "Cancellation Policy | BeverlyFlow",
    description: "How to cancel your BeverlyFlow plan or trial anytime from your Account page.",
    h1: "Cancellation Policy",
    subhead: "Last updated December 2026.",
    faqs: [],
    relatedLinks: [],
  },
  "/fulfillment-policy": {
    path: "/fulfillment-policy",
    title: "Fulfillment Policy | BeverlyFlow",
    description: "Instant digital delivery of BeverlyFlow credits, API access, and plan trials via NOWPayments.",
    h1: "Fulfillment Policy",
    subhead: "Last updated December 2026.",
    faqs: [],
    relatedLinks: [],
  },
  "/contact": {
    path: "/contact",
    title: "Contact BeverlyFlow | Support & Billing",
    description: "Contact BeverlyFlow support for billing, API/MCP questions, or account requests.",
    h1: "Contact BeverlyFlow",
    subhead: "Reach our support team directly or submit a message online.",
    faqs: [],
    relatedLinks: [],
  },
  "/ai-text-rewriter": {
    path: "/ai-text-rewriter",
    title: "AI Text Rewriter | BeverlyFlow",
    description: "Rewrite stiff AI-assisted drafts into clear, natural prose with side-by-side word diff on Cloudflare Workers AI.",
    h1: "AI Text Rewriter",
    subhead: "Natural prose rewrites with side-by-side diff.",
    faqs: [],
    relatedLinks: [],
  },
  "/signup": {
    path: "/signup",
    title: "Create Account | BeverlyFlow",
    description: "Create a free BeverlyFlow account and get 3 free credits with no credit card required.",
    h1: "Create your account",
    subhead: "Start with 3 free credits—no credit card required.",
    faqs: [],
    relatedLinks: [],
  },
  "/tools": {
    path: "/tools",
    title: "All AI Image Cleaning Tools | BeverlyFlow",
    description: "Explore all BeverlyFlow image tools: metadata remover, C2PA/EXIF inspector, Gemini sparkle remover, SynthID remover, AI-detection cleaner, resizer, PSNR/SSIM report, and batch ZIP.",
    h1: "All Tools",
    subhead: "Every image utility in one honest workflow.",
    faqs: [],
    relatedLinks: [],
  },
  "/developers": {
    path: "/developers",
    title: "REST API v1 & Developers | BeverlyFlow",
    description: "Idempotent REST API v1 for metadata stripping, Gemini sparkle cleanup, and SynthID disruption with scoped bf_ API keys.",
    h1: "BeverlyFlow REST API v1",
    subhead: "Clean images from any backend or CI pipeline.",
    faqs: [],
    relatedLinks: [],
  },
  "/forgot-password": {
    path: "/forgot-password",
    title: "Reset Password | BeverlyFlow",
    description: "Reset your BeverlyFlow account password or contact support for account recovery.",
    h1: "Reset your password",
    subhead: "Recover access to your BeverlyFlow account.",
    faqs: [],
    relatedLinks: [],
  },
};

export const TOOL_LANDING_PATHS = [
  "/humanize-ai-image",
  "/remove-ai-info-from-instagram-post",
  "/remove-ai-info-from-instagram-story",
  "/remove-ai-info-from-instagram-reels",
  "/remove-ai-generated-content-from-tiktok",
] as const;

export function buildFaqJsonLd(config: SeoPageConfig): string {
  const graph: Record<string, unknown>[] = [
    {
      "@type": "SoftwareApplication",
      name: `${BRAND.name} — ${config.h1}`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: `${BRAND.url}${config.path === "/" ? "" : config.path}`,
      description: config.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ];

  if (config.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: config.faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  if (config.path.startsWith("/blog/")) {
    graph.push({
      "@type": "BlogPosting",
      headline: config.h1,
      description: config.description,
      datePublished: "2026-12-05",
      dateModified: "2026-12-05",
      author: { "@type": "Organization", name: BRAND.name, url: BRAND.url },
      publisher: { "@type": "Organization", name: BRAND.name, url: BRAND.url },
      mainEntityOfPage: `${BRAND.url}${config.path}`,
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}
