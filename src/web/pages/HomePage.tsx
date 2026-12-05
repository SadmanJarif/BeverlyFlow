import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Eraser,
  FileSearch,
  Image as ImageIcon,
  Lock,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { BRAND, CREDIT_COSTS, PRICING_PACKS } from "../../shared/config";
import { HOME_FAQS, SEO_PAGES } from "../../shared/seo";
import { BeforeAfterSlider } from "../components/BeforeAfterSlider";
import { ImageCleanerTool } from "../components/ImageCleanerTool";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export function HomePage() {
  const seo = SEO_PAGES["/"];
  const oneTimePacks = PRICING_PACKS.filter((p) => p.billing === "one_time");

  const detectorRows = [
    {
      detector: "C2PA Content Credentials",
      signal: "Signed JUMBF manifest",
      original: "Present",
      after: "Removed",
    },
    {
      detector: "EXIF / XMP / PNG Chunks",
      signal: "Generator prompt & software tags",
      original: "Present",
      after: "Stripped",
    },
    {
      detector: "Visible Corner Sparkle",
      signal: "Gemini / Nano Banana bottom-right mark",
      original: "Visible",
      after: "Inpainted Clean",
    },
    {
      detector: "Platform “Made with AI” Check",
      signal: "Container provenance label",
      original: "Labeled",
      after: "No metadata label",
    },
    {
      detector: "SynthID-class Pixel Signal",
      signal: "Invisible frequency-domain pattern",
      original: "Embedded",
      after: "Disrupted (best-effort)*",
    },
  ];

  return (
    <div className="bf-hero-radial">
      <SeoHead title={seo.title} description={seo.description} path="/" seoConfig={seo} />

      {/* HERO + IN-HERO UPLOAD ZONE */}
      <section id="tools" className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.06]">
            {seo.h1}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-400 leading-relaxed">
            {seo.subhead}
          </p>
        </div>

        <div className="mt-8">
          <ImageCleanerTool defaultTab="scan" />
        </div>

        {/* Trust row */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm text-zinc-300">
            <Clock className="h-4 w-4 text-[#3B82F6]" />
            <span>Private storage · auto-deleted in 24h</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm text-zinc-300">
            <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
            <span>Zero quality loss on metadata strip</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm text-zinc-300">
            <Lock className="h-4 w-4 text-[#3B82F6]" />
            <span>3 free credits on signup · no card needed</span>
          </div>
        </div>
      </section>

      {/* 4 STEPS */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Four steps from flagged export to clean file
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Free scan first so you always see what&apos;s inside before spending a single credit.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: "01",
              icon: FileSearch,
              title: "Drop or paste image",
              desc: "Drag & drop or Ctrl+V any ChatGPT, Gemini, Nano Banana, Imagen, or Veo still (PNG, JPG, WebP).",
            },
            {
              step: "02",
              icon: Sparkles,
              title: "Free 3-layer scan",
              desc: "We check visible corner sparkles, C2PA/EXIF/XMP headers, and SynthID-class risk indicators.",
            },
            {
              step: "03",
              icon: Wand2,
              title: "Run the exact pass",
              desc: "Strip metadata free in your browser, inpaint corner logos (1 cr), or run Deep Clean (3 cr).",
            },
            {
              step: "04",
              icon: CheckCircle2,
              title: "Zoom, compare & save",
              desc: "Inspect with the 2x before/after slider, download full-res PNG + JPG, or click Delete Now.",
            },
          ].map((item) => (
            <Card key={item.step} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
                  <item.icon className="h-4 w-4" />
                </div>
                <span className="font-mono text-xs text-zinc-500">{item.step}</span>
              </div>
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* WHAT EACH MARK IS EXPLAINER */}
      <section id="learn" className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            What&apos;s actually hidden inside an AI image
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Removing the corner icon cleans what humans see—but platforms read two deeper layers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <Eraser className="h-5 w-5 text-[#3B82F6]" />
              <Badge variant="secondary">{CREDIT_COSTS.logo_remove} credit</Badge>
            </div>
            <h3 className="text-base font-semibold text-white">Visible Corner Sparkle</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Gemini and Nano Banana stamp a translucent four-point star in the bottom-right corner.
              Our adjustable corner mask + brush editor inpaints the exact background texture back.
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <ShieldCheck className="h-5 w-5 text-[#3B82F6]" />
              <Badge variant="success">0 credits (Free)</Badge>
            </div>
            <h3 className="text-base font-semibold text-white">C2PA, EXIF &amp; XMP Metadata</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              ChatGPT, DALL·E, Firefly, and Gemini attach signed JUMBF/C2PA manifests and
              &ldquo;Made with Google AI&rdquo; headers. Browser canvas re-encoding strips 100% of
              them locally with zero quality loss.
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <Wand2 className="h-5 w-5 text-[#3B82F6]" />
              <Badge>{CREDIT_COSTS.deep_clean} credits</Badge>
            </div>
            <h3 className="text-base font-semibold text-white">SynthID-Class Pixel Signals</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Invisible watermarks live inside pixel frequency patterns and survive simple re-saves.
              Deep Clean runs a low-strength regeneration pass to disrupt them while keeping your
              original resolution.
            </p>
          </Card>
        </div>
      </section>

      {/* DETECTOR REPORT TABLE + INTERACTIVE DEMO SLIDER */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Detector report: Original vs After BeverlyFlow
            </h2>
            <p className="text-sm text-zinc-400">
              Here is what provenance scanners pull out of an untouched AI export compared to a
              cleaned file.
            </p>

            <Card className="p-0 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-zinc-950/90 text-zinc-400">
                    <th className="py-3 px-4">Layer / Check</th>
                    <th className="py-3 px-3">Original</th>
                    <th className="py-3 px-4">After BeverlyFlow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {detectorRows.map((row) => (
                    <tr key={row.detector}>
                      <td className="py-3 px-4">
                        <p className="font-medium text-white">{row.detector}</p>
                        <p className="text-[11px] text-zinc-500">{row.signal}</p>
                      </td>
                      <td className="py-3 px-3 text-red-400 font-medium">{row.original}</td>
                      <td className="py-3 px-4 text-emerald-400 font-medium">{row.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <p className="text-[11px] text-zinc-500">* {BRAND.honestDisclaimer}</p>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <BeforeAfterSlider
              beforeSrc="/demo-before.jpg"
              afterSrc="/demo-after.jpg"
              beforeLabel="Original (Sparkle + AI Tags)"
              afterLabel="After BeverlyFlow"
            />
            <p className="text-xs text-zinc-500 text-center">
              Drag the divider and click <strong className="text-zinc-300">2x</strong> to inspect
              the bottom-right corner detail.
            </p>
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Built for creators who own their outputs
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Briefcase,
              title: "Client & agency deliverables",
              desc: "Deliver spotless campaign mockups, product renders, and hero photography free of distracting corner sparkles and bloated tool metadata.",
            },
            {
              icon: Megaphone,
              title: "Social & editorial publishing",
              desc: "Clean up AI-assisted thumbnails, blog headers, and brand visuals while keeping full resolution and crisp typography.",
            },
            {
              icon: ImageIcon,
              title: "Personal & studio libraries",
              desc: "Strip heavy prompt JSON and camera-header noise from ComfyUI, ChatGPT, and Gemini libraries in seconds.",
            },
          ].map((u) => (
            <Card key={u.title}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/25 text-blue-400 mb-4">
                <u.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white">{u.title}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{u.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Pay-as-you-go packs that never expire
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Start with 3 free credits on signup (no card). Pay with crypto anytime via NOWPayments.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/pricing">
              View all packs &amp; monthly plans
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {oneTimePacks.map((pack) => (
            <Card
              key={pack.id}
              className={`flex flex-col justify-between ${
                pack.id === "plus" ? "border-blue-500/45" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-semibold text-white">{pack.name}</h3>
                  {pack.badge && <Badge>{pack.badge}</Badge>}
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-white">
                    ${pack.priceUsd.toFixed(2)}
                  </span>
                  <span className="text-xs text-zinc-400">one-time</span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#3B82F6]">
                  {pack.credits} credits · never expire
                </p>
                <p className="mt-3 text-xs text-zinc-400">{pack.description}</p>
              </div>
              <Button
                className="mt-5 w-full"
                variant={pack.id === "plus" ? "default" : "secondary"}
                asChild
              >
                <Link to="/pricing">Buy {pack.name}</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ (15 QUESTIONS) */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-center mb-8">
          Frequently asked questions
        </h2>
        <div className="space-y-3">
          {HOME_FAQS.map((item) => (
            <Card key={item.question} className="p-5">
              <h3 className="text-sm sm:text-base font-semibold text-white">{item.question}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{item.answer}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-8">
        <Card className="p-8 sm:p-10 text-center border-blue-500/30 bg-gradient-to-b from-blue-950/30 to-zinc-950/90">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Free scan, no card needed
          </h2>
          <p className="mt-2 text-sm text-zinc-400 max-w-xl mx-auto">
            See every hidden watermark layer in seconds. Create a free account for 3 starter
            credits and pay only for the pixel pass.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <a href="#tools">Start Free Scan</a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login?mode=signup">Create Free Account (3 Credits)</Link>
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
