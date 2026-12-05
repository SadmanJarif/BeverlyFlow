import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Cpu,
  Download,
  FileSearch,
  KeyRound,
  Layers,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { BRAND } from "../../shared/config";
import { HOME_FAQS, SEO_PAGES } from "../../shared/seo";
import { TOOLS_REGISTRY } from "../../shared/tools";
import { AiLogoMarquee } from "../components/AiLogoMarquee";
import { BeforeAfterSlider } from "../components/BeforeAfterSlider";
import { BrandLogo } from "../components/BrandLogo";
import { SeoHead } from "../components/SeoHead";
import { ToolCard, type ToolPhase } from "../components/ToolCard";
import { WeSeeHiddenSection } from "../components/WeSeeHiddenSection";
import { GLOW_HUES, GlowCard } from "../components/ui/glow-card";
import PricingSection from "../components/ui/pricing-section";

const CODE_SNIPPETS: Record<"curl" | "js" | "python", string> = {
  curl: `# 1. Check account & credits
curl -s https://beverlyflow.xyz/api/v1/me \\
  -H "Authorization: Bearer bf_your_api_key"

# 2. Run a tool job (idempotent)
curl -s -X POST https://beverlyflow.xyz/api/v1/synthid-remover \\
  -H "Authorization: Bearer bf_your_api_key" \\
  -H "Idempotency-Key: req_2026_001" \\
  -H "Content-Type: application/json" \\
  -d '{"uploadId":"up_abc123","strength":"low"}'`,
  js: `const headers = {
  Authorization: "Bearer bf_your_api_key",
  "Content-Type": "application/json",
};

const me = await fetch("https://beverlyflow.xyz/api/v1/me", { headers }).then((r) => r.json());
const job = await fetch("https://beverlyflow.xyz/api/v1/synthid-remover", {
  method: "POST",
  headers: { ...headers, "Idempotency-Key": "req_2026_001" },
  body: JSON.stringify({ uploadId: "up_abc123", strength: "low" }),
}).then((r) => r.json());`,
  python: `import requests

headers = {"Authorization": "Bearer bf_your_api_key"}
me = requests.get("https://beverlyflow.xyz/api/v1/me", headers=headers).json()

job = requests.post(
    "https://beverlyflow.xyz/api/v1/synthid-remover",
    headers={**headers, "Idempotency-Key": "req_2026_001"},
    json={"uploadId": "up_abc123", "strength": "low"},
).json()`,
};

const USE_CASES = [
  {
    title: "Creators & Designers",
    description: "Ship crisp exports without bottom-right corner sparkles or bloated prompt headers.",
    checklist: [
      "Local browser C2PA & EXIF stripping",
      "Mask-safe Gemini sparkle cleanup",
      "Lossless PNG preserved for PNGs",
    ],
    hue: 255,
    to: "/tools/metadata-remover",
  },
  {
    title: "Studios & Agencies",
    description: "Run repeatable batch cleanups and verify output fidelity with real PSNR/SSIM metrics.",
    checklist: [
      "Batch up to 10 images + ZIP archive",
      "Real pixel-level PSNR & SSIM reports",
      "24h automatic private file purge",
    ],
    hue: 189,
    to: "/tools/batch",
  },
  {
    title: "Developers & Agents",
    description: "Automate media cleaning inside Claude Code, Cursor, Codex, or CI pipelines.",
    checklist: [
      "Scoped bf_ API keys with usage stats",
      "Idempotent /api/v1/<tool> endpoints",
      "Remote Streamable-HTTP MCP server",
    ],
    hue: 155,
    to: "/mcp",
  },
  {
    title: "Privacy-First Teams",
    description: "Inspect every header locally before uploading a single byte to any server.",
    checklist: [
      "Read-only C2PA/XMP binary parser",
      "Signed URLs with zero public listing",
      "Delete account & files anytime",
    ],
    hue: 220,
    to: "/tools/metadata-inspector",
  },
];

const COMPARISON_ROWS = [
  {
    capability: "Strict C2PA / JUMBF / XMP header parsing",
    bf: true,
    manual: false,
    metaOnly: true,
    other: true,
  },
  {
    capability: "Browser-local metadata strip (zero upload)",
    bf: true,
    manual: true,
    metaOnly: true,
    other: false,
  },
  {
    capability: "Mask-composited Gemini corner sparkle fix",
    bf: true,
    manual: false,
    metaOnly: false,
    other: true,
  },
  {
    capability: "Controlled diffusion pass (Low → X-High)",
    bf: true,
    manual: false,
    metaOnly: false,
    other: true,
  },
  {
    capability: "Real pixel-computed PSNR & SSIM report",
    bf: true,
    manual: false,
    metaOnly: false,
    other: false,
  },
  {
    capability: "Remote MCP server + scoped REST API v1",
    bf: true,
    manual: false,
    metaOnly: false,
    other: false,
  },
];

export function HomePage() {
  const seo = SEO_PAGES["/"];
  const [devTab, setDevTab] = useState<"curl" | "js" | "python">("curl");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [publicStats, setPublicStats] = useState<{ imagesProcessed: number; accounts: number } | null>(null);
  const [heroToolActive, setHeroToolActive] = useState(false);

  const handleHeroPhaseChange = useCallback((phase: ToolPhase) => {
    setHeroToolActive(phase !== "idle");
  }, []);

  useEffect(() => {
    fetch("/api/stats/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { imagesProcessed?: number; accounts?: number } | null) => {
        if (d && typeof d.imagesProcessed === "number") {
          setPublicStats({
            imagesProcessed: Number(d.imagesProcessed),
            accounts: Number(d.accounts ?? 0),
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead title={seo.title} description={seo.description} path="/" seoConfig={seo} />

      {/* 1. MINIMAL FITTED HERO — Top-Middle Logo, Left Text + Compact Upload Box, Right Unobstructed Emperor */}
      <section className="relative bg-transparent px-4 sm:px-6 pt-5 sm:pt-7 lg:pt-8 pb-10 sm:pb-12">
        <div
          className={`relative mx-auto w-full max-w-[1280px] overflow-hidden md:rounded-[24px] lg:rounded-[28px] md:border md:border-white/15 md:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.75)] flex flex-col md:flex-row md:items-center transition-all ${
            heroToolActive
              ? "md:min-h-[580px]"
              : "md:min-h-[520px] lg:min-h-[580px] xl:min-h-[620px]"
          }`}
        >
          {/* Centered top-middle logo inside Hero (transparent, no bar/pill behind it) */}
          <div className="relative z-20 mb-4 flex justify-center md:mb-0 md:absolute md:top-5 lg:top-6 md:left-1/2 md:-translate-x-1/2">
            <Link
              to="/"
              aria-label="BeverlyFlow home"
              className="inline-flex items-center rounded-xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
            >
              <BrandLogo size="sm" />
            </Link>
          </div>

          {/* Desktop / Tablet (md+): Emperor background fitted cleanly so the guy on the right is fully visible */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
            <picture className="block h-full w-full">
              <source
                type="image/avif"
                srcSet="/hero/hero-emperor-army-960.avif 960w, /hero/hero-emperor-army-1280.avif 1280w"
                sizes="(max-width: 1280px) 100vw, 1280px"
              />
              <source
                type="image/webp"
                srcSet="/hero/hero-emperor-army-960.webp 960w, /hero/hero-emperor-army-1280.webp 1280w"
                sizes="(max-width: 1280px) 100vw, 1280px"
              />
              <img
                src="/hero/hero-emperor-army-original.jpg"
                width={1280}
                height={720}
                alt=""
                fetchPriority="high"
                className="h-full w-full object-cover md:object-[88%_34%] lg:object-[78%_32%]"
              />
            </picture>
            {/* Soft left-side readability gradient ONLY behind left text & box; 0% over the Emperor */}
            <div
              className="absolute inset-0 transition-opacity duration-300"
              style={{
                background: heroToolActive
                  ? "rgba(8, 6, 20, 0.62)"
                  : "linear-gradient(90deg, rgba(6,4,18,0.74) 0%, rgba(6,4,18,0.44) 30%, rgba(6,4,18,0.12) 45%, rgba(6,4,18,0) 53%)",
              }}
            />
          </div>

          {/* Foreground: Left text + upload box (expands smoothly when an image is loaded) */}
          <div className="relative z-10 w-full md:px-7 lg:px-10 md:pt-16 md:pb-8 lg:pt-16 lg:pb-10">
            <div
              className={
                heroToolActive
                  ? "mx-auto w-full max-w-[820px] space-y-4"
                  : "w-full md:max-w-[355px] lg:max-w-[435px] xl:max-w-[460px] space-y-4 sm:space-y-5 text-left"
              }
            >
              {!heroToolActive && (
                <div className="space-y-2.5">
                  <h1 className="text-[32px] sm:text-4xl lg:text-[46px] font-bold tracking-[-0.035em] leading-[1.06] text-white text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.55)]">
                    Remove AI watermarks.
                    <br />
                    <span className="bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-[#c4b5fd] bg-clip-text text-transparent">
                      Keep every pixel.
                    </span>
                  </h1>

                  <p className="text-[14.5px] sm:text-[15.5px] text-slate-100/95 leading-snug max-w-[390px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                    Strip C2PA, EXIF, and invisible SynthID traces in seconds.
                  </p>
                </div>
              )}

              {/* Compact frosted-glass upload box (stays mounted in same slot across phases) */}
              <ToolCard
                mediaTabs={["image"]}
                compactHero
                onPhaseChange={handleHeroPhaseChange}
              />

              {/* Mobile (<768px): full uncropped 16:9 Emperor image right below text + box */}
              {!heroToolActive && (
                <div className="md:hidden pt-1">
                  <div className="relative overflow-hidden rounded-2xl border border-white/15 aspect-video w-full shadow-[0_18px_48px_rgba(0,0,0,0.55)]">
                    <picture className="block h-full w-full">
                      <source
                        type="image/avif"
                        srcSet="/hero/hero-emperor-army-960.avif 960w, /hero/hero-emperor-army-1280.avif 1280w"
                        sizes="100vw"
                      />
                      <source
                        type="image/webp"
                        srcSet="/hero/hero-emperor-army-960.webp 960w, /hero/hero-emperor-army-1280.webp 1280w"
                        sizes="100vw"
                      />
                      <img
                        src="/hero/hero-emperor-army-original.jpg"
                        width={1280}
                        height={720}
                        alt="Blue halftone emperor in laurel and cape waving across an open field to his army"
                        fetchPriority="high"
                        className="h-full w-full object-cover object-center"
                      />
                    </picture>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 1B. AI GENERATOR MARQUEE + ARCHITECTURAL FORENSIC PROOF STUDIO */}
      <section className="relative z-10 bg-transparent pt-0 pb-16 sm:pb-24">
        {/* AI Generator Marquee */}
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 [&>div]:mt-0">
          <AiLogoMarquee />
        </div>

        {/* Forensic Engine Asymmetric Proof Studio */}
        <div className="mx-auto mt-14 sm:mt-16 max-w-[1280px] px-4 sm:px-6">
          {/* Editorial Section Header */}
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c4b5fd]">
                Forensic Pipeline · Verified Output
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.03em] leading-[1.1] text-white text-balance">
                Precision watermark removal.
                <span className="text-slate-300 font-medium"> Zero visual compromise.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                {publicStats && publicStats.imagesProcessed >= 100 ? (
                  <>
                    <span className="font-mono text-xs font-semibold text-white tabular-nums">
                      {publicStats.imagesProcessed.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-300">images cleaned</span>
                  </>
                ) : (
                  <span className="font-mono text-[11px] font-medium text-slate-200">
                    Edge pipeline online
                  </span>
                )}
              </div>
              <Link
                to="/tools"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.1] backdrop-blur-md"
              >
                Explore all 7 tools
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 12-Column Architectural Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* LEFT (7 cols): Interactive Pipeline Comparison Studio */}
            <div className="lg:col-span-7 relative overflow-hidden rounded-[24px] border border-white/12 bg-white/[0.04] backdrop-blur-xl p-4 sm:p-6 flex flex-col justify-between shadow-[0_24px_70px_-24px_rgba(0,0,0,0.7)]">
              {/* Subtle top specular hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
              />

              {/* Studio chrome bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <span className="text-xs sm:text-[13px] font-semibold text-white">
                    Live Pipeline Verification
                  </span>
                  <span className="hidden sm:inline text-xs text-slate-400">
                    / Original vs. Cleaned
                  </span>
                </div>
                <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-slate-300">
                  Drag · Zoom 3× · ← →
                </span>
              </div>

              {/* Interactive Before/After Slider */}
              <div className="my-auto">
                <BeforeAfterSlider
                  beforeSrc="/demo-before.webp"
                  afterSrc="/demo-after.webp"
                  beforeLabel="Original"
                  afterLabel="BeverlyFlow Cleaned"
                />
              </div>

              {/* Clean bottom telemetry strip */}
              <div className="mt-4 space-y-2.5">
                <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="px-3 py-2.5 text-center sm:text-left sm:px-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Resolution
                    </p>
                    <p className="mt-0.5 text-xs sm:text-[13px] font-semibold text-white">
                      100% Native
                    </p>
                  </div>
                  <div className="px-3 py-2.5 text-center sm:text-left sm:px-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Verification
                    </p>
                    <p className="mt-0.5 text-xs sm:text-[13px] font-semibold text-white">
                      PSNR &amp; SSIM
                    </p>
                  </div>
                  <div className="px-3 py-2.5 text-center sm:text-left sm:px-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Retention
                    </p>
                    <p className="mt-0.5 text-xs sm:text-[13px] font-semibold text-white">
                      24h Auto-Purge
                    </p>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400 text-center sm:text-left">
                  {BRAND.honestDisclaimer}
                </p>
              </div>
            </div>

            {/* RIGHT (5 cols): Three Architectural Technical Capability Cards */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* 01: Pixel Pass */}
              <div className="group relative flex-1 overflow-hidden rounded-[22px] border border-white/12 bg-white/[0.04] backdrop-blur-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-white/25 hover:bg-white/[0.06]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-[#c4b5fd]">
                      <Layers className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        01 / Pixel Pass
                      </p>
                      <h3 className="text-[15.5px] font-semibold text-white">
                        SynthID &amp; Corner Sparkle Cleanup
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    Active
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  Controlled diffusion disruption removes invisible watermark signals and repairs visible corner logos while keeping fine edges, grain, and texture intact.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10.5px] text-slate-300">
                  <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1">
                    Low → X-High pass
                  </span>
                  <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1">
                    Manual brush mask
                  </span>
                </div>
              </div>

              {/* 02: Local Binary Parser */}
              <div className="group relative flex-1 overflow-hidden rounded-[22px] border border-white/12 bg-white/[0.04] backdrop-blur-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-white/25 hover:bg-white/[0.06]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-[#7dd3fc]">
                      <FileSearch className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        02 / Local Parser
                      </p>
                      <h3 className="text-[15.5px] font-semibold text-white">
                        Zero-Upload C2PA &amp; EXIF Strip
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#a78bfa]/35 bg-[#6c47ff]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#e9d5ff]">
                    Free
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  Parses binary headers directly in your browser and strips provenance manifests, generation prompts, and camera metadata before anything is uploaded.
                </p>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px]">
                  <span className="text-slate-200 tracking-wide">
                    caBX · JUMBF · XMP · EXIF
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold shrink-0">
                    <Check className="h-3.5 w-3.5" />
                    Stripped
                  </span>
                </div>
              </div>

              {/* 03: Format Fidelity & Scale */}
              <div className="group relative flex-1 overflow-hidden rounded-[22px] border border-white/12 bg-white/[0.04] backdrop-blur-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-white/25 hover:bg-white/[0.06]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-sky-300">
                      <Cpu className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        03 / Format &amp; Scale
                      </p>
                      <h3 className="text-[15.5px] font-semibold text-white">
                        Lossless PNG In, Lossless PNG Out
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-200">
                    Lossless
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  Original alpha channels and dimensions stay untouched. Export PNG, JPG, or WebP, clean up to 20 images as a ZIP batch, or automate via REST API &amp; MCP.
                </p>
                <div className="grid grid-cols-3 gap-2 pt-0.5 font-mono text-[10.5px] text-slate-200">
                  <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-center">
                    PNG · JPG · WebP
                  </span>
                  <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-center">
                    20× Batch ZIP
                  </span>
                  <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-center">
                    REST + MCP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Security Trust Bar */}
      <section className="border-y border-white/10 bg-white/[0.03] backdrop-blur-md py-6">
        <div className="mx-auto max-w-6xl px-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-[13px] text-slate-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Files auto-deleted after 24h (hourly purge)
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            <Check className="h-4 w-4 text-[#a78bfa]" />
            In-browser C2PA scan · PNG preserved
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            <KeyRound className="h-4 w-4 text-[#38bdf8]" />
            SHA-256 scoped API keys &amp; HMAC-verified crypto checkout
          </span>
        </div>
      </section>

      {/* 2. HOW IT WORKS — 4 Steps */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="text-center max-w-2xl mx-auto">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#38bdf8]">
              How It Works
            </span>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Four transparent steps from upload to clean export
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                icon: Upload,
                title: "Upload",
                desc: "Drop, Ctrl+V paste, import an HTTPS URL, or queue up to 20 PNG/JPG/WebP images.",
              },
              {
                step: "02",
                icon: FileSearch,
                title: "Validate",
                desc: "Your browser inspects real C2PA caBX/JUMBF boxes, XMP packets, EXIF tags, and corner sparkles locally.",
              },
              {
                step: "03",
                icon: ShieldCheck,
                title: "Clean",
                desc: "Strip headers locally for free, or run mask-safe sparkle cleanup and Workers AI diffusion regeneration.",
              },
              {
                step: "04",
                icon: Download,
                title: "Download",
                desc: "Compare before/after, verify real PSNR/SSIM if desired, and export PNG, JPG, or a batch ZIP.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="bf-card p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6c47ff]/20 text-[#c4b5fd]">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-slate-500">{s.step}</span>
                </div>
                <h3 className="text-base font-semibold text-white">{s.title}</h3>
                <p className="text-xs leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TOOLS GRID — GlowCards */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#9e7aff]">
                Tool Suite
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Every image utility in one honest workflow
              </h2>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#a5b4fc] hover:text-white"
            >
              View all 10 tools <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TOOLS_REGISTRY.map((t, idx) => (
              <GlowCard
                key={t.slug}
                to={t.path}
                title={t.name}
                description={t.shortDesc}
                checklist={t.checklist}
                hue={GLOW_HUES[idx % GLOW_HUES.length]}
                creditLabel={t.creditLabel}
                comingSoon={t.status === "coming_soon"}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. USE CASES — GlowCards */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#38bdf8]">
              Use Cases
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Built for creators, studios, and engineering teams
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {USE_CASES.map((u) => (
              <GlowCard
                key={u.title}
                to={u.to}
                title={u.title}
                description={u.description}
                checklist={u.checklist}
                hue={u.hue}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. DEVELOPERS — API + MCP Tabbed Snippet */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-6xl px-5 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9e7aff]">
              Developers · API &amp; MCP
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Automate cleaning from code or AI coding agents
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Mint scoped <code className="text-[#c4b5fd]">bf_</code> API keys in your dashboard,
              call idempotent <code className="text-[#c4b5fd]">/api/v1/&lt;tool&gt;</code> endpoints,
              or connect our remote Streamable-HTTP MCP server to Claude, Cursor, VS Code, Windsurf,
              Cline, and Zed.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/dashboard#api-keys"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6c47ff] px-5 text-sm font-semibold text-white hover:bg-[#5a36e6]"
              >
                <KeyRound className="h-4 w-4" /> Get your API key
              </Link>
              <Link
                to="/mcp"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                MCP Setup
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 bf-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="inline-flex gap-1">
                {(["curl", "js", "python"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDevTab(t)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold uppercase transition-colors cursor-pointer ${
                      devTab === t
                        ? "bg-[#6c47ff] text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {t === "js" ? "JavaScript" : t}
                  </button>
                ))}
              </div>
              <a href="/docs" className="text-xs font-medium text-[#c4b5fd] hover:underline">
                OpenAPI Docs →
              </a>
            </div>
            <pre className="overflow-x-auto p-5 text-[12.5px] leading-relaxed font-mono text-indigo-100">
              <code>{CODE_SNIPPETS[devTab]}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 6. FACTUAL COMPARISON TABLE */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-5xl px-5">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#38bdf8]">
              Factual Comparison
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              How BeverlyFlow compares to common workflows
            </h2>
          </div>

          <div className="bf-card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-300">
                <tr>
                  <th className="py-3.5 px-5">Capability</th>
                  <th className="py-3.5 px-4 text-[#c4b5fd]">BeverlyFlow</th>
                  <th className="py-3.5 px-4">Manual / Screenshot</th>
                  <th className="py-3.5 px-4">Metadata-only tools</th>
                  <th className="py-3.5 px-4">Generic web tools</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08]">
                {COMPARISON_ROWS.map((r) => (
                  <tr key={r.capability}>
                    <td className="py-3.5 px-5 font-medium text-slate-100">{r.capability}</td>
                    {[r.bf, r.manual, r.metaOnly, r.other].map((val, idx) => (
                      <td key={idx} className="py-3.5 px-4">
                        {val ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6c47ff]/30 text-[#e9d5ff]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-slate-400">
                            <X className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6B. GLASS PIPELINE CTA BANNER (no shader canvas — global purple radial glows behind glass) */}
      <section className="py-12 bg-transparent">
        <div className="mx-auto max-w-6xl px-5">
          <div className="bf-card !rounded-[24px] px-7 py-12 sm:px-12 sm:py-16">
            <div className="relative z-10 max-w-xl space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-200">
                Instant Browser &amp; API Pipeline
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Strip metadata locally or regenerate via edge diffusion
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                Inspect C2PA manifests and scrub EXIF/XMP headers free in your browser—or run
                full diffusion regeneration and 20-image batch ZIP exports with 3 free starter credits.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/signup"
                  className="btn-gradient !rounded-full inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Start cleaning free <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/developers"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  Explore API &amp; MCP
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6C. STANDOUT FULL-BLEED "WE SEE WHAT'S HIDDEN" SECTION (Statues + Torn-Sky Eye) */}
      <WeSeeHiddenSection />

      {/* 7. PRICING — Unified PricingSection with live NOWPayments checkout */}
      <PricingSection compact id="pricing" redirectAfterLogin="/" />

      {/* 8. FAQ ACCORDION */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-3xl px-5">
          <div className="text-center mb-10">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#38bdf8]">
              FAQ
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Honest answers before you upload
            </h2>
          </div>

          <div className="bf-card divide-y divide-white/10">
            {HOME_FAQS.slice(0, 10).map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-300 transition-transform ${
                        open ? "rotate-180 text-[#c4b5fd]" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-slate-200">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA — Transparent over Global Purple Radial */}
      <section className="relative overflow-hidden border-t border-white/10 bg-transparent py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5">
          <div className="bf-card !rounded-[28px] px-6 py-14 sm:px-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Ready to clean your next export?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl mx-auto">
              Inspect C2PA headers free in your browser or create an account for 3 free credits—no
              credit card required.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/signup"
                className="btn-gradient !rounded-full inline-flex min-h-[48px] items-center gap-2 px-7 text-sm font-semibold text-white"
              >
                Get started free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/tools"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                Browse all tools
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
