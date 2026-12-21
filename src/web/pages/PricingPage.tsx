import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  Image as ImageIcon,
  Lock,
  Megaphone,
  RotateCcw,
  Shield,
  Tag,
  X,
  Zap,
} from "lucide-react";
import { BRAND, CREDIT_PACKS } from "../../shared/config";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";
import PricingSection from "../components/ui/pricing-section";

export function PricingPage() {
  const seo = SEO_PAGES["/pricing"];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const comparisonRows = [
    { feature: "In-browser C2PA / XMP inspection", bf: true, meta: true, screenshot: false },
    { feature: "Lossless PNG preservation", bf: true, meta: true, screenshot: false },
    { feature: "Mask-safe visible logo removal", bf: true, meta: false, screenshot: false },
    { feature: "Diffusion pass for SynthID-class signals", bf: true, meta: false, screenshot: false },
    { feature: "Batch up to 20 images + ZIP export", bf: true, meta: false, screenshot: false },
    { feature: "REST API (/api/v1) & MCP server", bf: true, meta: false, screenshot: false },
  ];

  return (
    <div className="bg-transparent">
      <SeoHead title={seo.title} description={seo.description} path="/pricing" seoConfig={seo} />

      {/* Redesigned Pricing Section (Motion + NumberFlow + NOWPayments) */}
      <PricingSection redirectAfterLogin="/pricing" />

      {/* Refund & Billing Note */}
      <section className="bg-white/[0.04] backdrop-blur-md border-b border-white/10 py-6">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[13px] text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-medium text-white">
            <Shield className="h-4 w-4 text-[#a78bfa]" />
            3-day refund review on unused plans &amp; trials
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RotateCcw className="h-4 w-4 text-[#a78bfa]" />
            Failed jobs refund credits automatically
          </span>
          <Link to="/refund-policy" className="font-medium text-[#c4b5fd] hover:text-white hover:underline">
            Read refund policy →
          </Link>
        </div>
      </section>

      {/* One-time credit packs — no subscription */}
      <section className="border-b border-white/10 bg-transparent py-16 sm:py-20">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a78bfa]">
            No subscription
          </p>
          <h2 className="mt-2 text-title text-white">One-time credit packs.</h2>
          <p className="mt-2 max-w-[640px] text-body text-slate-300">
            Only clean a few files now and then? Buy credits once instead of subscribing.
            Pack credits stack on top of your balance, never expire, and work across the web
            app, REST API, and MCP server.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {CREDIT_PACKS.map((pack) => (
              <div key={pack.id} className="bf-card flex flex-col p-6">
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-bold text-white">{pack.name}</h3>
                  {pack.badge && (
                    <span className="rounded-full bg-[#6c47ff]/25 px-2 py-0.5 text-[11px] font-semibold text-[#c4b5fd]">
                      {pack.badge}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-white">
                  <span className="text-3xl font-bold">${pack.priceUsd.toFixed(2)}</span>{" "}
                  <span className="text-[13px] text-slate-300">
                    one-time · ≈ ${(pack.priceUsd / pack.credits).toFixed(2)} per credit
                  </span>
                </p>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-300">
                  {pack.description}
                </p>
                <Link
                  to="/dashboard/billing"
                  className="btn-gradient mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-[14px] font-semibold text-white"
                >
                  Buy {pack.credits} credits <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[12px] text-slate-400">
            New here? Create a free account first — you get 3 free credits, then packs are in
            Dashboard → Billing. Paid via NOWPayments crypto, same as plans.
          </p>
        </div>
      </section>

      {/* Good to know — How the credits work */}
      <section className="bg-transparent py-16 sm:py-24">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a78bfa]">
            Good to know
          </p>
          <h2 className="mt-2 text-title text-white">How the credits work.</h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bf-card p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#6c47ff]/25 text-[#c4b5fd]">
                <Zap className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-white">
                1–5 credits per image
              </h3>
              <p className="mt-2 text-[13px] text-slate-300 leading-relaxed">
                Web visible logo removal uses 1 credit, Deep Clean uses 3 credits, and REST API /
                MCP image passes use 5 credits per image. Browser-local MP4/MOV/WebM video cleaning is live (10s free preview / 60s 1080p on paid plans).
                Failed jobs refund automatically.
              </p>
            </div>

            <div className="bf-card p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#6c47ff]/25 text-[#c4b5fd]">
                <Tag className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-white">
                Same balance everywhere
              </h3>
              <p className="mt-2 text-[13px] text-slate-300 leading-relaxed">
                Use your credits across the web app, /api/v1 REST API, and /api/mcp server for
                Claude Code, Codex, and Cursor from one balance—plus one-time credit top-ups in your
                dashboard.
              </p>
            </div>

            <div className="bf-card p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#6c47ff]/25 text-[#c4b5fd]">
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-white">No card to start</h3>
              <p className="mt-2 text-[13px] text-slate-300 leading-relaxed">
                Every new account gets 3 free credits on signup plus free local C2PA scanning and
                metadata stripping. Invite friends for +5/+5 bonus credits.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <Link
              to="/#tool"
              className="btn-gradient inline-flex h-11 items-center gap-2 rounded-[10px] px-5 text-[14px] font-semibold text-white"
            >
              Clean your first file free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Honest Comparison Table */}
      <section className="border-t border-white/10 bg-transparent py-16 sm:py-24">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <h2 className="text-title text-center text-white mb-10">
            BeverlyFlow vs. Typical Approaches
          </h2>

          <div className="bf-card p-6 sm:p-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pr-4">Capability</th>
                    <th className="py-3 px-4 text-[#c4b5fd]">BeverlyFlow</th>
                    <th className="py-3 px-4">Metadata-only strippers</th>
                    <th className="py-3 px-4">Taking a screenshot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {comparisonRows.map((r) => (
                    <tr key={r.feature}>
                      <td className="py-4 pr-4 font-medium text-slate-100">{r.feature}</td>
                      <td className="py-4 px-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6c47ff] text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {r.meta ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6c47ff]/25 text-[#c4b5fd]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-slate-500">
                            <X className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/5 text-slate-500">
                          <X className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-[12px] text-slate-400">{BRAND.honestDisclaimer}</p>
          </div>
        </div>
      </section>

      {/* Who Uses BeverlyFlow */}
      <section className="border-t border-white/10 bg-transparent py-16 sm:py-24">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <h2 className="text-title text-white">Who Uses BeverlyFlow?</h2>
          <p className="mt-2 text-body text-slate-300">
            Built for independent creators, agencies, and engineers shipping AI-assisted media.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: ImageIcon,
                title: "Creators and Designers",
                desc: "Export clean assets without distracting corner sparkles or noisy camera/prompt headers.",
              },
              {
                icon: Briefcase,
                title: "Businesses and Agencies",
                desc: "Run repeatable 20-image batch and API cleanups for marketing teams with private 24h file purging.",
              },
              {
                icon: Megaphone,
                title: "Developers and Agents",
                desc: "Automate media cleaning directly inside Claude Code, Codex, Cursor, or CI pipelines.",
              },
            ].map((u) => (
              <div key={u.title} className="bf-card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#6c47ff]/25 text-[#c4b5fd]">
                  <u.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-white">{u.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300">{u.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="mx-auto max-w-[760px] px-4 sm:px-6 py-16 sm:py-20">
        <h2 className="text-title text-center text-white mb-8">Frequently Asked Questions</h2>
        <div className="bf-card divide-y divide-white/10 px-5">
          {seo.faqs.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div key={faq.question} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[15px] font-semibold text-white">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      open ? "rotate-180 text-[#a78bfa]" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-[14px] leading-relaxed text-slate-300">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
