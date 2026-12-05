import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  Eye,
  Film,
  Image as ImageIcon,
  Lock,
  Megaphone,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { BRAND, SUPPORTED_MODEL_CHIPS } from "../../shared/config";
import { HOME_FAQS, SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";
import { ToolCard } from "../components/ToolCard";

function HeroPlatformIcons() {
  return (
    <span className="inline-flex items-center align-middle mx-2 -space-x-2.5 translate-y-[-2px]">
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#FF0000] text-white ring-[3px] ring-white shadow-sm"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d="M10 8.5v7l6-3.5-6-3.5z" />
        </svg>
      </span>
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#1877F2] text-white ring-[3px] ring-white shadow-sm"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
        </svg>
      </span>
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#010101] text-white ring-[3px] ring-white shadow-sm"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d="M16.6 5.8A4.1 4.1 0 0 1 15 2.5h-2.6v11.7a2.4 2.4 0 1 1-1.7-2.3V9.2a5 5 0 1 0 4.3 5V8.6a6.7 6.7 0 0 0 3.9 1.3V7.3a4.1 4.1 0 0 1-2.3-1.5z" />
        </svg>
      </span>
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full text-white ring-[3px] ring-white shadow-sm"
        style={{
          background:
            "linear-gradient(45deg,#feda75,#fa7e1e 30%,#d62976 60%,#962fbf 80%,#4f5bd5)",
        }}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2">
          <rect x="4" y="4" width="16" height="16" rx="5" />
          <circle cx="12" cy="12" r="3.5" />
          <circle cx="17.2" cy="6.8" r="0.9" className="fill-current stroke-none" />
        </svg>
      </span>
    </span>
  );
}

export function HomePage() {
  const seo = SEO_PAGES["/"];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const detectorRows = [
    {
      detector: "C2PA Content Credentials",
      signal: "Signed JUMBF manifest",
      before: "Present",
      after: "Removed",
    },
    {
      detector: "EXIF / XMP / PNG metadata",
      signal: "Generator & prompt headers",
      before: "Present",
      after: "Stripped",
    },
    {
      detector: "Visible corner sparkle",
      signal: "Bottom-right AI overlay",
      before: "Visible",
      after: "Inpainted",
    },
    {
      detector: "SynthID-class pixel signal",
      signal: "Invisible frequency watermark",
      before: "Embedded",
      after: "Disrupted*",
    },
  ];

  const sixSignals = [
    { name: "C2PA Content Credential", sub: "Signed AI provenance manifest", status: "Removed" },
    { name: "XMP / IPTC AI flag", sub: "Platform-readable 'AI Info' header", status: "Removed" },
    { name: "EXIF generator block", sub: "Model & software camera tags", status: "Removed" },
    { name: "PNG prompt text chunks", sub: "Workflow & seed metadata", status: "Removed" },
    { name: "Visible corner sparkle", sub: "Bottom-right generator mark", status: "Inpainted" },
    { name: "SynthID-class pixel signal", sub: "Diffusion regeneration pass", status: "Disrupted" },
  ];

  return (
    <div>
      <SeoHead title={seo.title} description={seo.description} path="/" seoConfig={seo} />

      {/* 1. HERO (white + faint lavender 48px grid) */}
      <section className="relative overflow-hidden bg-white pt-12 pb-20 sm:pt-16 sm:pb-24">
        <div className="pointer-events-none absolute inset-0 bf-hero-grid" />

        <div className="relative mx-auto max-w-[1152px] px-4 sm:px-6 text-center">
          <p className="text-[14px] font-semibold text-[#0d0d0d]">
            {seo.eyebrow}
          </p>

          <h1 className="mt-3 mx-auto max-w-[900px] text-display text-[#0d0d0d]">
            Stop Platforms <HeroPlatformIcons /> Flagging Your AI Images &amp; Videos
          </h1>

          <p className="mt-4 mx-auto max-w-[660px] text-lead">
            Strip <strong className="font-semibold text-[#0d0d0d]">C2PA Content Credentials</strong>{" "}
            in your browser and run low-strength diffusion regeneration to disrupt invisible AI
            watermarks like <strong className="font-semibold text-[#0d0d0d]">SynthID</strong>.
          </p>

          <div className="mt-10">
            <ToolCard mediaTabs={["image", "video", "audio"]} />
          </div>

          {/* Model chips */}
          <div className="mt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8a8a93]">
              Built for exports from
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {SUPPORTED_MODEL_CHIPS.map((chip) => (
                <span
                  key={chip.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ebebeb] bg-[#faf9ff] px-3 py-1.5 text-[12px] text-[#0d0d0d] shadow-hairline"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#f2efff] text-[10px] font-bold text-[#6c47ff]">
                    {chip.mark}
                  </span>
                  <span className={chip.bold ? "font-semibold" : "font-medium"}>{chip.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT'S HIDDEN INSIDE (tint) */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6">
          <div className="mx-auto max-w-[680px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              What&apos;s hidden inside
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              The markers that survive a simple crop.
            </h2>
            <p className="mt-3 text-body text-[#6b6b73]">
              Erasing a corner logo cleans what people see. Platforms inspect two deeper layers
              before publishing your file.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8a93]">
                PIXELS · SYNTHID-CLASS
              </p>
              <div className="mt-3 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Eye className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-heading text-[#0d0d0d]">
                An invisible pattern woven into pixels.
              </h3>
              <p className="mt-2 text-small text-[#6b6b73]">
                Invisible watermarks live across spatial frequencies rather than file headers, so
                re-saving or cropping leaves them behind. BeverlyFlow runs a controlled diffusion
                regeneration pass to disrupt those patterns.
              </p>
            </div>

            <div className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8a93]">
                METADATA · C2PA &amp; XMP
              </p>
              <div className="mt-3 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Shield className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-heading text-[#0d0d0d]">
                A provenance record attached to the file.
              </h3>
              <p className="mt-2 text-small text-[#6b6b73]">
                Generators embed signed C2PA JUMBF boxes, XMP packets, and EXIF tags that travel
                with your image across apps. BeverlyFlow parses real binary chunks and strips them
                cleanly in your browser.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-2xl border border-[#ebebeb] bg-white px-5 py-4 shadow-hairline">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#6c47ff] text-white">
              <Check className="h-4 w-4" />
            </span>
            <p className="text-[14px] text-[#6b6b73]">
              <strong className="font-semibold text-[#0d0d0d]">
                One workflow for headers, visible marks, and pixel signals.
              </strong>{" "}
              Strip C2PA locally for free, or run a full diffusion pass to disrupt invisible
              watermarks.
            </p>
          </div>
        </div>
      </section>

      {/* 3. BEFORE & AFTER — DETECTOR REPORT WINDOW (white) */}
      <section className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              Before &amp; after
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              What automated checkers inspect in your file.
            </h2>
            <p className="mt-3 text-body text-[#6b6b73]">
              Compare an untouched AI export against a BeverlyFlow cleaned output across each
              layer.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#ebebeb] bg-white shadow-card-raised">
            <div className="flex items-center gap-2 border-b border-[#ebebeb] bg-[#faf9ff] px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
              <span className="ml-2 font-mono text-[11px] text-[#8a8a93]">
                detector-report · your_file.png
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#ebebeb] bg-[#faf9ff] text-[11px] font-semibold uppercase tracking-wider text-[#8a8a93]">
                    <th className="py-3 px-5">Layer / Check</th>
                    <th className="py-3 px-4">Signal</th>
                    <th className="py-3 px-4">Original file</th>
                    <th className="py-3 px-5">After BeverlyFlow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebebeb]">
                  {detectorRows.map((row) => (
                    <tr key={row.detector}>
                      <td className="py-3.5 px-5 font-semibold text-[#0d0d0d]">{row.detector}</td>
                      <td className="py-3.5 px-4 text-[#6b6b73]">{row.signal}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#fecaca] bg-[#fef2f2] px-2.5 py-0.5 text-[12px] font-semibold text-[#b91c1c]">
                          ✕ {row.before}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#ecfdf3] px-2.5 py-0.5 text-[12px] font-semibold text-[#15803d]">
                          ✓ {row.after}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ebebeb] bg-[#faf9ff] px-5 py-3 text-[11px] text-[#8a8a93]">
              <span>* {BRAND.honestDisclaimer}</span>
              <span className="font-mono">PNG output preserved for PNGs</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. YOU MADE IT (tint, 2-col) */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            {sixSignals.map((sig) => (
              <div
                key={sig.name}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebebeb] bg-white px-4 py-3.5 shadow-hairline"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#0d0d0d] truncate">{sig.name}</p>
                    <p className="text-[12px] text-[#8a8a93] truncate">{sig.sub}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#ecfdf3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]">
                  ✓ {sig.status}
                </span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex rounded-full border border-[#e7e1ff] bg-[#f2efff] px-3 py-1 text-[12px] font-semibold text-[#6c47ff]">
              You made it
            </span>
            <h2 className="text-title text-left text-[#0d0d0d]">
              You generated it. Ship clean assets without noisy headers.
            </h2>
            <p className="text-body text-[#6b6b73]">
              Modern creative teams use AI generation and generative edits every day for mockups,
              campaigns, and personal work. BeverlyFlow strips bloated C2PA/XMP containers locally
              and runs a controlled pixel pass when you need deeper cleanup.
            </p>
            <div className="pt-2">
              <a
                href="#tool"
                className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 text-[15px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
              >
                Clean my file
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. THE WHOLE PICTURE BENTO (white) */}
      <section className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              The whole picture
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              Inspect first. Clean with precision.
            </h2>
            <p className="mt-3 text-body text-[#6b6b73]">
              Every file passes through a transparent local inspection before any pixel pass runs.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-[24px] border border-[#ebebeb] bg-white shadow-hairline">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#ebebeb]">
              {/* Cell A: Dot matrix */}
              <div className="p-6 sm:p-8">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#6c47ff]">
                  <Eye className="h-3.5 w-3.5" /> Read across platforms
                </p>
                <h3 className="mt-2 text-heading text-[#0d0d0d]">
                  Automated checks inspect headers and pixels.
                </h3>
                <div className="relative mt-6 rounded-2xl border border-[#ebebeb] bg-[#faf9ff] p-5">
                  <div className="grid grid-cols-12 gap-2.5">
                    {Array.from({ length: 48 }).map((_, i) => {
                      const active = i === 14 || i === 27 || i === 33 || i === 41;
                      return (
                        <span
                          key={i}
                          className={`mx-auto rounded-full ${
                            active
                              ? "h-2.5 w-2.5 bg-[#6c47ff] animate-pulse"
                              : "h-1.5 w-1.5 bg-[#d9d4ee]"
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#e7e1ff] bg-white px-3 py-1 text-[11px] font-semibold text-[#0d0d0d] shadow-hairline">
                    <span className="h-2 w-2 rounded-full bg-[#6c47ff]" />
                    Checked on Instagram, TikTok &amp; YouTube
                  </div>
                </div>
              </div>

              {/* Cell B: Mini scan chat */}
              <div className="bg-[#faf9ff] p-6 sm:p-8">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#6c47ff]">
                  <Shield className="h-3.5 w-3.5" /> Local credential verification
                </p>
                <h3 className="mt-2 text-heading text-[#0d0d0d]">
                  Verify C2PA &amp; XMP before you export.
                </h3>
                <div className="mt-6 space-y-3">
                  <p className="font-mono text-[11px] text-[#8a8a93]">Browser credential scan</p>
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-[#ebebeb] bg-white px-4 py-3 text-[13px] text-[#0d0d0d] shadow-hairline">
                    Parsing PNG caBX, iTXt XML:com.adobe.xmp, and JPEG APP11 JUMBF…
                  </div>
                  <div className="ml-auto inline-flex items-center gap-1.5 rounded-2xl rounded-tr-sm bg-[#6c47ff] px-4 py-2.5 text-[13px] font-medium text-white shadow-hairline">
                    Metadata stripped · pixel pass ready ✓
                  </div>
                </div>
              </div>
            </div>

            {/* Cell C: Full-width pipeline chart */}
            <div className="border-t border-[#ebebeb] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#6c47ff]">
                    <BarChart3 className="h-3.5 w-3.5" /> Multi-stage cleaning pipeline
                  </p>
                  <h3 className="mt-1 text-heading text-[#0d0d0d]">
                    From tagged export to clean deliverable.{" "}
                    <span className="font-normal text-[#6b6b73]">
                      Metadata stripped, signal disrupted.
                    </span>
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#ecfdf3] px-3 py-1 text-[12px] font-semibold text-[#15803d]">
                  ✓ C2PA removed
                </span>
              </div>

              <div className="mt-6">
                <svg viewBox="0 0 800 160" className="w-full h-36">
                  <defs>
                    <linearGradient id="bfArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6c47ff" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#6c47ff" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <line x1="0" y1="30" x2="800" y2="30" stroke="#ebebeb" strokeDasharray="4 4" />
                  <line x1="0" y1="80" x2="800" y2="80" stroke="#ebebeb" strokeDasharray="4 4" />
                  <line x1="0" y1="130" x2="800" y2="130" stroke="#ebebeb" />
                  <path
                    d="M 10 26 C 140 28, 240 52, 360 88 C 480 120, 620 128, 790 128 L 790 130 L 10 130 Z"
                    fill="url(#bfArea)"
                  />
                  <path
                    d="M 10 26 C 140 28, 240 52, 360 88 C 480 120, 620 128, 790 128"
                    fill="none"
                    stroke="#6c47ff"
                    strokeWidth="3"
                  />
                  <path
                    d="M 10 42 C 130 42, 220 115, 340 128 L 790 128"
                    fill="none"
                    stroke="#9e7aff"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <circle cx="790" cy="128" r="5" fill="#6c47ff" />
                </svg>
                <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-[#8a8a93]">
                  <span>Original</span>
                  <span>Scan</span>
                  <span>Strip C2PA</span>
                  <span>Inpaint</span>
                  <span>Regenerate</span>
                  <span>Export</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS #how (white) */}
      <section id="how" className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              How it works
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              Four steps from raw export to clean file.
            </h2>
            <p className="mt-3 text-body text-[#6b6b73]">
              Scan and strip C2PA locally in your browser. Sign in for 3 free credits when you want
              a full diffusion pass.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: "01",
                title: "Drop or paste your file",
                desc: "Load up to 10 PNG, JPEG, or WebP images straight into the local browser inspector.",
              },
              {
                num: "02",
                title: "Inspect real chunks",
                desc: "We parse PNG caBX/iTXt, JPEG APP11 JUMBF, and EXIF/XMP headers locally without uploading.",
              },
              {
                num: "03",
                title: "Strip or regenerate",
                desc: "Remove C2PA free in-browser, or run mask-safe inpainting and diffusion regeneration on Workers AI.",
              },
              {
                num: "04",
                title: "Compare & download",
                desc: "Inspect before/after with 2x zoom and save full-resolution PNG (preserved for PNG inputs) or JPG.",
              },
            ].map((s) => (
              <div
                key={s.num}
                className="rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-hairline"
              >
                <span className="font-mono text-[12px] font-semibold text-[#6c47ff]">{s.num}</span>
                <h3 className="mt-3 text-[16px] font-bold text-[#0d0d0d]">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#6b6b73]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FREE AND PREMIUM (white) */}
      <section className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[860px] px-4 sm:px-6">
          <div className="mx-auto max-w-[640px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              Free and Paid Plans
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              Start with 3 free credits. Upgrade when you scale.
            </h2>
            <p className="mt-3 text-body text-[#6b6b73]">
              Browser scanning and C2PA stripping are always free. Paid plans unlock ongoing
              credits, REST API keys, and MCP access.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Free card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <div>
                <p className="text-[13px] font-semibold text-[#6b6b73]">Free</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[36px] font-bold tracking-tight text-[#0d0d0d]">$0</span>
                  <span className="text-[13px] text-[#8a8a93]">no card needed</span>
                </div>
                <p className="mt-2 text-[14px] text-[#6b6b73]">
                  Every new account starts with 3 free credits. Browser scans and C2PA stripping
                  stay free.
                </p>
                <ul className="mt-5 space-y-2.5 text-[13px]">
                  <li className="flex items-center gap-2 text-[#0d0d0d]">
                    <Check className="h-4 w-4 text-[#16a34a]" /> 3 free credits on signup
                  </li>
                  <li className="flex items-center gap-2 text-[#0d0d0d]">
                    <Check className="h-4 w-4 text-[#16a34a]" /> Free in-browser C2PA &amp; EXIF
                    stripping
                  </li>
                  <li className="flex items-center gap-2 text-[#0d0d0d]">
                    <Check className="h-4 w-4 text-[#16a34a]" /> Scan and preview every file
                  </li>
                  <li className="flex items-center gap-2 text-[#0d0d0d]">
                    <Check className="h-4 w-4 text-[#16a34a]" /> PNG preserved for PNG inputs
                  </li>
                  <li className="flex items-center gap-2 text-[#8a8a93]">
                    <X className="h-4 w-4" /> High-volume monthly credits
                  </li>
                </ul>
              </div>
              <Link
                to="/login"
                className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-[#ebebeb] bg-white text-[14px] font-semibold text-[#0d0d0d] hover:bg-[#f4f4f6] transition-colors"
              >
                Start free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Paid card */}
            <div className="relative flex flex-col justify-between rounded-2xl border border-[#6c47ff] bg-white p-6 shadow-brand-glow">
              <span className="absolute -top-3 left-6 rounded-full bg-[#6c47ff] px-3 py-0.5 text-[11px] font-semibold text-white">
                $1 · 1-day trial
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#6c47ff]">Paid Plans</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[36px] font-bold tracking-tight text-[#0d0d0d]">$7+</span>
                  <span className="text-[13px] text-[#8a8a93]">/mo billed yearly</span>
                </div>
                <p className="mt-2 text-[14px] text-[#6b6b73]">
                  500 to 4,000 monthly credits across the website, REST API, and MCP server via
                  NOWPayments crypto.
                </p>
                <ul className="mt-5 space-y-2.5 text-[13px] text-[#0d0d0d]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#6c47ff]" /> 500–4,000 credits / month
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#6c47ff]" /> Diffusion regeneration + C2PA strip
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#6c47ff]" /> Batch up to 10 images + ZIP export
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#6c47ff]" /> Up to 10 personal bf_ API keys
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#6c47ff]" /> Claude Code, Codex &amp; Cursor MCP
                  </li>
                </ul>
              </div>
              <Link
                to="/pricing"
                className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
              >
                See plans <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <p className="mt-5 text-center text-[12px] text-[#8a8a93]">
            Scanning and local previews are always free on every plan.
          </p>
        </div>
      </section>

      {/* 8. UNDER THE HOOD (tint) */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              Under the hood
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              Built for clean files, not guesswork.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Film className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-bold text-[#0d0d0d]">Batch &amp; API ready</h3>
              <p className="mt-1.5 text-[13px] text-[#6b6b73]">
                Process up to 10 images in the browser or wire automated runs via /api/v1 and MCP.
              </p>
              <div className="mt-5 rounded-xl border border-[#ebebeb] bg-[#faf9ff] p-3">
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className="flex h-10 items-center justify-center rounded-lg bg-[#6c47ff]/15 text-[#6c47ff]"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#8a8a93]">batch 1–10</span>
                  <span className="font-semibold text-[#15803d]">ZIP export</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-bold text-[#0d0d0d]">Browser-first privacy</h3>
              <p className="mt-1.5 text-[13px] text-[#6b6b73]">
                Credential scans and C2PA stripping run locally. Server jobs use private signed
                storage with 24h auto-purge.
              </p>
              <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-[#ebebeb] bg-[#faf9ff] py-4 px-3 gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2efff] text-[#6c47ff]">
                  <Lock className="h-4 w-4" />
                </span>
                <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-medium text-[#6b6b73]">
                  <span className="rounded-full bg-white border border-[#ebebeb] px-2.5 py-0.5">
                    Local scan
                  </span>
                  <span className="rounded-full bg-white border border-[#ebebeb] px-2.5 py-0.5">
                    Signed URLs
                  </span>
                  <span className="rounded-full bg-white border border-[#ebebeb] px-2.5 py-0.5">
                    24h purge
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <ImageIcon className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[17px] font-bold text-[#0d0d0d]">
                Format &amp; resolution preserved
              </h3>
              <p className="mt-1.5 text-[13px] text-[#6b6b73]">
                PNG inputs export as PNG. Outputs upscale cleanly back to your original dimensions.
              </p>
              <div className="mt-5 rounded-xl border border-[#ebebeb] bg-[#faf9ff] p-3">
                <div className="relative h-14 overflow-hidden rounded-lg bg-gradient-to-r from-[#6c47ff] to-[#9e7aff] flex items-center justify-between px-3 text-[10px] font-semibold text-white">
                  <span className="rounded bg-black/25 px-1.5 py-0.5">Original</span>
                  <span className="h-full w-0.5 bg-white/80" />
                  <span className="rounded bg-white/25 px-1.5 py-0.5">Cleaned</span>
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#8a8a93]">PNG → PNG</span>
                  <span className="font-semibold text-[#15803d]">Aspect locked</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. WHO IT'S FOR (white) */}
      <section className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
              Who it&apos;s for
            </p>
            <h2 className="mt-2.5 text-title text-[#0d0d0d]">
              For creators and teams who own their assets.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: Briefcase,
                title: "Client & studio deliverables",
                desc: "Ship clean campaign visuals and mockups without bloated C2PA blocks or distracting corner overlays.",
              },
              {
                icon: Megaphone,
                title: "Creators & social publishers",
                desc: "Inspect exports before uploading to Instagram, TikTok, or YouTube so you know exactly what headers are attached.",
              },
              {
                icon: ImageIcon,
                title: "Developers & automation teams",
                desc: "Wire BeverlyFlow into CI scripts or Claude Code, Codex, and Cursor via our REST API and MCP server.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-[17px] font-bold text-[#0d0d0d]">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6b6b73]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. SEO ARTICLE #what (tint) */}
      <section id="what" className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
        <article className="mx-auto max-w-[700px] px-4 sm:px-6 space-y-8 text-[15px] leading-[1.75] text-[#6b6b73]">
          <div>
            <h2 className="text-[28px] font-bold tracking-tight text-[#0d0d0d]">
              What Are SynthID &amp; C2PA Content Credentials?
            </h2>
            <p className="mt-3">
              Modern AI generators mark outputs in two distinct ways. First, container metadata
              standards like <strong className="text-[#0d0d0d]">C2PA Content Credentials</strong>{" "}
              (stored in PNG <code className="font-mono text-[13px]">caBX</code> boxes or JPEG{" "}
              <code className="font-mono text-[13px]">APP11</code> JUMBF segments), XMP packets,
              and EXIF fields attach structured claims describing which model created or edited the
              file.
            </p>
            <p className="mt-3">
              Second, invisible watermarking systems like{" "}
              <strong className="text-[#0d0d0d]">SynthID</strong> embed statistical patterns
              directly across pixel frequencies. Because those signals live inside the image data
              itself rather than file headers, standard re-exports or crops do not remove them.
            </p>
          </div>

          <div>
            <h2 className="text-[24px] font-bold tracking-tight text-[#0d0d0d]">
              How BeverlyFlow Approaches Both Layers Honestly
            </h2>
            <p className="mt-3">
              For metadata, BeverlyFlow parses real binary chunks locally in your browser (without
              false positives from generic PNG text chunks) and strips every C2PA, XMP, and EXIF
              header by re-encoding clean pixels—preserving PNG format for PNG inputs.
            </p>
            <p className="mt-3">
              For invisible pixel watermarks, BeverlyFlow runs a controlled Cloudflare Workers AI
              diffusion regeneration pass designed to disrupt SynthID-class statistical signals
              while keeping your subject and composition faithful. Because watermarking schemes and
              detectors evolve continuously,{" "}
              <strong className="text-[#0d0d0d]">
                removal of invisible signals is best-effort and never guaranteed
              </strong>
              . Always keep your original file and comply with applicable disclosure rules.
            </p>
          </div>
        </article>
      </section>

      {/* 11. FAQ #faq (white) */}
      <section id="faq" className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[760px] px-4 sm:px-6">
          <h2 className="text-title text-center text-[#0d0d0d] mb-10">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#ebebeb] border-t border-b border-[#ebebeb]">
            {HOME_FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div key={faq.question} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-[15px] font-semibold text-[#0d0d0d]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#8a8a93] transition-transform duration-150 ${
                        open ? "rotate-180 text-[#6c47ff]" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="mt-2.5 pr-6 text-[14px] leading-relaxed text-[#6b6b73]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. FINAL CTA BAND (tint) */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-20 text-center">
        <div className="mx-auto max-w-[680px] px-4 sm:px-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#6c47ff]">
            CLEAN
          </p>
          <h2 className="mt-2 text-display text-[#0d0d0d]">
            Your content.
            <br />
            <span className="text-brand-gradient">No hidden headers.</span>
          </h2>
          <p className="mt-4 text-body text-[#6b6b73]">
            Drop an image to inspect C2PA metadata free in your browser. New accounts start with 3
            free credits—no card needed.
          </p>
          <div className="mt-7">
            <a
              href="#tool"
              className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-[#6c47ff] px-6 text-[15px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
            >
              Clean your file now
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
