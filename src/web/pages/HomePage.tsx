import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  Eraser,
  FileSearch,
  FileText,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { CREDIT_COSTS, PRICING_PACKS } from "../../shared/config";
import { HOME_FAQS, SEO_PAGES } from "../../shared/seo";
import { BeforeAfterSlider } from "../components/BeforeAfterSlider";
import { ImageCleanerTool } from "../components/ImageCleanerTool";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export function HomePage() {
  const seo = SEO_PAGES["/"];

  const features = [
    {
      icon: ShieldCheck,
      title: "Browser Metadata Strip",
      cost: "Free (0 credits)",
      desc: "Strips C2PA Content Credentials, EXIF, XMP, and PNG prompt chunks locally in your browser with zero quality loss.",
    },
    {
      icon: Eraser,
      title: "Visible Logo Remove",
      cost: `${CREDIT_COSTS.logo_remove} credit`,
      desc: "Auto-masks the bottom-right Gemini / Nano Banana sparkle with adjustable % size and brush refinement before AI inpainting.",
    },
    {
      icon: Wand2,
      title: "Deep Clean Regeneration",
      cost: `${CREDIT_COSTS.deep_clean} credits`,
      desc: "Combines metadata strip, logo removal, and a low-strength img2img pass that disrupts invisible watermarks like SynthID.",
    },
    {
      icon: FileText,
      title: "AI Text Rewriter",
      cost: `${CREDIT_COSTS.text_per_500_words} cr / 500 words`,
      desc: "Paste up to 2,000 words for sentence-by-sentence natural rewriting with word-level diff view and meaning preservation.",
    },
    {
      icon: Layers,
      title: "10-Image Batch Queue",
      cost: "Paid packs",
      desc: "Drop up to 10 images and process them sequentially with per-file status and full-resolution PNG + JPG downloads.",
    },
    {
      icon: Lock,
      title: "Private 24h Auto-Delete",
      cost: "Always on",
      desc: "Files live in a private Cloudflare R2 bucket served only via short-lived signed URLs and purged automatically after 24h.",
    },
  ];

  return (
    <div className="bf-hero-radial">
      <SeoHead title={seo.title} description={seo.description} path="/" seoConfig={seo} />

      {/* HERO + IN-HERO DRAG & DROP TOOL */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
            {seo.h1}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-400 leading-relaxed">
            {seo.subhead}
          </p>
        </div>

        {/* Interactive Upload + Cleaner directly in Hero */}
        <div className="mt-8">
          <ImageCleanerTool defaultTab="scan" />
        </div>

        {/* Trust Row */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm text-zinc-300">
            <Clock className="h-4 w-4 text-[#3B82F6]" />
            <span>Files auto-deleted after 24 hours</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm text-zinc-300">
            <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
            <span>No quality loss on metadata strip</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm text-zinc-300">
            <Lock className="h-4 w-4 text-[#3B82F6]" />
            <span>Private R2 storage &amp; signed URLs</span>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (3 STEPS) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            How BeverlyFlow works
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Transparent inspection first, then choose the lightest pass you actually need.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              icon: FileSearch,
              title: "Scan for AI tags & sparkles",
              desc: "Drop any PNG, JPG, or WebP. We inspect binary headers for C2PA manifests, EXIF/XMP tags, 'Made with Google AI' strings, and corner sparkles.",
            },
            {
              step: "02",
              icon: Sparkles,
              title: "Strip, inpaint, or regenerate",
              desc: "Run free browser-side Metadata Strip, erase visible corner logos with an editable mask, or run Deep Clean to disrupt invisible watermarks.",
            },
            {
              step: "03",
              icon: ShieldCheck,
              title: "Compare & download privately",
              desc: "Inspect pixel fidelity with the before/after slider, download full-resolution PNG + JPG, or click Delete Now anytime.",
            },
          ].map((item) => (
            <Card key={item.step} className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs text-zinc-500">{item.step}</span>
              </div>
              <h3 className="text-base font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* BEFORE / AFTER DEMO SLIDER */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <Badge>Interactive Preview</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Clean corner sparkles &amp; hidden tags without ruining detail
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Drag the divider across the studio coffee photo to compare the original Gemini-style
              export (with bottom-right sparkle &amp; embedded AI metadata) against the cleaned
              output.
            </p>
            <ul className="space-y-2 text-sm text-zinc-300">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Original resolution preserved via aspect-locked upscaling
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Default Low strength keeps lighting, textures, and edges intact
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Exports both lossless PNG and 95% quality JPG
              </li>
            </ul>
          </div>
          <div className="lg:col-span-7">
            <BeforeAfterSlider
              beforeSrc="/demo-before.jpg"
              afterSrc="/demo-after.jpg"
              beforeLabel="Original (Sparkle + AI Tags)"
              afterLabel="BeverlyFlow Cleaned"
            />
          </div>
        </div>
      </section>

      {/* FEATURE GRID */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Every cleaning layer in one fast workspace
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Start with 5 free credits on sign-up plus +1 free credit every day.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <Card key={f.title} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/25 text-blue-400">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <Badge variant="secondary">{f.cost}</Badge>
                </div>
                <h3 className="text-base font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 border-t border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Simple, transparent credit packs
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Credit packs never expire. Free tier includes 5 starter credits + 1 daily refill.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/pricing">
              Full Pricing &amp; Waitlist
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRICING_PACKS.map((pack) => (
            <Card
              key={pack.id}
              className={`flex flex-col justify-between ${
                pack.id === "pro" ? "border-blue-500/40" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-semibold text-white">{pack.name}</h3>
                  {pack.badge && <Badge>{pack.badge}</Badge>}
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">
                    ${pack.priceUsd.toFixed(2)}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {pack.billing === "monthly" ? "/mo" : "one-time"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-blue-400">
                  {pack.credits} credits {pack.neverExpires ? "· never expire" : "/ month"}
                </p>
                <p className="mt-3 text-xs text-zinc-400">{pack.description}</p>
              </div>
              <Button className="mt-5 w-full" variant={pack.id === "pro" ? "default" : "secondary"} asChild>
                <Link to="/pricing">Choose {pack.name}</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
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

        {/* Dedicated SEO tool links */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {seo.relatedLinks.map((l) => (
            <Link
              key={l.path}
              to={l.path}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-400 hover:text-white hover:border-blue-500/40 transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
