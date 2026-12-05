import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Download,
  FileSearch,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { BRAND, PLANS } from "../../shared/config";
import { HOME_FAQS, SEO_PAGES } from "../../shared/seo";
import { TOOLS_REGISTRY } from "../../shared/tools";
import { AiLogoMarquee } from "../components/AiLogoMarquee";
import { BeforeAfterSlider } from "../components/BeforeAfterSlider";
import { SeoHead } from "../components/SeoHead";
import ShaderBackground from "../components/ShaderBackground";
import { Starfield } from "../components/Starfield";
import { ToolCard } from "../components/ToolCard";
import { GLOW_HUES, GlowCard } from "../components/ui/glow-card";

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

  useEffect(() => {
    fetch("/api/stats/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { imagesProcessed?: number; accounts?: number } | null) => {
        if (d && Number(d.imagesProcessed) >= 50) {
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

      {/* 1. HERO — Emperor Dither Art + Starfield + 2-Col Structure + AI Logo Marquee + 4-Tile Row */}
      <section className="relative overflow-hidden bg-[#050814] pt-10 pb-20 sm:pt-14 sm:pb-24">
        {/* Emperor dither hero art background with AA dark navy gradient overlay */}
        <picture className="pointer-events-none absolute inset-0 h-full w-full">
          <img
            src="/hero-bg-1600.webp"
            srcSet="/hero-bg-960.webp 960w, /hero-bg-1600.webp 1600w"
            sizes="100vw"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="h-full w-full object-cover object-center opacity-35"
          />
        </picture>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050814]/85 via-[#071028]/78 to-[#050814]"
        />
        <Starfield />

        <div className="relative z-10 mx-auto max-w-6xl px-5">
          {/* Desktop 2-col, Mobile stacked */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 text-left space-y-5">
              <Link
                to="/mcp"
                className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/35 bg-[#0a1636]/80 px-3.5 py-1.5 text-xs font-semibold text-[#bae6fd] hover:border-[#38bdf8] transition-colors backdrop-blur"
              >
                <span className="rounded-full bg-[#38bdf8]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                  New
                </span>
                <span>MCP server for Claude &amp; Cursor →</span>
              </Link>

              <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-[-0.03em] leading-[1.06] text-white text-balance">
                Remove AI watermarks.
                <br />
                <span className="bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-[#a5b4fc] bg-clip-text text-transparent">
                  Keep every pixel.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
                Strip C2PA, XMP, and EXIF metadata locally in your browser, clean visible Gemini
                corner sparkles, and disrupt invisible SynthID-class signals in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a href="#tool" className="btn-gradient !text-[15px]">
                  Clean an image free
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link to="/developers" className="btn-gradient-ghost !px-5">
                  <Code2 className="h-4 w-4 text-[#38bdf8]" />
                  API &amp; MCP docs
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#38bdf8]" /> 3 free credits
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#38bdf8]" /> No card
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#38bdf8]" /> Files auto-deleted in 24h–7d
                </span>
              </div>
            </div>

            {/* Right Column: Live Upload Dropzone Glass Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/15 bg-[#0a122b]/70 p-2 sm:p-3 backdrop-blur-xl shadow-[0_24px_64px_-20px_rgba(0,0,0,0.75)] text-[#0d0d0d]">
                <ToolCard mediaTabs={["image"]} />
              </div>
            </div>
          </div>

          {/* AI Generator Logo Marquee */}
          <AiLogoMarquee />

          {/* 4-Tile Glass Feature Row */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                to: "/tools/synthid-remover",
                icon: ShieldCheck,
                title: "SynthID Cleaner",
                desc: "Controlled Workers AI diffusion pass (Low → X-High) to disrupt invisible pixel signals.",
              },
              {
                to: "/tools/gemini-logo-remover",
                icon: Sparkles,
                title: "Gemini Sparkle Remover",
                desc: "Mask-composited bottom-right corner cleanup that leaves the rest of your frame untouched.",
              },
              {
                to: "/tools/metadata-remover",
                icon: FileSearch,
                title: "Metadata & C2PA Stripper",
                desc: "Parse and strip C2PA JUMBF, XMP, IPTC, and EXIF headers locally in your browser.",
              },
              {
                to: "/tools/batch",
                icon: Code2,
                title: "Batch ZIP + REST API",
                desc: "Clean up to 10 images into one ZIP, or automate via /api/v1 and remote MCP.",
              },
            ].map((tile) => (
              <Link
                key={tile.title}
                to={tile.to}
                className="group rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#38bdf8]/50 hover:bg-white/[0.08] hover:shadow-[0_12px_32px_-12px_rgba(56,189,248,0.35)]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#38bdf8]/15 text-[#7dd3fc] group-hover:bg-[#38bdf8]/25">
                  <tile.icon className="h-4.5 w-4.5" />
                </span>
                <h2 className="mt-3 text-sm font-semibold text-white group-hover:text-[#bae6fd]">
                  {tile.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300/85">{tile.desc}</p>
              </Link>
            ))}
          </div>

          {/* Real Sample Before/After Slider */}
          <div className="mt-14 mx-auto max-w-4xl rounded-3xl border border-white/12 bg-[#090f24]/90 p-5 sm:p-7 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9e7aff]">
                  Real Pipeline Sample
                </p>
                <h2 className="text-lg font-semibold text-white">
                  Drag or use arrow keys to inspect Original vs. Cleaned output
                </h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-mono text-slate-300">
                Generated with BeverlyFlow pipeline
              </span>
            </div>
            <BeforeAfterSlider
              beforeSrc="/demo-before.webp"
              afterSrc="/demo-after.webp"
              beforeLabel="Original"
              afterLabel="BeverlyFlow Cleaned"
            />
            <p className="mt-3 text-center text-[11.5px] text-slate-400">
              {BRAND.honestDisclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* Conditional Trust Strip — ONLY rendered if D1 has real volume >= 50 */}
      {publicStats && (
        <section className="border-y border-white/10 bg-[#070c1e] py-6">
          <div className="mx-auto max-w-5xl px-5 flex flex-wrap items-center justify-center gap-10 text-center">
            <div>
              <p className="text-2xl font-bold font-mono text-white">
                {publicStats.imagesProcessed.toLocaleString()}+
              </p>
              <p className="text-xs text-slate-400">Real images processed on D1</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-white">
                {publicStats.accounts.toLocaleString()}+
              </p>
              <p className="text-xs text-slate-400">Registered accounts</p>
            </div>
          </div>
        </section>
      )}

      {/* 2. HOW IT WORKS — 4 Steps */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#38bdf8]">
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
                desc: "Drop, paste, or select PNG, JPG, or WebP up to 15 MB (or up to 10 files in a batch).",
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
                className="rounded-2xl border border-white/10 bg-[#090f24] p-6 space-y-3"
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

          <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#040711] overflow-hidden shadow-2xl">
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
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t === "js" ? "JavaScript" : t}
                  </button>
                ))}
              </div>
              <a href="/docs" className="text-xs font-medium text-[#a5b4fc] hover:underline">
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
            <span className="text-xs font-semibold uppercase tracking-widest text-[#38bdf8]">
              Factual Comparison
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              How BeverlyFlow compares to common workflows
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#090f24]">
            <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">Capability</th>
                  <th className="py-3.5 px-4 text-[#c4b5fd]">BeverlyFlow</th>
                  <th className="py-3.5 px-4">Manual / Screenshot</th>
                  <th className="py-3.5 px-4">Metadata-only tools</th>
                  <th className="py-3.5 px-4">Generic web tools</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07]">
                {COMPARISON_ROWS.map((r) => (
                  <tr key={r.capability}>
                    <td className="py-3.5 px-5 font-medium text-slate-200">{r.capability}</td>
                    {[r.bf, r.manual, r.metaOnly, r.other].map((val, idx) => (
                      <td key={idx} className="py-3.5 px-4">
                        {val ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6c47ff]/25 text-[#c4b5fd]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-slate-500">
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

      {/* 6B. CONTAINED GRADIENT BLINDS CTA BANNER */}
      <section className="py-12 bg-transparent">
        <div className="mx-auto max-w-6xl px-5">
          <div className="relative overflow-hidden rounded-[24px] border border-white/12 px-7 py-12 sm:px-12 sm:py-16 shadow-2xl">
            <ShaderBackground variant="blinds" mode="fill" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(105deg, rgba(7,10,20,0.86) 0%, rgba(7,10,20,0.56) 44%, rgba(7,10,20,0.22) 100%)",
              }}
            />
            <div className="relative z-10 max-w-xl space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-sky-200 backdrop-blur-sm">
                Instant Browser &amp; API Pipeline
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Strip metadata locally or regenerate via edge diffusion
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                Inspect C2PA manifests and scrub EXIF/XMP headers free in your browser—or run
                full diffusion regeneration and batch ZIP exports with 3 free starter credits.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/signup"
                  className="btn-gradient inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Start cleaning free <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/developers"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-black/30 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-black/45 transition-colors"
                >
                  Explore API &amp; MCP
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRICING TEASER — 3 Real Plans from Config */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9e7aff]">
              Pricing
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Start free with 3 credits. Scale when you need volume.
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Transparent monthly and yearly plans via NOWPayments crypto, with a $1 1-day trial on every tier.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PLANS.slice(0, 3).map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between ${
                  plan.featured
                    ? "border-[#6c47ff] bg-[#0e1534] shadow-[0_20px_50px_-24px_rgba(108,71,255,0.45)]"
                    : "border-white/10 bg-[#090f24]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                    {plan.featured && (
                      <span className="rounded-full bg-[#6c47ff] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{plan.description}</p>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-white">${plan.monthlyUsd}</span>
                    <span className="text-xs text-slate-400">/month (${plan.yearlyTotalUsd}/yr)</span>
                  </div>
                  <p className="mt-1 text-xs font-mono text-[#c4b5fd]">
                    {plan.credits.toLocaleString()} credits / month
                  </p>
                  <ul className="mt-5 space-y-2 text-xs text-slate-300">
                    {plan.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#38bdf8] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/pricing"
                  className={`mt-6 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors ${
                    plan.featured
                      ? "bg-[#6c47ff] text-white hover:bg-[#5a36e6]"
                      : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
                  }`}
                >
                  Choose {plan.name} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section className="border-t border-white/10 bg-transparent py-20">
        <div className="mx-auto max-w-3xl px-5">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#38bdf8]">
              FAQ
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Honest answers before you upload
            </h2>
          </div>

          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#090f24]/85 backdrop-blur-sm">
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
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        open ? "rotate-180 text-[#9e7aff]" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-slate-300">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA — Torn Moon Finale */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#070a14] py-24 sm:py-28">
        <picture aria-hidden="true" className="pointer-events-none absolute inset-0">
          <source media="(min-width: 768px)" srcSet="/torn-moon-1600.webp" type="image/webp" />
          <img
            src="/torn-moon-960.webp"
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-center opacity-45"
          />
        </picture>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070a14]/85 via-[#070a14]/55 to-[#070a14]/90"
        />
        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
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
              className="btn-gradient inline-flex min-h-[48px] items-center gap-2 rounded-full px-7 text-sm font-semibold text-white"
            >
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-black/35 px-6 text-sm font-semibold text-white backdrop-blur-sm hover:bg-black/50 transition-colors"
            >
              Browse all tools
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
