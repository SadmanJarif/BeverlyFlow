import { useCallback, useState } from "react";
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

const LIVE_TOOLS = TOOLS_REGISTRY.filter((t) => t.status !== "coming_soon");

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

export function HomePage() {
  const seo = SEO_PAGES["/"];
  const [devTab, setDevTab] = useState<"curl" | "js" | "python">("curl");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroToolActive, setHeroToolActive] = useState(false);

  const handleHeroPhaseChange = useCallback((phase: ToolPhase) => {
    setHeroToolActive(phase !== "idle");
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
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#120c2a]/70 py-1 pl-1 pr-3 text-[11.5px] font-medium text-violet-100 shadow-[0_8px_24px_-12px_rgba(139,92,246,0.9)] backdrop-blur-md">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" />
                      New
                    </span>
                    Free scan · No signup required
                  </span>

                  <h1 className="text-[34px] sm:text-[42px] lg:text-[52px] font-extrabold tracking-[-0.045em] leading-[1.02] text-balance">
                    <span className="block text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)]">
                      Remove AI watermarks.
                    </span>
                    <span className="block bg-gradient-to-r from-cyan-200 via-fuchsia-300 to-violet-300 bg-[length:200%_auto] bg-clip-text text-transparent animate-hero-shimmer drop-shadow-[0_0_28px_rgba(217,70,239,0.35)]">
                      Keep every pixel.
                    </span>
                  </h1>

                  <p className="max-w-[400px] text-[15px] sm:text-[16px] font-normal leading-relaxed text-slate-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                    Strip <span className="font-semibold text-white">C2PA</span>,{" "}
                    <span className="font-semibold text-white">EXIF</span> and invisible{" "}
                    <span className="font-semibold text-fuchsia-200">SynthID</span> traces in seconds — original
                    resolution, zero quality loss.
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
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-9">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-violet-200">
                  Forensic Pipeline · Verified Output
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.08] text-white text-balance">
                Precision watermark removal.{" "}
                <span className="bg-gradient-to-r from-violet-200 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
                  Zero visual compromise.
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/tools"
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4.5 py-2 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-white/[0.12] hover:shadow-[0_10px_30px_-10px_rgba(139,92,246,0.6)] backdrop-blur-md"
              >
                Explore all tools ({LIVE_TOOLS.length})
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* 12-Column Architectural Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* LEFT (7 cols): Interactive Pipeline Comparison Studio */}
            <div className="lg:col-span-7 relative overflow-hidden rounded-[26px] border border-white/15 bg-white/[0.045] backdrop-blur-xl p-4 sm:p-6 flex flex-col justify-between shadow-[0_28px_80px_-24px_rgba(0,0,0,0.75)]">
              {/* Top specular hairline + ambient violet aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/60 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-violet-500/15 blur-3xl"
              />

              {/* Studio chrome bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/[0.08] mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  <span className="text-xs sm:text-[13.5px] font-semibold text-white tracking-tight">
                    Live Pipeline Verification
                  </span>
                  <span className="hidden sm:inline rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10.5px] text-slate-300">
                    Original → Cleaned
                  </span>
                </div>
                <span className="rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 font-mono text-[10.5px] font-medium text-violet-200">
                  Drag · Zoom · ← →
                </span>
              </div>

              {/* Interactive Before/After Slider */}
              <div className="relative z-10 my-auto">
                <BeforeAfterSlider
                  beforeSrc="/demo-before.webp"
                  afterSrc="/demo-after.webp"
                  beforeLabel="Original"
                  afterLabel="BeverlyFlow Cleaned"
                />
              </div>

              {/* Clean bottom telemetry strip */}
              <div className="relative z-10 mt-5 space-y-3">
                <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/12 bg-white/[0.035] backdrop-blur-md">
                  <div className="px-3 py-3 text-center sm:text-left sm:px-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                      Resolution
                    </p>
                    <p className="mt-1 text-xs sm:text-[13.5px] font-semibold text-white">
                      100% Native
                    </p>
                  </div>
                  <div className="px-3 py-3 text-center sm:text-left sm:px-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      Verification
                    </p>
                    <p className="mt-1 text-xs sm:text-[13.5px] font-semibold text-white">
                      PSNR &amp; SSIM
                    </p>
                  </div>
                  <div className="px-3 py-3 text-center sm:text-left sm:px-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Retention
                    </p>
                    <p className="mt-1 text-xs sm:text-[13.5px] font-semibold text-white">
                      24h Auto-Purge
                    </p>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400 text-center sm:text-left">
                  {BRAND.honestDisclaimer}
                </p>
              </div>
            </div>

            {/* RIGHT (5 cols): Three Vibrant Gradient-Accent Technical Capability Cards */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* 01: Pixel Pass (Violet / Fuchsia Accent) */}
              <Link
                to="/tools/synthid-remover"
                className="group relative flex-1 overflow-hidden rounded-[22px] border border-violet-400/25 bg-white/[0.045] backdrop-blur-xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:border-violet-400/60 hover:bg-white/[0.07] hover:shadow-[0_20px_50px_-20px_rgba(139,92,246,0.55)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full bg-fuchsia-500/20 blur-2xl transition-opacity duration-200 group-hover:opacity-100 opacity-70"
                />
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/35 bg-gradient-to-br from-violet-500/25 to-fuchsia-500/20 text-violet-200 transition-transform duration-200 group-hover:scale-110">
                      <Layers className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet-300/90">
                        01 / Pixel Pass
                      </p>
                      <h3 className="text-[15.5px] font-semibold text-white">
                        SynthID &amp; Corner Sparkle Cleanup
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    Active
                  </span>
                </div>
                <p className="relative z-10 text-[13px] leading-relaxed text-slate-300">
                  Controlled diffusion disruption removes invisible watermark signals and repairs visible corner logos while keeping fine edges, grain, and texture intact.
                </p>
                <div className="relative z-10 flex flex-wrap items-center gap-2 pt-1 font-mono text-[10.5px] text-violet-100">
                  <span className="rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-1">
                    Low → X-High pass
                  </span>
                  <span className="rounded-lg border border-fuchsia-400/25 bg-fuchsia-500/10 px-2.5 py-1">
                    Manual brush mask
                  </span>
                </div>
              </Link>

              {/* 02: Local Binary Parser (Cyan / Emerald Accent) */}
              <Link
                to="/tools/metadata-remover"
                className="group relative flex-1 overflow-hidden rounded-[22px] border border-cyan-400/25 bg-white/[0.045] backdrop-blur-xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.07] hover:shadow-[0_20px_50px_-20px_rgba(34,211,238,0.45)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full bg-cyan-500/20 blur-2xl transition-opacity duration-200 group-hover:opacity-100 opacity-70"
                />
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-500/25 to-emerald-500/20 text-cyan-200 transition-transform duration-200 group-hover:scale-110">
                      <FileSearch className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300/90">
                        02 / Local Parser
                      </p>
                      <h3 className="text-[15.5px] font-semibold text-white">
                        Zero-Upload C2PA &amp; EXIF Strip
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                    Free
                  </span>
                </div>
                <p className="relative z-10 text-[13px] leading-relaxed text-slate-300">
                  Parses binary headers directly in your browser and strips provenance manifests, generation prompts, and camera metadata before anything is uploaded.
                </p>
                <div className="relative z-10 flex items-center justify-between gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.07] px-3 py-2 font-mono text-[11px]">
                  <span className="text-slate-100 tracking-wide">
                    caBX · JUMBF · XMP · EXIF
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold shrink-0">
                    <Check className="h-3.5 w-3.5" />
                    Stripped
                  </span>
                </div>
              </Link>

              {/* 03: Format Fidelity & Scale (Sky / Indigo Accent) */}
              <Link
                to="/tools/batch"
                className="group relative flex-1 overflow-hidden rounded-[22px] border border-sky-400/25 bg-white/[0.045] backdrop-blur-xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:border-sky-400/60 hover:bg-white/[0.07] hover:shadow-[0_20px_50px_-20px_rgba(56,189,248,0.45)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full bg-sky-500/20 blur-2xl transition-opacity duration-200 group-hover:opacity-100 opacity-70"
                />
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-gradient-to-br from-sky-500/25 to-indigo-500/20 text-sky-200 transition-transform duration-200 group-hover:scale-110">
                      <Cpu className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-sky-300/90">
                        03 / Format &amp; Scale
                      </p>
                      <h3 className="text-[15.5px] font-semibold text-white">
                        Lossless PNG In, Lossless PNG Out
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-200">
                    Lossless
                  </span>
                </div>
                <p className="relative z-10 text-[13px] leading-relaxed text-slate-300">
                  Original alpha channels and dimensions stay untouched. Export PNG, JPG, or WebP, clean up to 20 images as a ZIP batch, or automate via REST API &amp; MCP.
                </p>
                <div className="relative z-10 grid grid-cols-3 gap-2 pt-0.5 font-mono text-[10.5px] text-sky-100">
                  <span className="rounded-lg border border-sky-400/20 bg-sky-500/[0.08] px-2 py-1 text-center">
                    PNG · JPG · WebP
                  </span>
                  <span className="rounded-lg border border-indigo-400/20 bg-indigo-500/[0.08] px-2 py-1 text-center">
                    20× Batch ZIP
                  </span>
                  <span className="rounded-lg border border-violet-400/20 bg-violet-500/[0.08] px-2 py-1 text-center">
                    REST + MCP
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Security Trust Strip */}
      <section className="bg-white/[0.04] backdrop-blur-md border-y border-white/10 py-5">
        <div className="mx-auto max-w-6xl px-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-[13px] text-slate-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Files auto-deleted after 24h
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            <Check className="h-4 w-4 text-[#a78bfa]" />
            Free in-browser C2PA strip
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            <KeyRound className="h-4 w-4 text-[#38bdf8]" />
            Pay with crypto, no card needed
          </span>
        </div>
      </section>

      {/* 2. HOW IT WORKS — 4 Steps */}
      <section className="bg-transparent py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="text-center max-w-2xl mx-auto">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
              How It Works
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Four transparent steps from upload to clean export
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                desc: "Strip headers locally for free, or run mask-safe sparkle cleanup and edge diffusion regeneration.",
              },
              {
                step: "04",
                icon: Download,
                title: "Download",
                desc: "Compare before/after, verify real PSNR/SSIM if desired, and export PNG, JPG, or a batch ZIP.",
              },
            ].map((s) => (
              <div key={s.step} className="bf-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6c47ff]/20 text-[#c4b5fd]">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-slate-400">{s.step}</span>
                </div>
                <h3 className="text-base font-semibold text-white">{s.title}</h3>
                <p className="text-xs leading-relaxed text-slate-300">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TOOL SUITE — Live tools only */}
      <section className="bg-transparent py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
                Tool Suite
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Every image utility in one honest workflow
              </h2>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#c4b5fd] hover:text-white"
            >
              Explore all tools ({LIVE_TOOLS.length}) <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {LIVE_TOOLS.map((t, idx) => (
              <GlowCard
                key={t.slug}
                to={t.path}
                title={t.name}
                description={t.shortDesc}
                checklist={t.checklist}
                hue={GLOW_HUES[idx % GLOW_HUES.length]}
                creditLabel={t.creditLabel}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. STANDOUT FULL-BLEED "WE SEE WHAT'S HIDDEN" SECTION */}
      <WeSeeHiddenSection />

      {/* 5. PRICING — Unified PricingSection with live NOWPayments checkout */}
      <PricingSection compact id="pricing" redirectAfterLogin="/" />

      {/* 6. DEVELOPERS — API + MCP Tabbed Snippet (below Pricing) */}
      <section className="bg-transparent py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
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
                to="/dashboard/api"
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

      {/* 7. FAQ ACCORDION (8 items, first open) */}
      <section className="bg-transparent py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <div className="text-center mb-10">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
              FAQ
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Honest answers before you upload
            </h2>
          </div>

          <div className="bf-card divide-y divide-white/10">
            {HOME_FAQS.slice(0, 8).map((faq, i) => {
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

      {/* 8. FINAL CTA */}
      <section className="relative overflow-hidden bg-transparent py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-5">
          <div className="bf-card !rounded-[28px] px-6 py-12 sm:px-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Ready to clean your next export?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl mx-auto">
              Inspect C2PA headers free in your browser or start with 3 free credits—no credit card
              required.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#tool"
                className="btn-gradient !rounded-full inline-flex min-h-[48px] items-center gap-2 px-7 text-sm font-semibold text-white"
              >
                Remove a watermark free <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/pricing"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                See pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
