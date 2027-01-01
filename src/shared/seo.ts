import {
  BLOG_POSTS,
  getBlogOgImage,
  getBlogPostByPath,
  getBlogWordCount,
  stripInlineMarkdown,
} from "./blog";
import { BRAND, CREDIT_PACKS, PLANS } from "./config";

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
  lastmod?: string;
  canonicalPath?: string;
  ogImage?: string;
  breadcrumbs?: { name: string; path: string }[];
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
      "Yes. Drop or select up to 20 images at once (200 MB batch cap). BeverlyFlow processes them sequentially, lets you download each file individually, or bundles the entire batch into a single ZIP archive.",
  },
  {
    question: "What payment methods does BeverlyFlow accept?",
    answer:
      "BeverlyFlow accepts cryptocurrency payments live through NOWPayments (BTC, ETH, USDT, USDC, SOL, LTC, and 150+ coins), including $1 one-day plan trials and monthly/yearly subscriptions. Credits unlock automatically on payment confirmation.",
  },
  {
    question: "What is your refund policy?",
    answer:
      "Failed jobs refund their credits automatically. For plan trials or unused billing periods, you can request a refund within 3 days via the contact page at beverlyflow.xyz/contact—see our Refund Policy for details.",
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
    label: "Image Metadata Privacy Cleaner",
    desc: "Inspect C2PA, XMP and EXIF metadata in your own images and clean private tags before sharing.",
  },
  {
    path: "/humanize-ai-image",
    label: "Image Metadata & Texture Cleaner",
    desc: "Inspect embedded metadata and clean private tags in images you own.",
  },
  {
    path: "/remove-ai-info-from-instagram-post",
    label: "Check AI Metadata Before an Instagram Post",
    desc: "Inspect and strip C2PA & EXIF tags before publishing Instagram feed posts.",
  },
  {
    path: "/remove-ai-info-from-instagram-story",
    label: "Check AI Metadata Before an Instagram Story",
    desc: "Clear hidden AI provenance headers before uploading Instagram Stories.",
  },
  {
    path: "/remove-ai-info-from-instagram-reels",
    label: "Check AI Metadata Before Instagram Reels",
    desc: "Inspect Reels covers and video clips for embedded AI metadata.",
  },
  {
    path: "/remove-ai-generated-content-from-tiktok",
    label: "Check AI Metadata Before Posting to TikTok",
    desc: "Strip C2PA Content Credentials and metadata before posting to TikTok.",
  },
];

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  "/": {
    path: "/",
    title: "BeverlyFlow — AI Metadata Inspector & Privacy Cleaner for Your Own Files",
    description:
      "Inspect C2PA, XMP and EXIF metadata in your own files, free in your browser, and clean private metadata before sharing. Start with 3 free credits.",
    eyebrow: "BeverlyFlow Metadata Privacy Tools",
    h1: "Know and Control the Metadata in Your Own Files",
    subhead:
      "Check what C2PA, XMP and EXIF data your own images and videos carry, remove private metadata before sharing, and keep honest AI disclosure where platforms or law require it.",
    mediaTabs: ["image", "video"],
    faqs: HOME_FAQS,
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/pricing": {
    path: "/pricing",
    title: "Plans & Pricing | BeverlyFlow",
    description:
      "Start with 3 free credits—no card needed. $1 one-day trial, plans from $9/mo, or one-time credit packs from $4.90 (80 credits) with no subscription.",
    h1: "Simple pricing for metadata privacy tools.",
    highlight: "metadata privacy tools.",
    eyebrow: "Pricing",
    lastmod: "2026-12-23",
    subhead:
      "Every new account gets 3 free credits. Upgrade with a $1 one-day trial, a monthly plan, or a one-time credit pack with no subscription when you need ongoing removals, API, or MCP access.",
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
        question: "Can I buy credits without a subscription?",
        answer:
          "Yes. One-time credit packs cost $4.90 for 80 credits, $9.90 for 250 credits, or $19.90 for 600 credits. Pack credits stack on top of your balance, never expire, and work across the web app, REST API, and MCP server. Buy them from Dashboard → Billing after creating a free account.",
      },
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept 150+ cryptocurrencies live via NOWPayments (BTC, ETH, USDT, USDC, SOL, LTC, and more) with verified HMAC-SHA512 webhooks and automatic credit fulfillment.",
      },
      {
        question: "Is there a refund policy?",
        answer:
          "Failed removals automatically refund their credits. Unused plan purchases can be reviewed within 3 days via the contact page at beverlyflow.xyz/contact.",
      },
    ],
    relatedLinks: TOOL_LANDING_LINKS,
  },
  "/login": {
    path: "/login",
    title: "Sign in | BeverlyFlow",
    description:
      "Sign in to BeverlyFlow with a 6-digit email verification code. Every new account starts with 3 free credits.",
    h1: "Inspect and clean your file metadata",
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
    h1: "Inspect file metadata from inside Claude Code.",
    subhead:
      "Ask your coding agent to clean an image or video file via MCP—or call our REST API directly with a bf_ key.",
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
    title: "Image Metadata & Texture Cleaner | BeverlyFlow",
    description:
      "Strip C2PA Content Credentials, remove corner sparkles, and run low-strength diffusion regeneration so your AI images read cleanly across platforms.",
    eyebrow: "Image Metadata & Texture Cleaner",
    h1: "Inspect and clean metadata in your own image",
    highlight: "metadata in your own image",
    subhead:
      "Inspect embedded C2PA and XMP headers in your browser, strip container tags losslessly, and run a subtle diffusion pass to disrupt SynthID-class signals.",
    mediaTabs: ["image"],
    faqs: HOME_FAQS.slice(0, 8),
    relatedLinks: TOOL_LANDING_LINKS.filter((l) => l.path !== "/humanize-ai-image"),
  },
  "/remove-ai-info-from-instagram-post": {
    path: "/remove-ai-info-from-instagram-post",
    title: "Check AI Metadata Before Posting to Instagram | BeverlyFlow",
    description:
      "Check your image for C2PA Content Credentials, IPTC DigitalSourceType, and EXIF/XMP tags that trigger Instagram's AI Info label, and strip them before posting.",
    eyebrow: "Instagram AI Info Cleaner · Image & Video",
    h1: "Check AI metadata in your photo before posting to Instagram",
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
      {
        question: "How do I check AI metadata in my photo before posting to Instagram?",
        answer:
          "Scan the file first with the free metadata inspector, strip the C2PA/XMP/EXIF headers in your browser, then upload the cleaned export to Instagram. Cleaning before upload matters because Instagram reads the metadata at upload time and offers no toggle afterwards.",
      },
      {
        question: "Is it free to check and clean an Instagram photo?",
        answer:
          "Yes. Scanning and browser-side metadata stripping are free, and every new account gets 3 free credits plus 1 daily refill credit for paid passes like visible logo removal or Deep Clean.",
      },
      {
        question: "How much does it cost to clean one Instagram photo with BeverlyFlow?",
        answer:
          "Checking and stripping C2PA/XMP/EXIF metadata in your browser is free. A paid image pass uses 3-5 credits, so on the $4.90 one-time pack (80 credits, no subscription, credits never expire) one paid pass costs about $0.18-$0.31. New accounts also start with 3 free credits and get 1 free refill credit on later days, so the first paid pass can cost $0.",
      },
      {
        question: "What are the exact steps before posting to Instagram?",
        answer:
          "1) Scan the export to see which C2PA, IPTC, XMP or EXIF tags it carries. 2) Strip those headers in your browser and download the cleaned file (PNG stays lossless, JPEG exports at 95% quality, dimensions unchanged). 3) Optionally run a paid Deep Clean pass if you also want texture regeneration. 4) Upload the cleaned export, not the original. Keep the original file as your backup, and keep any AI disclosure that Instagram rules or the law require for your post.",
      },
      {
        question: "Will cleaning metadata guarantee no AI Info label?",
        answer:
          "No. Removing C2PA/IPTC/XMP/EXIF headers removes the file-metadata signals Instagram reads at upload, but Meta can also use other detection signals, and no tool can guarantee a label decision. BeverlyFlow shows you exactly which tags were in your file and which were removed, so you can verify the cleaned export yourself before posting.",
      },
    ],
    lastmod: "2026-12-24",
    relatedLinks: [
      ...TOOL_LANDING_LINKS.filter((l) => l.path !== "/remove-ai-info-from-instagram-post"),
      {
        path: "/blog/stop-instagram-ai-info-label",
        label: "Why Instagram Adds an AI Info Label",
        desc: "What triggers the AI Info label on real photos and how to fix it before posting.",
      },
      {
        path: "/pricing",
        label: "Plans & Pricing",
        desc: "Start free with 3 credits, then upgrade from $9/month, a $1 one-day trial, or a one-time credit pack.",
      },
    ],
  },
  "/remove-ai-info-from-instagram-story": {
    path: "/remove-ai-info-from-instagram-story",
    title: "Check AI Metadata Before Sharing an Instagram Story | BeverlyFlow",
    description:
      "Strip C2PA Content Credentials and hidden AI metadata from your vertical images before posting to Instagram Stories.",
    eyebrow: "Instagram Story Cleaner · Image & Video",
    h1: "Check AI metadata in your Story before sharing",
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
      {
        question: "How do I check what metadata my Instagram Story carries?",
        answer:
          "Check the vertical export for C2PA and XMP tags before sharing, strip the container metadata in your browser, and upload the cleaned file. Stories are checked on upload, so cleaning after posting cannot remove a label already applied.",
      },
      {
        question: "Does cleaning a Story change its size or quality?",
        answer:
          "No. Dimensions and the 9:16 aspect ratio are preserved, PNG exports stay lossless, and JPEG exports use 95% quality with the AI metadata blocks removed.",
      },
      {
        question: "How much does it cost to clean one Instagram Story image with BeverlyFlow?",
        answer:
          "BeverlyFlow checks and strips C2PA, XMP and EXIF metadata from an Instagram Story image free in your browser. A paid BeverlyFlow image pass uses 3-5 credits, about $0.18-$0.31 on the $4.90 pack of 80 credits with no subscription. New BeverlyFlow accounts start with 3 free credits, so the first paid pass can cost $0.",
      },
      {
        question: "What are the exact steps before sharing an Instagram Story?",
        answer:
          "1) Scan the vertical Story export in BeverlyFlow to see its C2PA and XMP tags. 2) Strip that container metadata free in your browser and download the cleaned 9:16 file. 3) Optionally run a paid BeverlyFlow pass for texture regeneration. 4) Share the cleaned export to Instagram Stories, not the original AI-editor export.",
      },
    ],
    lastmod: "2026-12-26",
    relatedLinks: [
      ...TOOL_LANDING_LINKS.filter((l) => l.path !== "/remove-ai-info-from-instagram-story"),
      {
        path: "/blog/stop-instagram-ai-info-label",
        label: "Why Instagram Adds an AI Info Label",
        desc: "What triggers the AI Info label on real photos and how to fix it before posting.",
      },
      {
        path: "/pricing",
        label: "Plans & Pricing",
        desc: "Start free with 3 credits, then upgrade from $9/month, a $1 one-day trial, or a one-time credit pack.",
      },
    ],
  },
  "/remove-ai-info-from-instagram-reels": {
    path: "/remove-ai-info-from-instagram-reels",
    title: "Check AI Metadata Before Uploading Instagram Reels | BeverlyFlow",
    description:
      "Inspect Instagram Reels covers, clips, and audio for C2PA Content Credentials and hidden AI provenance tags before publishing.",
    eyebrow: "Instagram Reels Cleaner · Image, Video & Audio",
    h1: "Check AI Metadata Before Instagram Reels before posting",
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
      {
        question: "How do I check AI metadata in a Reel before uploading?",
        answer:
          "Inspect the cover frame, clips and audio for C2PA Content Credentials, strip the metadata from each asset, then upload the cleaned files. The cover thumbnail is the most common hidden trigger, so check it even when the footage is camera-shot.",
      },
      {
        question: "Is checking a Reel for AI metadata free?",
        answer:
          "Yes. Scanning and browser-side C2PA stripping are free, and new accounts start with 3 free credits plus a daily refill for paid cleaning passes.",
      },
    ],
    lastmod: "2026-12-19",
    relatedLinks: [
      ...TOOL_LANDING_LINKS.filter((l) => l.path !== "/remove-ai-info-from-instagram-reels"),
      {
        path: "/blog/stop-instagram-ai-info-label",
        label: "Why Instagram Adds an AI Info Label",
        desc: "What triggers the AI Info label on real photos and how to fix it before posting.",
      },
      {
        path: "/pricing",
        label: "Plans & Pricing",
        desc: "Start free with 3 credits, then upgrade from $9/month, a $1 one-day trial, or a one-time credit pack.",
      },
    ],
  },
  "/remove-ai-generated-content-from-tiktok": {
    path: "/remove-ai-generated-content-from-tiktok",
    title: "Check AI Metadata Before Uploading to TikTok | BeverlyFlow",
    description:
      "Inspect and strip C2PA Content Credentials and AI metadata before uploading images or clips to TikTok.",
    eyebrow: "TikTok AI Signal Cleaner · Image & Video",
    h1: "Check AI metadata in your video before uploading to TikTok",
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
      {
        question: "How do I remove the AI-generated label signal from a TikTok upload?",
        answer:
          "Scan the image or clip for C2PA Content Credentials, strip the provenance headers in your browser, and upload the cleaned export. TikTok reads those credentials automatically on upload, so the check has to happen before posting.",
      },
      {
        question: "Is it free to check a TikTok file for AI metadata?",
        answer:
          "Yes. Scanning and browser-side metadata stripping are free, and every new account receives 3 free credits plus 1 daily refill credit for paid passes.",
      },
      {
        question: "How much does it cost to clean a TikTok image or clip with BeverlyFlow?",
        answer:
          "Checking and stripping C2PA and other metadata in your browser is free. A paid image pass uses 3-5 credits, so on the $4.90 one-time pack (80 credits, no subscription, credits never expire) one image pass costs about $0.18-$0.31. Browser-local video cleaning uses 10 credits per clip (up to 60s 1080p on paid plans), about $0.61 on the same pack. New accounts start with 3 free credits, so the first paid pass can cost $0.",
      },
      {
        question: "What are the exact steps before uploading to TikTok?",
        answer:
          "1) Scan the image or clip to see which C2PA Content Credentials and other metadata it carries. 2) Strip those headers in your browser and download the cleaned export. 3) Optionally run a paid cleaning pass if you also want texture regeneration. 4) Upload the cleaned export to TikTok, not the original. TikTok reads Content Credentials automatically on upload, so the check has to happen before posting, and keep any AI disclosure that TikTok rules or the law require.",
      },
    ],
    lastmod: "2026-12-25",
    relatedLinks: [
      ...TOOL_LANDING_LINKS.filter((l) => l.path !== "/remove-ai-generated-content-from-tiktok"),
      {
        path: "/blog/stop-instagram-ai-info-label",
        label: "Why Instagram Adds an AI Info Label",
        desc: "What triggers the AI Info label on real photos and how to fix it before posting.",
      },
      {
        path: "/pricing",
        label: "Plans & Pricing",
        desc: "Start free with 3 credits, then upgrade from $9/month, a $1 one-day trial, or a one-time credit pack.",
      },
    ],
  },
  "/blog": {
    path: "/blog",
    title: "SynthID, C2PA & AI Metadata Guides | BeverlyFlow Blog",
    description:
      "Technical guides on removing SynthID watermarks, stripping C2PA Content Credentials, inspecting AI image metadata, and avoiding false AI Info labels.",
    eyebrow: "BeverlyFlow Blog",
    h1: "Guides on SynthID, C2PA & AI Metadata",
    subhead:
      "Clear, honest breakdowns of how platforms read C2PA metadata, why AI Info labels appear on edited photos, and what cleaning can and cannot do.",
    lastmod: BLOG_POSTS[0]?.updatedAt || "2026-12-06",
    faqs: [],
    relatedLinks: TOOL_LANDING_LINKS,
  },
  ...Object.fromEntries(
    BLOG_POSTS.map((post) => [
      post.path,
      {
        path: post.path,
        title: post.title,
        description: post.description,
        eyebrow: `${post.category} · ${post.readTime}`,
        h1: post.h1,
        subhead: post.tldr ? stripInlineMarkdown(post.tldr) : post.description,
        lastmod: post.updatedAt,
        ogImage: getBlogOgImage(post),
        faqs: post.faqs.map((f) => ({
          question: stripInlineMarkdown(f.question),
          answer: stripInlineMarkdown(f.answer),
        })),
        relatedLinks: TOOL_LANDING_LINKS,
      } satisfies SeoPageConfig,
    ])
  ),
  "/terms": {
    path: "/terms",
    title: "Terms & Conditions | BeverlyFlow",
    description:
      "Read the Terms and Conditions governing your use of BeverlyFlow, including credits, crypto payments via NOWPayments, acceptable use, and account ownership.",
    h1: "Terms & Conditions",
    subhead: "Effective December 6, 2026 — operated by HeyDots.",
    lastmod: "2026-12-21",
    faqs: [
      { question: "Who can use BeverlyFlow?", answer: "Only process media you own or have permission to edit. BeverlyFlow is for cleaning metadata and watermarks from your own files; never use it for fraud, impersonation, non-consensual deepfakes, or evading legally mandated AI disclosures." },
      { question: "Are watermark-cleaning results guaranteed?", answer: "No. Metadata stripping removes container credentials such as C2PA, XMP and EXIF. Invisible pixel watermarks are engineered to be robust and detectors evolve, so no cleaning pass can guarantee a platform will not label a file." },
      { question: "What happens if a job fails?", answer: "Failed removals refund their credits automatically. Keep your original file: cleaning creates a new output and pixel regeneration on the cleaned copy cannot be reversed." },
    ],
    relatedLinks: [
      { path: "/tools/metadata-inspector", label: "Free Metadata Inspector", desc: "Check C2PA, EXIF and XMP signals in your own file before cleaning." },
      { path: "/pricing", label: "Plans & Pricing", desc: "Start free with 3 credits; one-time packs and subscriptions explained." },
      { path: "/blog/ai-info-labels-and-synthid-guide", label: "AI Labels, C2PA & SynthID Guide", desc: "How AI info labels work and what metadata cleaning can and cannot do." },
    ],
  },
  "/privacy": {
    path: "/privacy",
    title: "Privacy Policy | BeverlyFlow",
    description:
      "Learn how BeverlyFlow handles browser-local image scans, temporary private storage with 24-hour auto-deletion, zero AI training, and GDPR/CCPA rights.",
    h1: "Privacy Policy",
    subhead: "How BeverlyFlow protects your files and account data.",
    lastmod: "2026-12-21",
    faqs: [
      { question: "Are my files uploaded when I scan them?", answer: "No. C2PA, XMP and EXIF inspection runs locally in your browser. A file is only sent to BeverlyFlow private Worker storage when you start a server-side cleaning pass." },
      { question: "How long are processed files kept?", answer: "Website jobs auto-delete after 24 hours via an hourly cleanup, and API/MCP results are kept for up to 7 days. Downloads use short-lived signed URLs." },
      { question: "Is my content used to train AI models?", answer: "No. BeverlyFlow does not use your uploaded files to train AI models, and you can delete your account and files from Account settings." },
    ],
    relatedLinks: [
      { path: "/tools/metadata-inspector", label: "Free Metadata Inspector", desc: "Check C2PA, EXIF and XMP signals in your own file before cleaning." },
      { path: "/pricing", label: "Plans & Pricing", desc: "Start free with 3 credits; one-time packs and subscriptions explained." },
      { path: "/blog/ai-info-labels-and-synthid-guide", label: "AI Labels, C2PA & SynthID Guide", desc: "How AI info labels work and what metadata cleaning can and cannot do." },
    ],
  },
  "/refund-policy": {
    path: "/refund-policy",
    title: "Refund Policy | BeverlyFlow",
    description:
      "Review BeverlyFlow's digital credit refund policy, 7-day unused credit refunds, automatic failed-job credit restoration, and NOWPayments crypto refund process.",
    h1: "Refund Policy",
    subhead: "Clear, fair refund rules for credits and subscriptions.",
    lastmod: "2026-12-21",
    faqs: [
      { question: "What if a cleaning job fails?", answer: "Its credits are refunded automatically, without needing to contact support." },
      { question: "Can I get a refund for unused credits or a trial?", answer: "Unused-credit and trial refund requests are reviewed under this policy; contact support with your account email and payment receipt so the purchase can be located." },
      { question: "How are crypto refunds handled?", answer: "Crypto payments are confirmed on-chain through the payment provider, so refunds need the original transaction details and are sent back through the provider process described on this page." },
    ],
    relatedLinks: [
      { path: "/tools/metadata-inspector", label: "Free Metadata Inspector", desc: "Check C2PA, EXIF and XMP signals in your own file before cleaning." },
      { path: "/pricing", label: "Plans & Pricing", desc: "Start free with 3 credits; one-time packs and subscriptions explained." },
      { path: "/blog/ai-info-labels-and-synthid-guide", label: "AI Labels, C2PA & SynthID Guide", desc: "How AI info labels work and what metadata cleaning can and cannot do." },
    ],
  },
  "/cancellation-policy": {
    path: "/cancellation-policy",
    title: "Cancellation Policy | BeverlyFlow",
    description:
      "How to cancel your BeverlyFlow subscription or trial anytime from your dashboard while retaining full access through the end of your paid billing period.",
    h1: "Cancellation Policy",
    subhead: "Cancel anytime with zero lock-in.",
    lastmod: "2026-12-04",
    faqs: [],
    relatedLinks: [],
  },
  "/fulfillment-policy": {
    path: "/fulfillment-policy",
    title: "Fulfillment Policy | BeverlyFlow",
    description:
      "Instant digital delivery of BeverlyFlow credits, API/MCP access, and plan trials upon NOWPayments blockchain confirmation.",
    h1: "Fulfillment Policy",
    subhead: "Instant automated delivery of digital credits and plans.",
    lastmod: "2026-12-04",
    faqs: [],
    relatedLinks: [],
  },
  "/cookie-policy": {
    path: "/cookie-policy",
    title: "Cookie Policy | BeverlyFlow",
    description:
      "Details on the essential session cookies and preferences BeverlyFlow uses for authentication, security, and reliable site operation.",
    h1: "Cookie Policy",
    subhead: "How BeverlyFlow uses essential cookies and local storage.",
    lastmod: "2026-12-06",
    faqs: [],
    relatedLinks: [],
  },
  "/acceptable-use": {
    path: "/acceptable-use",
    title: "Acceptable Use Policy | BeverlyFlow",
    description:
      "Responsible-use rules for BeverlyFlow: only process media you own or have permission to edit, and never use our tools for fraud or non-consensual deepfakes.",
    h1: "Acceptable Use Policy",
    subhead: "Responsible-use standards for all BeverlyFlow tools and APIs.",
    lastmod: "2026-12-21",
    faqs: [
      { question: "What is BeverlyFlow for?", answer: "BeverlyFlow helps creators inspect and manage metadata (C2PA, XMP, EXIF) in media they own or have permission to edit, for privacy and accurate provenance reporting before sharing." },
      { question: "What uses are prohibited?", answer: "Do not use BeverlyFlow to remove another person's watermark or attribution, pass off someone else's work as your own, evade legally or platform-required AI disclosure, commit fraud or impersonation, or create non-consensual deepfakes. Accounts that do so may be suspended." },
      { question: "Does cleaning metadata remove my disclosure duty?", answer: "No. If a platform, client, employer or law requires you to disclose AI-generated or AI-edited content, you must still disclose it. BeverlyFlow does not guarantee any platform labelling outcome." },
      { question: "Whose files may I process?", answer: "Only files you created, own, or have documented permission to edit. You are responsible for rights, consent and disclosure for every file you process." },
    ],
    relatedLinks: [],
  },
  "/dmca": {
    path: "/dmca",
    title: "DMCA & Copyright Policy | BeverlyFlow",
    description:
      "How to submit a copyright infringement notice or counter-notice to BeverlyFlow under the DMCA, including required contact details and takedown timelines.",
    h1: "DMCA & Copyright Policy",
    subhead: "Copyright takedown and counter-notice procedures.",
    lastmod: "2026-12-06",
    faqs: [],
    relatedLinks: [],
  },
  "/disclaimer": {
    path: "/disclaimer",
    title: "Technical Disclaimer | BeverlyFlow",
    description:
      "Honest technical disclaimer covering C2PA metadata stripping, SynthID disruption limits, third-party detector evolution, and user responsibility.",
    h1: "Technical Disclaimer",
    subhead: "Transparent expectations for metadata and watermark cleaning.",
    lastmod: "2026-12-06",
    faqs: [],
    relatedLinks: [],
  },
  "/contact": {
    path: "/contact",
    title: "Contact BeverlyFlow | Support & Billing",
    description:
      "Contact BeverlyFlow support for billing questions, NOWPayments receipts, REST API or MCP integration help, and account or privacy requests.",
    h1: "Contact BeverlyFlow",
    subhead: "Reach our support team directly or submit a message online.",
    lastmod: "2026-12-21",
    faqs: [
      { question: "How do I contact BeverlyFlow support?", answer: "Use the contact form on this page. Include your account email and, for billing questions, your payment receipt or transaction ID." },
      { question: "What should I include in a billing question?", answer: "Your account email, the plan or credit pack purchased, the payment date and the transaction or invoice ID, so support can match the payment to your account." },
      { question: "Where do I get API or MCP help?", answer: "See the Developers and MCP pages for REST API v1 and MCP server setup, then contact support with your API key prefix (never the full key) and the error message you received." },
    ],
    relatedLinks: [
      { path: "/tools/metadata-inspector", label: "Free Metadata Inspector", desc: "Check C2PA, EXIF and XMP signals in your own file before cleaning." },
      { path: "/pricing", label: "Plans & Pricing", desc: "Start free with 3 credits; one-time packs and subscriptions explained." },
      { path: "/blog/ai-info-labels-and-synthid-guide", label: "AI Labels, C2PA & SynthID Guide", desc: "How AI info labels work and what metadata cleaning can and cannot do." },
    ],
  },
  "/about": {
    path: "/about",
    title: "About BeverlyFlow | Metadata Privacy Tools by HeyDots",
    description:
      "BeverlyFlow is a metadata inspector and privacy cleaner by HeyDots (Bangladesh): check C2PA, XMP and EXIF in your own files free in your browser, clean before sharing.",
    h1: "About BeverlyFlow",
    subhead:
      "BeverlyFlow helps creators, photographers and teams see exactly what metadata their own images and videos carry — C2PA Content Credentials, XMP packets, EXIF headers and GPS location — and remove private metadata before sharing. Scanning runs locally in your browser; cleaning is credit-based with honest limits.",
    lastmod: "2026-12-23",
    faqs: [
      { question: "Who operates BeverlyFlow?", answer: "BeverlyFlow is operated by HeyDots (Sadman Mubassir Jarif, Bangladesh). Support is via the contact page; billing questions should include your account email and transaction ID." },
      { question: "What does BeverlyFlow do, exactly?", answer: "It inspects your own files for C2PA, XMP and EXIF metadata in the browser for free, strips private metadata before sharing, and offers credit-based cleaning tools, a REST API and an MCP server. Use it only for media you own or have permission to edit; AI disclosure duties still apply." },
      { question: "How much does BeverlyFlow cost?", answer: "Every new account gets 3 free credits with no card needed. One-time packs cost $4.90 for 80 credits, $9.90 for 250, or $19.90 for 600 with no subscription; monthly plans start at $9. Payment is by cryptocurrency via NOWPayments." },
      { question: "Does BeverlyFlow guarantee a file will pass every detector?", answer: "No. Metadata stripping removes credentials and headers stored in the file, but invisible watermarks and platform classifiers evolve, so no outcome on any third-party platform is guaranteed. Keep your original file and follow each platform's AI disclosure rules." },
    ],
    relatedLinks: [
      { path: "/tools/metadata-inspector", label: "Free Metadata Inspector", desc: "Check C2PA, EXIF and XMP signals in your own file before cleaning." },
      { path: "/pricing", label: "Plans & Pricing", desc: "Start free with 3 credits; one-time packs from $4.90, plans from $9/mo." },
      { path: "/contact", label: "Contact Support", desc: "Billing, API/MCP and privacy questions answered by the operator." },
    ],
  },
  "/ai-text-rewriter": {
    path: "/ai-text-rewriter",
    title: "AI Text Rewriter | BeverlyFlow",
    description:
      "Rewrite stiff AI-assisted drafts into clear, natural prose with side-by-side word diff on Cloudflare Workers AI—fast, private, and free to test.",
    h1: "AI Text Rewriter",
    subhead: "Natural prose rewrites with side-by-side diff.",
    lastmod: "2026-12-05",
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
    description:
      "Explore all BeverlyFlow image and video tools: metadata remover, C2PA/EXIF inspector, Gemini corner mark cleaner, image metadata privacy cleaner, resizer, quality report, and batch ZIP.",
    h1: "All AI Image & Video Tools",
    subhead:
      "Every metadata hygiene and watermark cleaning utility in one honest workflow: inspect a file for C2PA Content Credentials, XMP and EXIF first, strip what you do not want to share, then clean visible logos or disrupt invisible SynthID-class signals before you post.",
    lastmod: "2026-12-28",
    faqs: [
      {
        question: "What is C2PA Content Credentials?",
        answer: "C2PA Content Credentials are signed metadata manifests stored inside a file, recording who created or edited it and with what tool. For example, an AI-edited photo may carry a C2PA manifest in a JPEG APP11 JUMBF box or PNG caBX chunk, which platforms can read to apply an AI info label. BeverlyFlow's free inspector shows whether your own file carries one before you share it.",
      },
      {
        question: "What is SynthID?",
        answer: "SynthID is an invisible watermark that embeds statistical patterns directly across an image's pixel frequencies instead of in file headers. Unlike C2PA metadata, it can survive re-saving and cropping, so disrupting SynthID-class signals requires pixel regeneration rather than metadata stripping, and removal is never guaranteed because detection models evolve.",
      },
      {
        question: "What is EXIF metadata?",
        answer: "EXIF metadata is camera and capture information stored inside a photo file, such as device model, timestamp, settings and sometimes GPS location coordinates. It is useful for organising your own photos, but sharing a file with GPS EXIF intact can reveal where it was taken, so BeverlyFlow lets you inspect and clean private EXIF tags before posting.",
      },
      {
        question: "Which BeverlyFlow tool should I use first?",
        answer: "Start with the free metadata inspector. It runs in your browser and shows whether your image or video carries C2PA Content Credentials, XMP packets, EXIF headers or GPS location data, so you know exactly what a platform or viewer could read before you decide what to clean.",
      },
      {
        question: "What is the difference between metadata stripping and Deep Clean?",
        answer: "Metadata stripping removes the signed credentials and headers stored inside the file container and preserves your visible pixels. Deep Clean goes further: it also removes visible corner logos and uses a low-strength diffusion pass to disrupt invisible pixel-level signals such as SynthID-class watermarks, which re-synthesizes fine textures.",
      },
      {
        question: "Are the BeverlyFlow tools free to use?",
        answer: "Scanning and browser-side C2PA/metadata stripping are free. Every new account also gets 3 free credits with no card required, plus 1 free daily refill credit. Visible logo removal costs 1 credit and Deep Clean costs 3 credits; failed removals refund their credits automatically.",
      },
      {
        question: "Can I clean Instagram or TikTok posts that were labelled as AI?",
        answer: "If your own photo or video was labelled because an editor embedded C2PA or IPTC metadata, cleaning that metadata before re-uploading can stop the same signal being read again. Platforms also use visual detection, so removal is never guaranteed, and you should always follow each platform's AI disclosure rules for genuinely AI-generated content.",
      },
      {
        question: "Do my files get uploaded when I scan them?",
        answer: "No. Credential inspection for C2PA, XMP and EXIF runs locally in your browser before any upload. Files are only sent to BeverlyFlow's private Worker storage when you start a server-side cleaning pass, and website jobs auto-delete after 24 hours.",
      },
    ],
    relatedLinks: [
      ...TOOL_LANDING_LINKS,
      {
        path: "/blog/instagram-reach-limited-ai-label-review",
        label: "Instagram AI Label Review Guide",
        desc: "Why real photos get an AI info label, how reach review works, and what to check before you post.",
      },
      {
        path: "/pricing",
        label: "Plans & Pricing",
        desc: "Start free with 3 credits, then upgrade from $9/month or try a plan for $1 for one day.",
      },
    ],
  },
  "/developers": {
    path: "/developers",
    title: "REST API v1 & Developers | BeverlyFlow",
    description:
      "Idempotent REST API v1 for metadata stripping, Gemini sparkle cleanup, and SynthID disruption with scoped bf_ API keys and signed download URLs.",
    h1: "BeverlyFlow REST API v1",
    subhead: "Clean images from any backend or CI pipeline with scoped bf_ API keys.",
    lastmod: "2026-12-21",
    faqs: [
      { question: "How do I authenticate to the BeverlyFlow API?", answer: "Create a scoped bf_ API key from your Account page and send it as a bearer token. Never share the full key publicly; rotate it if it leaks." },
      { question: "What does the REST API clean?", answer: "API v1 supports metadata stripping, Gemini sparkle cleanup and SynthID disruption for images, with idempotent requests and signed download URLs for results." },
      { question: "Can coding agents use BeverlyFlow?", answer: "Yes. The remote Streamable-HTTP MCP server at https://beverlyflow.xyz/api/mcp works with Claude Code, Codex and Cursor using the same bf_ API key." },
    ],
    relatedLinks: [
      { path: "/tools/metadata-inspector", label: "Free Metadata Inspector", desc: "Check C2PA, EXIF and XMP signals in your own file before cleaning." },
      { path: "/pricing", label: "Plans & Pricing", desc: "Start free with 3 credits; one-time packs and subscriptions explained." },
      { path: "/blog/ai-info-labels-and-synthid-guide", label: "AI Labels, C2PA & SynthID Guide", desc: "How AI info labels work and what metadata cleaning can and cannot do." },
    ],
  },
  "/docs/api": {
    path: "/docs/api",
    canonicalPath: "/developers",
    title: "REST API v1 Documentation | BeverlyFlow",
    description:
      "Idempotent REST API v1 documentation for metadata stripping, Gemini sparkle cleanup, and SynthID disruption with scoped bf_ API keys.",
    h1: "BeverlyFlow REST API v1",
    subhead: "Clean images from any backend or CI pipeline with scoped bf_ API keys.",
    lastmod: "2026-12-06",
    faqs: [],
    relatedLinks: [],
  },
  "/docs/mcp": {
    path: "/docs/mcp",
    canonicalPath: "/mcp",
    title: "MCP Server Documentation | BeverlyFlow",
    description:
      "Connect BeverlyFlow's remote Streamable-HTTP MCP server in Claude Code, Codex, and Cursor to clean AI watermarks directly from your coding agent.",
    h1: "BeverlyFlow MCP Server",
    subhead: "Clean AI watermarks directly from Claude Code, Codex, and Cursor.",
    lastmod: "2026-12-06",
    faqs: [],
    relatedLinks: [],
  },
  "/forgot-password": {
    path: "/forgot-password",
    title: "Forgot Password | BeverlyFlow",
    description: "Request a password reset link for your BeverlyFlow account.",
    h1: "Forgot password?",
    subhead: "Enter your email and we will send you a password reset link.",
    faqs: [],
    relatedLinks: [],
  },
  "/reset-password": {
    path: "/reset-password",
    title: "Set New Password | BeverlyFlow",
    description: "Set a new password for your BeverlyFlow account.",
    h1: "Set a new password",
    subhead: "Choose a strong new password for your account.",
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

export function getPageLastmod(path: string): string {
  const blogPost = getBlogPostByPath(path);
  if (blogPost) return blogPost.updatedAt;
  const entry = SEO_PAGES[path];
  if (entry?.lastmod) return entry.lastmod;
  if (path === "/" || path === "/pricing") return "2026-12-06";
  if (path === "/tools/gemini-logo-remover") return "2026-12-29";
  if (path === "/tools/ai-detection-cleaner") return "2026-12-31";
  if (path === "/tools/metadata-inspector") return "2027-01-01";
  if (path.startsWith("/tools/")) return "2026-12-05";
  if ((TOOL_LANDING_PATHS as readonly string[]).includes(path)) return "2026-12-05";
  return "2026-12-06";
}

const LEGAL_OR_AUTH_PATHS = new Set([
  "/terms",
  "/privacy",
  "/refund-policy",
  "/cancellation-policy",
  "/fulfillment-policy",
  "/cookie-policy",
  "/acceptable-use",
  "/dmca",
  "/disclaimer",
  "/contact",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

function buildBreadcrumbs(path: string, name: string): Record<string, unknown> {
  const items: { name: string; item: string }[] = [{ name: "Home", item: `${BRAND.url}/` }];
  if (path.startsWith("/blog/")) {
    items.push({ name: "Blog", item: `${BRAND.url}/blog` });
    items.push({ name, item: `${BRAND.url}${path}` });
  } else if (path.startsWith("/tools/")) {
    items.push({ name: "Tools", item: `${BRAND.url}/tools` });
    items.push({ name, item: `${BRAND.url}${path}` });
  } else if (path !== "/") {
    items.push({ name, item: `${BRAND.url}${path}` });
  }

  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      item: it.item,
    })),
  };
}

export function buildFaqJsonLd(config: SeoPageConfig): string {
  const canonicalPath = config.canonicalPath || config.path;
  const pageUrl = `${BRAND.url}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const graph: Record<string, unknown>[] = [];

  const orgNode = {
    "@type": "Organization",
    "@id": `${BRAND.url}/#organization`,
    name: BRAND.name,
    url: BRAND.url,
    logo: `${BRAND.url}/logo-512.png`,
    description: BRAND.tagline,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: `${BRAND.url}/contact`,
    },
  };

  if (canonicalPath === "/") {
    const prices = PLANS.map((p) => p.monthlyUsd);
    graph.push(orgNode);
    graph.push({
      "@type": "WebSite",
      "@id": `${BRAND.url}/#website`,
      name: BRAND.name,
      url: BRAND.url,
      publisher: { "@id": `${BRAND.url}/#organization` },
    });
    graph.push({
      "@type": "SoftwareApplication",
      name: BRAND.name,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: `${BRAND.url}/`,
      description: config.description,
      offers: {
        "@type": "AggregateOffer",
        lowPrice: "0",
        highPrice: String(Math.max(...prices)),
        priceCurrency: "USD",
        offerCount: PLANS.length + 1,
      },
    });
  } else if (canonicalPath === "/pricing") {
    graph.push({
      "@type": "SoftwareApplication",
      name: `${BRAND.name} Plans`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: pageUrl,
      description: config.description,
      offers: [
        ...PLANS.flatMap((p) => [
        {
          "@type": "Offer",
          name: `${p.name} monthly (${p.credits.toLocaleString()} credits/month)`,
          price: String(p.monthlyUsd),
          priceCurrency: "USD",
          url: pageUrl,
        },
        {
          "@type": "Offer",
          name: `${p.name} yearly ($${p.yearlyMonthlyUsd}/month billed yearly, ${p.credits.toLocaleString()} credits/month)`,
          price: String(p.yearlyTotalUsd),
          priceCurrency: "USD",
          url: pageUrl,
        },
        ]),
        ...CREDIT_PACKS.map((pack) => ({
          "@type": "Offer",
          name: `One-time credit pack (${pack.credits} credits, never expires, no subscription)`,
          price: pack.priceUsd.toFixed(2),
          priceCurrency: "USD",
          url: pageUrl,
        })),
      ],
    });
    graph.push(buildBreadcrumbs(canonicalPath, "Pricing"));
  } else if (canonicalPath === "/tools") {
    graph.push({
      "@type": "SoftwareApplication",
      name: `${BRAND.name} — ${config.h1}`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: pageUrl,
      description: config.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    });
    graph.push({
      "@type": "ItemList",
      name: "BeverlyFlow AI image and video tools",
      numberOfItems: 10,
      itemListElement: [
        { name: "AI Image Metadata Remover", path: "/tools/metadata-remover" },
        { name: "Metadata Inspector", path: "/tools/metadata-inspector" },
        { name: "Gemini Logo Remover", path: "/tools/gemini-logo-remover" },
        { name: "SynthID Remover", path: "/tools/synthid-remover" },
        { name: "AI Detection Cleaner", path: "/tools/ai-detection-cleaner" },
        { name: "AI Image Scan", path: "/tools/ai-image-scan" },
        { name: "Image Resizer & Format Converter", path: "/tools/image-resizer-converter" },
        { name: "Quality Report", path: "/tools/quality-report" },
        { name: "Batch Cleaner", path: "/tools/batch" },
        { name: "AI Video Watermark Remover", path: "/tools/video-watermark-remover" },
      ].map((tool, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: tool.name,
        url: `${BRAND.url}${tool.path}`,
      })),
    });
    graph.push({
      "@type": "DefinedTermSet",
      name: "AI image metadata glossary",
      url: pageUrl,
      hasDefinedTerm: [
        {
          "@type": "DefinedTerm",
          name: "C2PA Content Credentials",
          description:
            "Signed metadata manifests stored inside a file, recording who created or edited it and with what tool; platforms can read them to apply an AI info label.",
          url: pageUrl,
          inDefinedTermSet: pageUrl,
        },
        {
          "@type": "DefinedTerm",
          name: "SynthID",
          description:
            "An invisible watermark that embeds statistical patterns directly across an image's pixel frequencies instead of in file headers, so it can survive re-saving and cropping.",
          url: pageUrl,
          inDefinedTermSet: pageUrl,
        },
        {
          "@type": "DefinedTerm",
          name: "EXIF metadata",
          description:
            "Camera and capture information stored inside a photo file, such as device model, timestamp, settings and sometimes GPS location coordinates.",
          url: pageUrl,
          inDefinedTermSet: pageUrl,
        },
      ],
    });
    graph.push(buildBreadcrumbs(canonicalPath, "Tools"));
  } else if (canonicalPath === "/blog") {
    graph.push({
      "@type": "Blog",
      name: `${BRAND.name} Blog`,
      url: pageUrl,
      description: config.description,
      publisher: orgNode,
    });
    graph.push({
      "@type": "ItemList",
      itemListElement: BLOG_POSTS.map((post, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${BRAND.url}${post.path}`,
        name: post.h1,
      })),
    });
    graph.push(buildBreadcrumbs(canonicalPath, "Blog"));
  } else if (canonicalPath.startsWith("/blog/")) {
    const post = getBlogPostByPath(canonicalPath);
    const ogImg = `${BRAND.url}${post ? getBlogOgImage(post) : "/og-image.png"}`;
    const images = post?.heroImage
      ? [ogImg, `${BRAND.url}${post.heroImage.src}`]
      : [ogImg];
    graph.push({
      "@type": "BlogPosting",
      headline: config.h1,
      description: config.description,
      image: images,
      datePublished: post?.publishedAt || getPageLastmod(canonicalPath),
      dateModified: post?.updatedAt || getPageLastmod(canonicalPath),
      author: post?.author
        ? { "@type": "Organization", name: post.author, url: BRAND.url }
        : orgNode,
      publisher: orgNode,
      mainEntityOfPage: pageUrl,
      ...(post?.tags?.length ? { keywords: post.tags.join(", ") } : {}),
      ...(post?.category ? { articleSection: post.category } : {}),
      ...(post ? { wordCount: getBlogWordCount(post) } : {}),
    });
    graph.push(buildBreadcrumbs(canonicalPath, config.h1));
  } else if (LEGAL_OR_AUTH_PATHS.has(canonicalPath)) {
    graph.push({
      "@type": "WebPage",
      name: config.h1,
      url: pageUrl,
      description: config.description,
    });
    graph.push(buildBreadcrumbs(canonicalPath, config.h1));
  } else {
    graph.push({
      "@type": "SoftwareApplication",
      name: `${BRAND.name} — ${config.h1}`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: pageUrl,
      description: config.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    });
    graph.push(buildBreadcrumbs(canonicalPath, config.h1));
  }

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

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}
