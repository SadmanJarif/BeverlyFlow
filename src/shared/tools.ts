import type { FaqItem } from "./seo";

export const MAX_BATCH_IMAGES = 20;

export type ToolSlug =
  | "metadata-remover"
  | "metadata-inspector"
  | "gemini-logo-remover"
  | "synthid-remover"
  | "ai-detection-cleaner"
  | "ai-image-scan"
  | "image-resizer-converter"
  | "quality-report"
  | "batch"
  | "video-watermark-remover";

export interface ToolDefinition {
  slug: ToolSlug;
  path: `/tools/${ToolSlug}`;
  apiPath: `/api/v1/${ToolSlug}`;
  mcpTool: string;
  name: string;
  shortDesc: string;
  tagline: string;
  longIntro: string;
  credits: number;
  creditLabel: string;
  status: "live" | "coming_soon";
  honestNote: string;
  hue: number;
  checklist: [string, string, string];
  seoTitle: string;
  seoDescription: string;
  faqs: FaqItem[];
}

export const TOOLS_REGISTRY: readonly ToolDefinition[] = [
  {
    slug: "metadata-remover",
    path: "/tools/metadata-remover",
    apiPath: "/api/v1/metadata-remover",
    mcpTool: "remove_metadata",
    name: "Metadata Remover",
    shortDesc: "Strip EXIF, IPTC, XMP, and C2PA Content Credentials cleanly in your browser.",
    tagline: "Re-encode from decoded pixels so zero container headers survive.",
    longIntro:
      "Every AI generator and camera embeds structured metadata—C2PA JUMBF manifests, XMP edit histories, IPTC DigitalSourceType tags, and EXIF camera blocks. BeverlyFlow redraws your image from decoded pixel data so no provenance headers remain, preserving PNG output for PNG inputs.",
    credits: 0,
    creditLabel: "Free (0 credits)",
    status: "live",
    honestNote: "Removes container metadata (EXIF/IPTC/XMP/C2PA) only; does not alter invisible pixel watermarks.",
    hue: 255,
    checklist: [
      "Strips C2PA, XMP, IPTC & EXIF headers",
      "Runs locally in browser — zero upload needed",
      "Preserves PNG losslessly for PNG inputs",
    ],
    seoTitle: "Free AI Image Metadata & C2PA Remover | BeverlyFlow",
    seoDescription: "Strip EXIF, IPTC, XMP, and C2PA Content Credentials from PNG, JPG, and WebP images cleanly in your browser.",
    faqs: [
      {
        question: "Does Metadata Remover upload my image?",
        answer: "No. Metadata stripping redraws pixels inside your browser canvas and exports a clean PNG or JPEG locally.",
      },
      {
        question: "Will stripping metadata remove SynthID?",
        answer: "No. Metadata stripping removes C2PA/XMP/EXIF headers. To disrupt invisible pixel watermarks, use our Image Metadata Privacy Cleaner.",
      },
    ],
  },
  {
    slug: "metadata-inspector",
    path: "/tools/metadata-inspector",
    apiPath: "/api/v1/metadata-inspector",
    mcpTool: "inspect_metadata",
    name: "Metadata Inspector",
    shortDesc: "Inspect real PNG caBX/iTXt chunks, JPEG APP11 JUMBF/C2PA boxes, XMP, and EXIF tags.",
    tagline: "Read-only binary header parser with zero false positives.",
    longIntro:
      "Many web scanners falsely flag ordinary PNG text comments as C2PA credentials. BeverlyFlow parses real PNG chunk headers (caBX, jumb, iTXt XML:com.adobe.xmp, eXIf), JPEG APP segments, and WebP chunks directly in your browser to show exactly what platforms can read.",
    credits: 0,
    creditLabel: "Free (0 credits)",
    status: "live",
    honestNote: "Read-only inspection of file container headers (EXIF, IPTC, XMP, C2PA). Cannot read invisible pixel watermarks.",
    hue: 189,
    checklist: [
      "Strict C2PA caBX/JUMBF & XMP chunk parsing",
      "Shows dimensions, MIME, transparency & tags",
      "100% read-only & runs locally in browser",
    ],
    seoTitle: "C2PA, XMP & EXIF Metadata Inspector | BeverlyFlow",
    seoDescription: "Inspect embedded C2PA Content Credentials, XMP packets, IPTC DigitalSourceType, and EXIF headers in PNG, JPG, and WebP files.",
    faqs: [
      {
        question: "Can Metadata Inspector detect invisible SynthID watermarks?",
        answer: "No. It inspects structured file container metadata (C2PA, XMP, IPTC, EXIF) only. SynthID lives in pixel frequencies, not headers.",
      },
    ],
  },
  {
    slug: "gemini-logo-remover",
    path: "/tools/gemini-logo-remover",
    apiPath: "/api/v1/gemini-logo-remover",
    mcpTool: "remove_gemini_logo",
    name: "Gemini Corner Mark Cleaner",
    shortDesc: "Clean the visible bottom-right Gemini / Nano Banana corner sparkle without distorting your image.",
    tagline: "Mask-composited corner patch — untouched pixels outside the corner.",
    longIntro:
      "Standard Gemini and Nano Banana exports composite a semi-transparent four-point sparkle in the bottom-right corner. BeverlyFlow detects and cleans only the corner mask region using reverse-blend and mask-composited inpainting so the rest of your frame stays untouched.",
    credits: 1,
    creditLabel: "1 credit (free local patch available)",
    status: "live",
    honestNote: "Works on the standard bottom-right Gemini / Nano Banana sparkle mark only.",
    hue: 155,
    checklist: [
      "Targets bottom-right corner sparkle region only",
      "Never alters pixels outside the masked corner",
      "Works on standard Gemini / Nano Banana exports",
    ],
    seoTitle: "Gemini Logo Remover: Sparkle Clean, 1 Credit | BeverlyFlow",
    seoDescription: "Remove the Gemini corner sparkle logo without cropping or blurring your image — 97%+ of pixels stay untouched. 1 credit, 3 free to start. Try it free.",
    faqs: [
      {
        question: "Does it modify the whole image?",
        answer: "No. The fix is strictly composited inside the bottom-right corner mask so the subject and framing remain intact.",
      },
    ],
  },
  {
    slug: "synthid-remover",
    path: "/tools/synthid-remover",
    apiPath: "/api/v1/synthid-remover",
    mcpTool: "remove_watermark",
    name: "Image Metadata Privacy Cleaner",
    shortDesc: "Strip C2PA headers and run controlled diffusion regeneration to disrupt SynthID-class signals.",
    tagline: "Choose Low, Medium, High, or X-High strength on Cloudflare Workers AI.",
    longIntro:
      "Invisible pixel watermarks survive simple crops and EXIF stripping. BeverlyFlow combines container metadata removal with a controlled Cloudflare Workers AI diffusion pass (Low / Medium / High / X-High) to disrupt SynthID-class pixel signals while keeping your composition recognizable.",
    credits: 3,
    creditLabel: "3 credits (web) · 5 credits (API/MCP)",
    status: "live",
    honestNote: "Disrupts SynthID-class signals via diffusion regeneration; removal is never 100% guaranteed across evolving detectors. Keep your original.",
    hue: 38,
    checklist: [
      "4 regeneration strengths: Low to X-High",
      "Strips C2PA/XMP + optional corner logo fix",
      "Before/after slider + PNG & JPG export",
    ],
    seoTitle: "Image Metadata Privacy Cleaner — C2PA & EXIF Inspector | BeverlyFlow",
    seoDescription: "Inspect and clean C2PA, XMP and EXIF metadata in images you own, with controlled processing that keeps your composition intact.",
    faqs: [
      {
        question: "Is SynthID removal 100% guaranteed?",
        answer: "No. Because invisible watermarks are designed for robustness and detectors evolve, no tool can guarantee 100% removal. Always keep your original file.",
      },
    ],
  },
  {
    slug: "ai-detection-cleaner",
    path: "/tools/ai-detection-cleaner",
    apiPath: "/api/v1/ai-detection-cleaner",
    mcpTool: "clean_ai_detection",
    name: "Image Texture & Metadata Cleaner",
    shortDesc: "Reprocess image micro-textures with resampling, subtle optical grain, frequency shaping, and clean re-encoding.",
    tagline: "Strong or Quality mode to reduce synthetic statistical artifacts.",
    longIntro:
      "Statistical AI-image classifiers look for overly smooth high-frequency spectra and generator metadata. This cleaner strips all provenance headers and runs a pixel-level resampling, subtle natural grain, and diffusion re-synthesis pass to reduce synthetic cues.",
    credits: 3,
    creditLabel: "3 credits",
    status: "live",
    honestNote: "Reduces synthetic statistical signals; no guarantee against every third-party detector.",
    hue: 345,
    checklist: [
      "Quality (gentler) and Strong cleaning modes",
      "Resamples, adds micro-grain & strips C2PA/XMP",
      "Preserves original aspect ratio & resolution",
    ],
    seoTitle: "Metadata & Texture Cleaner — 3 Credits | BeverlyFlow",
    seoDescription: "Strip C2PA/XMP/EXIF headers free in your browser, then refresh image micro-textures for 3 credits. New accounts start with 3 free credits — try your first clean free.",
    faqs: [
      {
        question: "What is the difference between Quality and Strong mode?",
        answer: "Quality uses a gentler micro-texture pass to stay closest to your source; Strong applies deeper re-synthesis for stronger statistical disruption.",
      },
      {
        question: "How much does the Image Texture & Metadata Cleaner cost?",
        answer: "Metadata stripping is free in your browser. A full texture-cleaning pass costs 3 credits, and every new BeverlyFlow account starts with 3 free credits, so your first pass is free. After that, one-time credit packs start at $4.90 for 80 credits with no subscription — see beverlyflow.xyz/pricing.",
      },
      {
        question: "Which BeverlyFlow tool should I use first?",
        answer: "Start with the free AI Image Scan (beverlyflow.xyz/tools/ai-image-scan) to see what C2PA, XMP and EXIF headers your file carries. If you only need headers gone, the free Metadata Remover is enough. Use this cleaner when you also want the pixel micro-texture refreshed, and the Gemini Logo Remover when a visible corner sparkle needs repair.",
      },
    ],
  },
  {
    slug: "ai-image-scan",
    path: "/tools/ai-image-scan",
    apiPath: "/api/v1/ai-image-scan",
    mcpTool: "scan_ai_image",
    name: "AI Image Scan",
    shortDesc: "Inspect C2PA/IPTC/XMP provenance tags, corner sparkle likelihood, and image heuristics before spending credits.",
    tagline: "Provenance and heuristic scan — transparent about what it can and cannot read.",
    longIntro:
      "Before spending credits, run a free provenance and heuristic scan. BeverlyFlow inspects real C2PA/XMP/IPTC headers, checks the bottom-right corner for sparkle overlays, and reports image dimensions, noise/entropy heuristics, and recommended cleaning steps.",
    credits: 0,
    creditLabel: "Free (0 credits)",
    status: "live",
    honestNote: "Provenance & heuristic scan only. Public tools cannot decode proprietary Google SynthID watermarks.",
    hue: 220,
    checklist: [
      "Reads real C2PA, XMP, IPTC & EXIF provenance",
      "Checks bottom-right corner for Gemini sparkle",
      "Clearly states it cannot decode SynthID",
    ],
    seoTitle: "Free AI Image Provenance & Heuristic Scanner | BeverlyFlow",
    seoDescription: "Check an image for C2PA Content Credentials, AI metadata headers, and corner sparkles before publishing.",
    faqs: [
      {
        question: "Can this scanner tell me if SynthID is present?",
        answer: "No. SynthID detection requires Google's private verification keys. This scanner checks C2PA/XMP/EXIF provenance, corner sparkles, and pixel heuristics.",
      },
    ],
  },
  {
    slug: "image-resizer-converter",
    path: "/tools/image-resizer-converter",
    apiPath: "/api/v1/image-resizer-converter",
    mcpTool: "resize_convert_image",
    name: "Resizer & Converter",
    shortDesc: "Convert between PNG, JPG, and WebP, downscale to 1024px or 2MP, and compress cleanly without metadata.",
    tagline: "Fast in-browser format conversion and longest-side resizing.",
    longIntro:
      "Prepare clean web-ready exports in seconds. Convert between PNG, JPEG, and WebP, cap the longest side to 1024px, 1920px, or a 2 MP ceiling, and tune output quality—all while stripping EXIF and C2PA metadata in the same pass.",
    credits: 0,
    creditLabel: "Free (0 credits)",
    status: "live",
    honestNote: "Runs locally in your browser via HTML5 Canvas; exports clean PNG, JPG, or WebP.",
    hue: 255,
    checklist: [
      "Convert freely between PNG, JPG & WebP",
      "Preset 1024px, 1920px & 2 MP downscale",
      "Adjustable quality slider + metadata stripped",
    ],
    seoTitle: "Free Image Resizer & PNG/JPG/WebP Converter | BeverlyFlow",
    seoDescription: "Resize images to 1024px or 2MP and convert between PNG, JPG, and WebP cleanly in your browser.",
    faqs: [
      {
        question: "Does converting strip EXIF and C2PA metadata too?",
        answer: "Yes. Re-encoding through the canvas drops all embedded EXIF, XMP, IPTC, and C2PA blocks.",
      },
    ],
  },
  {
    slug: "quality-report",
    path: "/tools/quality-report",
    apiPath: "/api/v1/quality-report",
    mcpTool: "compute_quality_report",
    name: "Quality Report (PSNR / SSIM)",
    shortDesc: "Compute real pixel-by-pixel PSNR (dB) and SSIM between your original and cleaned image.",
    tagline: "Actual math computed on your two images — never hardcoded numbers.",
    longIntro:
      "Upload your original export alongside any cleaned result to measure real Peak Signal-to-Noise Ratio (PSNR in dB), Structural Similarity Index (SSIM 0–1), Mean Absolute Error, and inspect both frames with a keyboard-accessible before/after slider.",
    credits: 0,
    creditLabel: "Free (0 credits)",
    status: "live",
    honestNote: "Computes real pixel-level PSNR (dB) and luminance SSIM directly on the two images you supply.",
    hue: 189,
    checklist: [
      "Real pixel-by-pixel PSNR (dB) calculation",
      "Real luminance SSIM similarity score (0–1)",
      "Interactive before/after comparison slider",
    ],
    seoTitle: "Real PSNR & SSIM Image Quality Report | BeverlyFlow",
    seoDescription: "Measure real PSNR (dB) and SSIM between original and cleaned images side-by-side in your browser.",
    faqs: [
      {
        question: "Are the PSNR and SSIM numbers real?",
        answer: "Yes. BeverlyFlow reads RGBA pixel buffers of both uploaded images in your browser and computes exact MSE, PSNR (dB), and windowed SSIM.",
      },
    ],
  },
  {
    slug: "batch",
    path: "/tools/batch",
    apiPath: "/api/v1/batch",
    mcpTool: "batch_clean",
    name: "Batch Cleaner (ZIP)",
    shortDesc: `Clean up to ${MAX_BATCH_IMAGES} images in one batch and export every cleaned PNG/JPG inside a single ZIP archive.`,
    tagline: "Sequential batch processing with per-file progress and one-click ZIP.",
    longIntro:
      `Drop up to ${MAX_BATCH_IMAGES} PNG, JPG, or WebP files at once. BeverlyFlow scans every file locally, strips metadata for free or runs paid cleaning passes sequentially, and bundles all finished outputs into a single ZIP archive.`,
    credits: 3,
    creditLabel: "Free metadata strip · 3 cr/image deep clean",
    status: "live",
    honestNote: `Supports up to ${MAX_BATCH_IMAGES} images per batch (15 MB per file).`,
    hue: 155,
    checklist: [
      `Up to ${MAX_BATCH_IMAGES} images per batch (PNG/JPG/WebP)`,
      "Per-file scan & progress status",
      "One-click ZIP archive download",
    ],
    seoTitle: "Batch AI Image Cleaner & ZIP Exporter | BeverlyFlow",
    seoDescription: `Clean up to ${MAX_BATCH_IMAGES} AI images at once—strip metadata or run regeneration passes and download everything as a ZIP.`,
    faqs: [
      {
        question: "How many images can I clean in one batch?",
        answer: `Up to ${MAX_BATCH_IMAGES} images per batch (up to 15 MB per file), downloadable individually or as a single ZIP archive.`,
      },
    ],
  },
  {
    slug: "video-watermark-remover",
    path: "/tools/video-watermark-remover",
    apiPath: "/api/v1/video-watermark-remover",
    mcpTool: "remove_video_watermark",
    name: "Video Metadata Privacy Cleaner",
    shortDesc: "Strip C2PA container metadata and run browser-local FFmpeg SynthID cleaning on MP4, MOV & WebM.",
    tagline: "Live browser-local FFmpeg WASM video cleaning — 720p free preview or 1080p up to 60 s on paid plans.",
    longIntro:
      "Upload MP4, MOV, or WebM clips up to 100 MB (10 s / 720p free preview, or 60 s / 1080p on paid plans). BeverlyFlow strips C2PA and container metadata and runs a light frame resampling, regrain, and audio re-encode pass directly in your browser using FFmpeg WebAssembly.",
    credits: 5,
    creditLabel: "Free 720p / 5 cr 1080p",
    status: "live",
    honestNote:
      "Runs locally in your browser with FFmpeg WebAssembly: strips container metadata (-map_metadata -1) and applies calibrated frame resampling/regrain designed to disrupt invisible watermarks.",
    hue: 38,
    checklist: [
      "MP4, MOV & WebM up to 100 MB (60 s paid / 10 s free)",
      "Strips C2PA, XMP & container metadata locally",
      "Frame resampling, subtle regrain & AAC audio re-encode",
    ],
    seoTitle: "Video Metadata Privacy Cleaner — C2PA & EXIF | BeverlyFlow",
    seoDescription:
      "Inspect and clean C2PA and container metadata in MP4, MOV and WebM videos you own, right in your browser.",
    faqs: [
      {
        question: "What video formats and lengths are supported?",
        answer:
          "MP4, MOV, and WebM up to 100 MB — up to 10 s (720p) free preview, or 60 s (1080p) on paid plans.",
      },
      {
        question: "Is my video uploaded to BeverlyFlow servers?",
        answer:
          "No. Video metadata stripping and frame re-encoding run locally in your browser using FFmpeg WebAssembly.",
      },
    ],
  },
] as const;

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}
