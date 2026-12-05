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
import { BRAND } from "../../shared/config";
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
    { feature: "Batch up to 10 images + ZIP export", bf: true, meta: false, screenshot: false },
    { feature: "REST API (/api/v1) & MCP server", bf: true, meta: false, screenshot: false },
  ];

  return (
    <div className="bg-transparent">
      <SeoHead title={seo.title} description={seo.description} path="/pricing" seoConfig={seo} />

      {/* Redesigned Pricing Section (Motion + NumberFlow + NOWPayments) */}
      <PricingSection redirectAfterLogin="/pricing" />

      {/* Refund & Billing Note */}
      <section className="bg-black/40 backdrop-blur-md border-b border-white/10 py-6">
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

      {/* Good to know — How the credits work */}
      <section className="bg-[#faf9ff] py-16 sm:py-24">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6c47ff]">
            Good to know
          </p>
          <h2 className="mt-2 text-title text-[#0d0d0d]">How the credits work.</h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-hairline">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Zap className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-[#0d0d0d]">
                5 credits per image or minute of audio
              </h3>
              <p className="mt-2 text-[13px] text-[#6b6b73] leading-relaxed">
                API &amp; MCP runs use 5 credits per image, 5 credits per started minute of audio
                (up to 5 min), and 15 credits per started second of video (up to 30 s). Failed jobs
                refund automatically.
              </p>
            </div>

            <div className="rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-hairline">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Tag className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-[#0d0d0d]">
                Same balance everywhere
              </h3>
              <p className="mt-2 text-[13px] text-[#6b6b73] leading-relaxed">
                Use your credits across the web app, /api/v1 REST API, and /api/mcp server for
                Claude Code, Codex, and Cursor from one balance.
              </p>
            </div>

            <div className="rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-hairline">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-[#0d0d0d]">No card to start</h3>
              <p className="mt-2 text-[13px] text-[#6b6b73] leading-relaxed">
                Every new account gets 3 free credits on signup plus free local C2PA scanning and
                metadata stripping. Pay only when you upgrade.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <Link
              to="/#tool"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 text-[14px] font-semibold text-white hover:bg-[#5a36e6]"
            >
              Clean your first file free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Honest Comparison Table */}
      <section className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <h2 className="text-title text-center text-[#0d0d0d] mb-10">
            BeverlyFlow vs. Typical Approaches
          </h2>

          <div className="overflow-hidden rounded-[24px] border border-[#ebebeb] bg-white p-6 sm:p-10 shadow-hairline">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#ebebeb] text-[11px] font-semibold uppercase tracking-wider text-[#6b6b73]">
                    <th className="py-3 pr-4">Capability</th>
                    <th className="py-3 px-4 text-[#6c47ff]">BeverlyFlow</th>
                    <th className="py-3 px-4">Metadata-only strippers</th>
                    <th className="py-3 px-4">Taking a screenshot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebebeb]">
                  {comparisonRows.map((r) => (
                    <tr key={r.feature}>
                      <td className="py-4 pr-4 font-medium text-[#0d0d0d]">{r.feature}</td>
                      <td className="py-4 px-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6c47ff] text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {r.meta ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f2efff] text-[#6c47ff]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f4f4f6] text-[#8a8a93]">
                            <X className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f4f4f6] text-[#8a8a93]">
                          <X className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-[12px] text-[#8a8a93]">{BRAND.honestDisclaimer}</p>
          </div>
        </div>
      </section>

      {/* Who Uses BeverlyFlow */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <h2 className="text-title text-[#0d0d0d]">Who Uses BeverlyFlow?</h2>
          <p className="mt-2 text-body text-[#6b6b73]">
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
                desc: "Run repeatable batch and API cleanups for marketing teams with private 24h file purging.",
              },
              {
                icon: Megaphone,
                title: "Developers and Agents",
                desc: "Automate media cleaning directly inside Claude Code, Codex, Cursor, or CI pipelines.",
              },
            ].map((u) => (
              <div
                key={u.title}
                className="rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                  <u.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-[#0d0d0d]">{u.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6b6b73]">{u.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="mx-auto max-w-[760px] px-4 sm:px-6 py-16 sm:py-20">
        <h2 className="text-title text-center text-[#0d0d0d] mb-8">Frequently Asked Questions</h2>
        <div className="divide-y divide-[#ebebeb] border-t border-b border-[#ebebeb]">
          {seo.faqs.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div key={faq.question} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[15px] font-semibold text-[#0d0d0d]">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#8a8a93] transition-transform ${
                      open ? "rotate-180 text-[#6c47ff]" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#6b6b73]">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
