import {
  Bot,
  CheckCheck,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { CheckoutModal } from "../CheckoutModal";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  PLANS,
  type BillingInterval,
  type PlanId,
} from "../../../shared/config";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";
import { Card, CardContent, CardHeader } from "./card";

interface DisplayPlan {
  id: PlanId;
  name: string;
  description: string;
  price: number;
  yearlyPrice: number;
  yearlyMonthlyUsd: number;
  credits: number;
  capacityLabel: string;
  buttonText: string;
  buttonVariant: "default" | "outline";
  popular?: boolean;
  features: { text: string; icon: React.ReactNode }[];
  includes: string[];
}

const starterCfg = PLANS[0];
const growCfg = PLANS[1];
const scaleCfg = PLANS[2];
const proCfg = PLANS[3];

const DISPLAY_PLANS: DisplayPlan[] = [
  {
    id: starterCfg.id,
    name: starterCfg.name,
    description: starterCfg.description,
    price: starterCfg.monthlyUsd,
    yearlyPrice: starterCfg.yearlyTotalUsd,
    yearlyMonthlyUsd: starterCfg.yearlyMonthlyUsd,
    credits: starterCfg.credits,
    capacityLabel: starterCfg.capacityLabel,
    buttonText: "Get started",
    buttonVariant: "outline",
    features: [
      { text: `${starterCfg.credits.toLocaleString()} credits / month`, icon: <Zap size={18} /> },
      { text: "Up to 100 AI image cleanings / month", icon: <ImageIcon size={18} /> },
      { text: "REST API, MCP & 1080p video cleaner", icon: <Bot size={18} /> },
    ],
    includes: [
      "Starter includes:",
      "Diffusion regeneration & C2PA stripping",
      "Batch up to 20 images + PNG preservation",
      "REST API (/api/v1) & MCP server access",
    ],
  },
  {
    id: growCfg.id,
    name: growCfg.name,
    description: growCfg.description,
    price: growCfg.monthlyUsd,
    yearlyPrice: growCfg.yearlyTotalUsd,
    yearlyMonthlyUsd: growCfg.yearlyMonthlyUsd,
    credits: growCfg.credits,
    capacityLabel: growCfg.capacityLabel,
    buttonText: "Get started",
    buttonVariant: "default",
    popular: true,
    features: [
      { text: `${growCfg.credits.toLocaleString()} credits / month`, icon: <Zap size={18} /> },
      { text: "Up to 200 AI image cleanings / month", icon: <ImageIcon size={18} /> },
      { text: "Claude Code, Codex & Cursor MCP", icon: <Bot size={18} /> },
    ],
    includes: [
      "Everything in Starter, plus:",
      "Priority Cloudflare Workers AI queue",
      "Batch up to 20 images with ZIP export",
      "Up to 10 personal bf_ API keys",
    ],
  },
  {
    id: scaleCfg.id,
    name: scaleCfg.name,
    description: scaleCfg.description,
    price: scaleCfg.monthlyUsd,
    yearlyPrice: scaleCfg.yearlyTotalUsd,
    yearlyMonthlyUsd: scaleCfg.yearlyMonthlyUsd,
    credits: scaleCfg.credits,
    capacityLabel: scaleCfg.capacityLabel,
    buttonText: "Get started",
    buttonVariant: "outline",
    features: [
      { text: `${scaleCfg.credits.toLocaleString()} credits / month`, icon: <Layers size={18} /> },
      { text: "Up to 400 AI image cleanings / month", icon: <ImageIcon size={18} /> },
      { text: "Up to 10 bf_ API keys for CI & teams", icon: <KeyRound size={18} /> },
    ],
    includes: [
      "Everything in Grow, plus:",
      "Higher throughput for daily pipelines",
      "7-day signed retention on API & MCP",
      "Direct email support",
    ],
  },
];

const PricingSwitch = ({
  isYearly,
  onSwitch,
}: {
  isYearly: boolean;
  onSwitch: (yearly: boolean) => void;
}) => {
  return (
    <div className="flex justify-center">
      <div
        role="group"
        aria-label="Billing interval"
        className="relative z-30 mx-auto flex w-fit rounded-full bg-white/[0.06] border border-white/15 p-1 backdrop-blur-md"
      >
        <button
          type="button"
          aria-pressed={!isYearly}
          onClick={() => onSwitch(false)}
          className={`relative z-10 w-fit sm:h-12 h-10 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
            !isYearly ? "text-white" : "text-slate-300 hover:text-white"
          }`}
        >
          {!isYearly && (
            <motion.span
              layoutId="bf-pricing-switch"
              className="absolute inset-0 rounded-full border border-[#a78bfa]/60 bg-gradient-to-t from-[#5a36e6] via-[#6c47ff] to-[#7f5dff] shadow-sm shadow-[#6c47ff]/40"
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            />
          )}
          <span className="relative">Monthly</span>
        </button>

        <button
          type="button"
          aria-pressed={isYearly}
          onClick={() => onSwitch(true)}
          className={`relative z-10 w-fit sm:h-12 h-10 flex-shrink-0 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
            isYearly ? "text-white" : "text-slate-300 hover:text-white"
          }`}
        >
          {isYearly && (
            <motion.span
              layoutId="bf-pricing-switch"
              className="absolute inset-0 rounded-full border border-[#a78bfa]/60 bg-gradient-to-t from-[#5a36e6] via-[#6c47ff] to-[#7f5dff] shadow-sm shadow-[#6c47ff]/40"
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            />
          )}
          <span className="relative flex items-center gap-2">
            Yearly
            <span className="rounded-full bg-[#6c47ff]/25 border border-[#a78bfa]/40 px-2 py-0.5 text-[11px] font-semibold text-[#e9d5ff]">
              Save up to 26%
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};

interface PricingSectionProps {
  /** Compact mode for embedding on the homepage */
  compact?: boolean;
  /** Optional anchor id (e.g. "pricing") */
  id?: string;
  /** Redirect path after login/signup when unauthenticated */
  redirectAfterLogin?: string;
}

const VALID_PLAN_IDS = new Set<string>(PLANS.map((p) => p.id));

export default function PricingSection({
  compact = false,
  id = "pricing",
  redirectAfterLogin = "/pricing",
}: PricingSectionProps) {
  const { me } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isYearly, setIsYearly] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [paidToast, setPaidToast] = useState<string | null>(null);
  const autoCheckoutRanRef = useRef(false);

  const startCheckout = useCallback(
    async (planId: PlanId, interval: BillingInterval, trial: boolean) => {
      const key = `${planId}:${trial ? "trial" : interval}`;
      setBusyKey(key);
      setError(null);
      try {
        const res = await api.startNowPaymentsCheckout(planId, interval, trial);
        setCheckoutUrl(res.checkoutUrl);
        setBusyKey(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not create NOWPayments invoice.");
        setBusyKey(null);
      }
    },
    [],
  );

  // Resume pending ?checkout=<planId>.<monthly|yearly>.<0|1> once after auth
  useEffect(() => {
    if (!me?.authenticated || autoCheckoutRanRef.current) return;
    const params = new URLSearchParams(location.search);
    const raw = params.get("checkout");
    if (!raw) return;

    // Strip ?checkout= immediately so a refresh cannot create a second invoice
    params.delete("checkout");
    const nextSearch = params.toString();
    const cleanUrl = `${location.pathname}${nextSearch ? `?${nextSearch}` : ""}${location.hash}`;
    window.history.replaceState(null, "", cleanUrl);

    const [planId, interval, trialFlag] = raw.split(".");
    if (!planId || !VALID_PLAN_IDS.has(planId)) return;
    if (interval !== "monthly" && interval !== "yearly") return;

    autoCheckoutRanRef.current = true;
    setIsYearly(interval === "yearly");
    void startCheckout(planId as PlanId, interval, trialFlag === "1");
  }, [me?.authenticated, location.pathname, location.search, location.hash, startCheckout]);

  const handleCheckout = async (planId: PlanId, trial: boolean) => {
    const interval: BillingInterval = isYearly ? "yearly" : "monthly";
    if (!me?.authenticated) {
      const basePath = redirectAfterLogin || location.pathname || "/";
      const returnTo = `${basePath}?checkout=${planId}.${interval}.${trial ? "1" : "0"}#${id}`;
      navigate(`/signup?redirect_uri=${encodeURIComponent(returnTo)}`);
      return;
    }
    await startCheckout(planId, interval, trial);
  };

  const HeadingTag = compact ? "h2" : "h1";

  return (
    <section
      id={id}
      className={`relative overflow-x-clip px-4 sm:px-6 ${
        compact
          ? "py-14 sm:py-20"
          : "pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-white/10"
      } bg-transparent text-[#edf0f5]`}
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Heading — always immediately visible */}
        <div className="text-center mb-8 max-w-3xl mx-auto">
          {compact ? (
            <HeadingTag className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4 text-balance leading-[1.12]">
              Simple pricing.{" "}
              <span className="text-slate-300 font-medium">
                Start free, upgrade when you need more.
              </span>
            </HeadingTag>
          ) : (
            <HeadingTag className="md:text-5xl lg:text-6xl sm:text-4xl text-3xl font-semibold tracking-tight text-white mb-4 text-balance leading-[1.12]">
              Plans that work best for your{" "}
              <span className="border border-dashed border-[#a78bfa] px-2.5 py-0.5 rounded-xl bg-[#6c47ff]/20 text-[#e9d5ff] inline-block">
                content
              </span>
            </HeadingTag>
          )}

          <p className="sm:text-base text-sm text-slate-200 sm:w-[78%] w-[92%] mx-auto leading-relaxed">
            Every new account starts with 3 free credits and free browser-side C2PA stripping.
            Upgrade via NOWPayments crypto when you need higher monthly image capacity, REST API
            keys, or MCP server access.
          </p>
        </div>

        {/* Billing switch */}
        <div>
          <PricingSwitch isYearly={isYearly} onSwitch={setIsYearly} />
        </div>

        {error && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 mx-auto max-w-md rounded-xl border border-rose-400/40 bg-rose-950/70 px-4 py-3 text-center text-[13px] text-rose-200 backdrop-blur-md"
          >
            {error}
          </div>
        )}

        {/* 3-column plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 py-8 items-stretch">
          {DISPLAY_PLANS.map((plan) => {
            const interval: BillingInterval = isYearly ? "yearly" : "monthly";
            const mainBusy = busyKey === `${plan.id}:${interval}`;
            const trialBusy = busyKey === `${plan.id}:trial`;
            const anyBusy = busyKey !== null;
            const displayPrice = isYearly ? plan.yearlyPrice : plan.price;

            return (
              <div key={plan.id} className="flex">
                <Card
                  className={`bf-card relative flex flex-col w-full p-6 text-[#edf0f5] ${
                    plan.popular
                      ? "ring-2 ring-[#a78bfa]/80 !border-[#a78bfa]/70 shadow-[0_24px_65px_-20px_rgba(102,51,238,0.55)]"
                      : ""
                  }`}
                >
                  <CardHeader className="text-left p-0 mb-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-3xl font-semibold text-white">{plan.name}</h3>
                      {plan.popular && (
                        <span className="bg-[#6c47ff] text-white px-3 py-1 rounded-full text-xs font-semibold">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-300 mt-2 min-h-[40px]">{plan.description}</p>
                    <div className="flex items-baseline pt-3">
                      <span className="text-4xl font-bold tracking-tight text-white tabular-nums">
                        ${displayPrice.toLocaleString()}
                      </span>
                      <span className="text-slate-300 ml-1.5 text-sm">
                        /{isYearly ? "year" : "month"}
                      </span>
                    </div>
                    {isYearly ? (
                      <p className="text-xs font-medium text-[#c4b5fd] mt-1 tabular-nums">
                        ${plan.yearlyMonthlyUsd}/mo billed yearly (save {Math.round((1 - plan.yearlyMonthlyUsd / plan.price) * 100)}%) — same {plan.credits.toLocaleString()} credits/month
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-slate-400 mt-1">
                        Or ${plan.yearlyMonthlyUsd}/mo billed yearly
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="p-0 flex-1 flex flex-col">
                    <button
                      type="button"
                      disabled={anyBusy}
                      aria-busy={mainBusy}
                      onClick={() => void handleCheckout(plan.id, false)}
                      className={`w-full mb-2.5 py-3.5 px-4 text-[16px] font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                        plan.popular
                          ? "btn-gradient text-white"
                          : "bg-white/10 hover:bg-white/15 border border-white/15 text-white"
                      }`}
                    >
                      {mainBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                      {plan.buttonText}
                    </button>

                    <button
                      type="button"
                      disabled={anyBusy}
                      aria-busy={trialBusy}
                      onClick={() => void handleCheckout(plan.id, true)}
                      className="w-full mb-4 py-1.5 text-[12.5px] font-medium text-[#c4b5fd] hover:text-white hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                    >
                      {trialBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Or try 1 day for $1 via NOWPayments
                    </button>

                    <ul className="space-y-3 font-medium py-4 border-t border-white/10">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center">
                          <span className="text-[#a78bfa] grid place-content-center mr-3 shrink-0">
                            {feature.icon}
                          </span>
                          <span className="text-sm text-slate-100">{feature.text}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="space-y-3 pt-4 mt-auto border-t border-white/10">
                      <h4 className="font-semibold text-sm text-white">{plan.includes[0]}</h4>
                      <ul className="space-y-2.5">
                        {plan.includes.slice(1).map((item, idx) => (
                          <li key={idx} className="flex items-center">
                            <span className="h-5 w-5 bg-[#6c47ff]/25 border border-[#a78bfa]/50 rounded-full grid place-content-center mr-3 shrink-0">
                              <CheckCheck className="h-3.5 w-3.5 text-[#c4b5fd]" />
                            </span>
                            <span className="text-sm text-slate-300">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* High-volume Pro tier bar (keeps our 4th real plan accessible) */}
        <div className="bf-card mt-2 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6c47ff]/25 text-[#c4b5fd]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[17px] font-semibold text-white">
                  {proCfg.name} — {proCfg.credits.toLocaleString()} credits / month
                </h3>
                <span className="rounded-full bg-[#6c47ff]/25 border border-[#a78bfa]/40 px-2.5 py-0.5 text-[12px] font-semibold text-[#e9d5ff] tabular-nums">
                  ${(isYearly ? proCfg.yearlyTotalUsd : proCfg.monthlyUsd).toLocaleString()}/
                  {isYearly ? "year" : "month"}
                </span>
              </div>
              <p className="mt-1 text-[13.5px] text-slate-300">
                {proCfg.description} ({proCfg.capacityLabel})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={busyKey !== null}
              aria-busy={busyKey === `pro:${isYearly ? "yearly" : "monthly"}`}
              onClick={() => void handleCheckout(proCfg.id, false)}
              className="btn-gradient inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-[13.5px] font-semibold text-white cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {busyKey === `pro:${isYearly ? "yearly" : "monthly"}` && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Choose Pro
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              aria-busy={busyKey === "pro:trial"}
              onClick={() => void handleCheckout(proCfg.id, true)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-[13px] font-semibold text-[#e9d5ff] hover:border-[#a78bfa] hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {busyKey === "pro:trial" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              $1 1-day trial
            </button>
          </div>
        </div>

        {compact && (
          <div className="mt-8 text-center">
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#c4b5fd] hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded"
            >
              Compare plans in detail →
            </Link>
          </div>
        )}
      </div>
      <CheckoutModal
        checkoutUrl={checkoutUrl}
        onClose={() => setCheckoutUrl(null)}
        onSuccess={() => {
          setCheckoutUrl(null);
          setPaidToast("Payment confirmed! Your credits have been added.");
        }}
      />

      {paidToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-400/40 bg-emerald-950/90 px-4 py-3 text-sm font-medium text-emerald-100 shadow-xl backdrop-blur-md"
        >
          {paidToast}
        </div>
      )}
    </section>
  );
}
