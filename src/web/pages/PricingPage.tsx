import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  Gift,
  Image as ImageIcon,
  Loader2,
  Lock,
  Megaphone,
  RotateCcw,
  Shield,
  Tag,
  X,
  Zap,
} from "lucide-react";
import {
  BRAND,
  PLANS,
  type BillingInterval,
  type PlanId,
} from "../../shared/config";
import { SEO_PAGES } from "../../shared/seo";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";

export function PricingPage() {
  const seo = SEO_PAGES["/pricing"];
  const { me } = useAuth();
  const navigate = useNavigate();

  // Yearly default per spec §4
  const [interval, setInterval] = useState<BillingInterval>("yearly");
  const [busyPlan, setBusyPlan] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const starter = PLANS[0];
  const grow = PLANS[1];
  const extraPlans = PLANS.slice(2); // Scale & Pro

  const startPlanCheckout = async (planId: PlanId, trial: boolean = true) => {
    if (!me?.authenticated) {
      navigate(`/login?redirect_uri=dashboard`);
      return;
    }
    setBusyPlan(planId);
    setError(null);
    try {
      const res = await api.startNowPaymentsCheckout(planId, interval, trial);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start NOWPayments checkout.");
      setBusyPlan(null);
    }
  };

  const comparisonRows = [
    { feature: "In-browser C2PA / XMP inspection", bf: true, meta: true, screenshot: false },
    { feature: "Lossless PNG preservation", bf: true, meta: true, screenshot: false },
    { feature: "Mask-safe visible logo removal", bf: true, meta: false, screenshot: false },
    { feature: "Diffusion pass for SynthID-class signals", bf: true, meta: false, screenshot: false },
    { feature: "Batch up to 10 images + ZIP export", bf: true, meta: false, screenshot: false },
    { feature: "REST API (/api/v1) & MCP server", bf: true, meta: false, screenshot: false },
  ];

  return (
    <div className="bg-white">
      <SeoHead title={seo.title} description={seo.description} path="/pricing" seoConfig={seo} />

      {/* Hero + Featured Plans */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 bf-hero-grid" />

        <div className="relative mx-auto max-w-[1000px] px-4 sm:px-6 text-center">
          <span className="inline-flex rounded-full border border-[#e7e1ff] bg-[#f2efff] px-3 py-1 text-[12px] font-semibold text-[#6c47ff]">
            Pricing
          </span>

          <h1 className="mt-4 text-display text-[#0d0d0d]">
            Stop getting flagged as <span className="text-brand-gradient">AI content.</span>
          </h1>
          <p className="mt-3 mx-auto max-w-[600px] text-lead">
            Strip C2PA Content Credentials in your browser and run diffusion regeneration on
            Cloudflare Workers AI. Pay with crypto via NOWPayments.
          </p>

          {/* Trust row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-[13px] font-medium text-[#0d0d0d]">
            <span className="inline-flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-[#16a34a]" /> 3 free credits on signup
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-[#6c47ff]" /> 3-day refund review
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="h-4 w-4 text-[#6b6b73]" /> Cancel anytime
            </span>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="mt-8 inline-flex items-center gap-1 rounded-full border border-[#ebebeb] bg-white p-1 shadow-hairline">
            <button
              type="button"
              onClick={() => setInterval("monthly")}
              className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                interval === "monthly"
                  ? "bg-[#f2efff] text-[#6c47ff]"
                  : "text-[#6b6b73] hover:text-[#0d0d0d]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval("yearly")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                interval === "yearly"
                  ? "bg-[#f2efff] text-[#6c47ff]"
                  : "text-[#6b6b73] hover:text-[#0d0d0d]"
              }`}
            >
              Yearly
              <span className="rounded-full bg-[#ecfdf3] px-2 py-0.5 text-[11px] font-semibold text-[#15803d]">
                Save 26%
              </span>
            </button>
          </div>

          {error && (
            <div className="mt-5 mx-auto max-w-md rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
              {error}
            </div>
          )}

          {/* Featured 2 cards: Starter + Grow */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-6 text-left items-stretch">
            {/* Starter */}
            <div className="md:col-span-5 flex flex-col justify-between rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-hairline">
              <div>
                <h2 className="text-[20px] font-bold text-[#0d0d0d]">{starter.name}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-[#f2efff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6c47ff]">
                    1-day $1 trial
                  </span>
                  <span className="rounded-full bg-[#ecfdf3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]">
                    3-day refund review
                  </span>
                </div>

                <div className="mt-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[40px] font-bold tracking-tight text-[#0d0d0d]">$1</span>
                    <span className="text-[13px] text-[#6b6b73]">1-day trial</span>
                  </div>
                  <p className="text-[13px] text-[#6b6b73]">
                    then{" "}
                    <strong className="text-[#0d0d0d]">
                      ${interval === "yearly" ? starter.yearlyMonthlyUsd : starter.monthlyUsd}/month
                    </strong>
                    {interval === "yearly" ? " (billed yearly)" : ""}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyPlan !== null}
                  onClick={() => void startPlanCheckout("starter", true)}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-[#ebebeb] bg-white text-[14px] font-semibold text-[#0d0d0d] hover:bg-[#f4f4f6] transition-colors cursor-pointer"
                >
                  {busyPlan === "starter" && <Loader2 className="h-4 w-4 animate-spin" />}
                  Try Starter for $1
                </button>
                <p className="mt-2 text-center text-[11px] text-[#8a8a93]">
                  Crypto via NOWPayments · cancel anytime
                </p>

                <ul className="mt-6 space-y-2.5 text-[13px] text-[#0d0d0d]">
                  {starter.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#6c47ff] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Grow (Most Popular) */}
            <div className="relative md:col-span-7 flex flex-col justify-between rounded-2xl border border-[#6c47ff] bg-white p-6 shadow-brand-glow">
              <span className="absolute -top-3 left-6 rounded-full bg-[#6c47ff] px-3 py-0.5 text-[11px] font-semibold text-white">
                ✦ Most popular
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-[20px] font-bold text-[#0d0d0d]">{grow.name}</h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[#f2efff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6c47ff]">
                      1-day $1 trial
                    </span>
                    <span className="rounded-full bg-[#ecfdf3] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]">
                      3-day refund review
                    </span>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[40px] font-bold tracking-tight text-[#0d0d0d]">
                        $1
                      </span>
                      <span className="text-[13px] text-[#6b6b73]">1-day trial</span>
                    </div>
                    <p className="text-[13px] text-[#6b6b73]">
                      then{" "}
                      <strong className="text-[#0d0d0d]">
                        ${interval === "yearly" ? grow.yearlyMonthlyUsd : grow.monthlyUsd}/month
                      </strong>
                      {interval === "yearly" ? " (billed yearly)" : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busyPlan !== null}
                    onClick={() => void startPlanCheckout("grow", true)}
                    className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors cursor-pointer"
                  >
                    {busyPlan === "grow" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Try Grow for $1 <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  <p className="mt-2 text-center text-[11px] text-[#8a8a93]">
                    Crypto via NOWPayments · cancel anytime
                  </p>
                  <p className="mt-4 text-[13px] text-[#6b6b73]">{grow.description}</p>
                </div>

                <div className="sm:border-l sm:border-[#ebebeb] sm:pl-6">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8a8a93]">
                    Everything in Starter, plus:
                  </p>
                  <ul className="mt-4 space-y-2.5 text-[13px] text-[#0d0d0d]">
                    {grow.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#6c47ff] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#ebebeb] bg-[#faf9ff] px-3 py-2 text-[12px] text-[#6b6b73]">
                    <Lock className="h-3.5 w-3.5 text-[#6c47ff]" />
                    <span>Private browser scanning · 24h auto-purge</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scale & Pro cards */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {extraPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#ebebeb] bg-[#faf9ff] p-5"
              >
                <div>
                  <h3 className="text-[16px] font-bold text-[#0d0d0d]">
                    {plan.name}{" "}
                    <span className="font-normal text-[#6b6b73]">
                      — {plan.credits.toLocaleString()} credits / mo
                    </span>
                  </h3>
                  <p className="mt-1 text-[13px] text-[#6b6b73]">
                    {plan.capacityLabel} · $
                    {interval === "yearly" ? plan.yearlyMonthlyUsd : plan.monthlyUsd}/mo
                    {interval === "yearly" ? " (billed yearly)" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyPlan !== null}
                  onClick={() => void startPlanCheckout(plan.id, true)}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-[10px] border border-[#ebebeb] bg-white px-4 text-[13px] font-semibold text-[#0d0d0d] hover:bg-[#f2efff] hover:border-[#e7e1ff] transition-colors cursor-pointer"
                >
                  {busyPlan === plan.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    `Try ${plan.name} for $1`
                  )}
                </button>
              </div>
            ))}
          </div>

          <p className="mt-6 text-[12px] text-[#8a8a93]">
            Every plan starts with a $1 one-day trial via NOWPayments crypto · cancel anytime in
            Account settings.
          </p>
        </div>
      </section>

      {/* Good to know — How the credits work */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-16 sm:py-24">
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

      {/* Honest Comparison Table (Dark panel #0a0b0d) */}
      <section className="border-t border-[#ebebeb] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6">
          <h2 className="text-title text-center text-[#0d0d0d] mb-10">
            BeverlyFlow vs. Typical Approaches
          </h2>

          <div className="overflow-hidden rounded-[24px] bg-[#0a0b0d] p-6 sm:p-10 text-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-4">Capability</th>
                    <th className="py-3 px-4 text-[#b794ff]">BeverlyFlow</th>
                    <th className="py-3 px-4">Metadata-only strippers</th>
                    <th className="py-3 px-4">Taking a screenshot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {comparisonRows.map((r) => (
                    <tr key={r.feature}>
                      <td className="py-4 pr-4 font-medium text-zinc-100">{r.feature}</td>
                      <td className="py-4 px-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6c47ff] text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {r.meta ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-zinc-500">
                            <X className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-zinc-500">
                          <X className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-[11px] text-zinc-400">{BRAND.honestDisclaimer}</p>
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

      {/* Pricing CTA Banner */}
      <section className="mx-auto max-w-[1000px] px-4 sm:px-6 py-14">
        <div className="rounded-2xl bg-gradient-to-br from-[#0f0a2e] via-[#2b1a7a] to-[#6c47ff] p-8 sm:p-12 text-center text-white">
          <h2 className="text-title text-white">Try BeverlyFlow Free</h2>
          <p className="mt-2 mx-auto max-w-lg text-[14px] text-white/80">
            Scan any file in your browser free and start with 3 signup credits—no credit card
            required.
          </p>
          <Link
            to="/#tool"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[10px] bg-white px-6 text-[14px] font-semibold text-[#6c47ff] hover:bg-[#faf9ff] transition-colors"
          >
            Try BeverlyFlow Now
          </Link>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="mx-auto max-w-[760px] px-4 sm:px-6 pb-20">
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
