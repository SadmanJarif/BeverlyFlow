import NumberFlow from "@number-flow/react";
import {
  AudioLines,
  Bot,
  CheckCheck,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  ShieldCheck,
  Video,
  Zap,
} from "lucide-react";
import { motion, type Variants } from "motion/react";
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
import { TimelineContent } from "./timeline-animation";

interface DisplayPlan {
  id: PlanId;
  name: string;
  description: string;
  price: number;
  yearlyPrice: number;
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
    credits: starterCfg.credits,
    capacityLabel: starterCfg.capacityLabel,
    buttonText: "Get started",
    buttonVariant: "outline",
    features: [
      { text: `${starterCfg.credits.toLocaleString()} credits / month`, icon: <Zap size={18} /> },
      { text: "100 images or 33 s video / month", icon: <ImageIcon size={18} /> },
      { text: "Image, audio & video API support", icon: <AudioLines size={18} /> },
    ],
    includes: [
      "Starter includes:",
      "Diffusion regeneration & C2PA stripping",
      "Batch up to 10 images + PNG preservation",
      "REST API (/api/v1) & MCP server access",
    ],
  },
  {
    id: growCfg.id,
    name: growCfg.name,
    description: growCfg.description,
    price: growCfg.monthlyUsd,
    yearlyPrice: growCfg.yearlyTotalUsd,
    credits: growCfg.credits,
    capacityLabel: growCfg.capacityLabel,
    buttonText: "Get started",
    buttonVariant: "default",
    popular: true,
    features: [
      { text: `${growCfg.credits.toLocaleString()} credits / month`, icon: <Zap size={18} /> },
      { text: "200 images or 1 min 6 s video / month", icon: <Video size={18} /> },
      { text: "Claude Code, Codex & Cursor MCP", icon: <Bot size={18} /> },
    ],
    includes: [
      "Everything in Starter, plus:",
      "Priority Cloudflare Workers AI queue",
      "Batch up to 10 images with ZIP export",
      "Up to 10 personal bf_ API keys",
    ],
  },
  {
    id: scaleCfg.id,
    name: scaleCfg.name,
    description: scaleCfg.description,
    price: scaleCfg.monthlyUsd,
    yearlyPrice: scaleCfg.yearlyTotalUsd,
    credits: scaleCfg.credits,
    capacityLabel: scaleCfg.capacityLabel,
    buttonText: "Get started",
    buttonVariant: "outline",
    features: [
      { text: `${scaleCfg.credits.toLocaleString()} credits / month`, icon: <Layers size={18} /> },
      { text: "400 images or 2 min 13 s video / month", icon: <Video size={18} /> },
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
        className="relative z-30 mx-auto flex w-fit rounded-full bg-white border border-[#e7e1ff] p-1 shadow-hairline"
      >
        <button
          type="button"
          aria-pressed={!isYearly}
          onClick={() => onSwitch(false)}
          className={`relative z-10 w-fit sm:h-12 h-10 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2 ${
            !isYearly ? "text-white" : "text-[#6b6b73] hover:text-[#0d0d0d]"
          }`}
        >
          {!isYearly && (
            <motion.span
              layoutId="bf-pricing-switch"
              className="absolute inset-0 rounded-full border-2 border-[#6c47ff] bg-gradient-to-t from-[#5a36e6] via-[#6c47ff] to-[#7f5dff] shadow-sm shadow-[#6c47ff]/40"
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            />
          )}
          <span className="relative">Monthly</span>
        </button>

        <button
          type="button"
          aria-pressed={isYearly}
          onClick={() => onSwitch(true)}
          className={`relative z-10 w-fit sm:h-12 h-10 flex-shrink-0 rounded-full sm:px-6 px-4 sm:py-2 py-1 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2 ${
            isYearly ? "text-white" : "text-[#6b6b73] hover:text-[#0d0d0d]"
          }`}
        >
          {isYearly && (
            <motion.span
              layoutId="bf-pricing-switch"
              className="absolute inset-0 rounded-full border-2 border-[#6c47ff] bg-gradient-to-t from-[#5a36e6] via-[#6c47ff] to-[#7f5dff] shadow-sm shadow-[#6c47ff]/40"
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            />
          )}
          <span className="relative flex items-center gap-2">
            Yearly
            <span className="rounded-full bg-[#f2efff] px-2 py-0.5 text-[11px] font-semibold text-[#5a36e6]">
              Save 26%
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
  const pricingRef = useRef<HTMLDivElement>(null);
  const autoCheckoutRanRef = useRef(false);

  const revealVariants: Variants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      filter: "blur(0px)",
      transition: {
        delay: Math.min(i * 0.14, 0.7),
        duration: 0.45,
      },
    }),
    hidden: {
      filter: "blur(8px)",
      y: -16,
      opacity: 0,
    },
  };

  const startCheckout = useCallback(
    async (planId: PlanId, interval: BillingInterval, trial: boolean) => {
      const key = `${planId}:${trial ? "trial" : interval}`;
      setBusyKey(key);
      setError(null);
      try {
        const res = await api.startNowPaymentsCheckout(planId, interval, trial);
        window.location.href = res.checkoutUrl;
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

  return (
    <section
      id={id}
      className={`relative overflow-hidden px-4 sm:px-6 ${
        compact ? "py-20 sm:py-24" : "pt-16 pb-16 sm:pt-20 sm:pb-20"
      } bg-[#faf9ff] border-y border-[#ebebeb]`}
      ref={pricingRef}
    >
      {/* 1px top highlight + 80px top/bottom fades so the light band transitions cleanly on the dark void */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
      />
      {compact && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-[#070a14]/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#070a14]/35 to-transparent"
          />
        </>
      )}

      {/* Subtle brand-violet radial glow matching the reference design */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-[10%] right-[10%] w-[80%] h-full z-0"
        style={{
          backgroundImage: `radial-gradient(circle at center, rgba(108, 71, 255, 0.22) 0%, transparent 68%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Heading */}
        <div className="text-center mb-8 max-w-3xl mx-auto">
          <TimelineContent
            as={compact ? "h2" : "h1"}
            animationNum={0}
            timelineRef={pricingRef}
            customVariants={revealVariants}
            className="md:text-6xl sm:text-4xl text-3xl font-semibold tracking-tight text-[#0d0d0d] mb-4 text-balance"
          >
            Plans that work best for your{" "}
            <TimelineContent
              as="span"
              animationNum={1}
              timelineRef={pricingRef}
              customVariants={revealVariants}
              className="border border-dashed border-[#6c47ff] px-2.5 py-1 rounded-xl bg-[#f2efff] text-[#5a36e6] inline-block"
            >
              content
            </TimelineContent>
          </TimelineContent>

          <TimelineContent
            as="p"
            animationNum={2}
            timelineRef={pricingRef}
            customVariants={revealVariants}
            className="sm:text-base text-sm text-[#6b6b73] sm:w-[75%] w-[90%] mx-auto leading-relaxed"
          >
            Every new account starts with 3 free credits and free browser-side C2PA stripping.
            Upgrade via NOWPayments crypto when you need higher monthly capacity, REST API keys, or
            MCP server access.
          </TimelineContent>
        </div>

        {/* Billing switch */}
        <TimelineContent
          as="div"
          animationNum={3}
          timelineRef={pricingRef}
          customVariants={revealVariants}
        >
          <PricingSwitch isYearly={isYearly} onSwitch={setIsYearly} />
        </TimelineContent>

        {error && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 mx-auto max-w-md rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-center text-[13px] text-[#b91c1c]"
          >
            {error}
          </div>
        )}

        {/* 3-column plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 py-8 items-stretch">
          {DISPLAY_PLANS.map((plan, index) => {
            const interval: BillingInterval = isYearly ? "yearly" : "monthly";
            const mainBusy = busyKey === `${plan.id}:${interval}`;
            const trialBusy = busyKey === `${plan.id}:trial`;
            const anyBusy = busyKey !== null;

            return (
              <TimelineContent
                key={plan.id}
                as="div"
                animationNum={4 + index}
                timelineRef={pricingRef}
                customVariants={revealVariants}
                className="flex"
              >
                <Card
                  className={`relative flex flex-col w-full rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
                    plan.popular
                      ? "border-[#6c47ff] ring-2 ring-[#6c47ff] bg-[#f6f3ff] shadow-[0_24px_60px_-24px_rgba(108,71,255,0.5)] hover:shadow-[0_28px_72px_-20px_rgba(108,71,255,0.62)]"
                      : "border-[#ebebeb] bg-white shadow-hairline hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.22)]"
                  }`}
                >
                  <CardHeader className="text-left p-0 mb-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-3xl font-semibold text-[#0d0d0d]">{plan.name}</h3>
                      {plan.popular && (
                        <span className="bg-[#6c47ff] text-white px-3 py-1 rounded-full text-xs font-semibold">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#6b6b73] mt-2 min-h-[40px]">{plan.description}</p>
                    <div className="flex items-baseline pt-3">
                      <span className="text-4xl font-bold text-[#0d0d0d] inline-flex items-baseline">
                        $
                        <NumberFlow
                          value={isYearly ? plan.yearlyPrice : plan.price}
                          className="text-4xl font-bold"
                        />
                      </span>
                      <span className="text-[#6b6b73] ml-1.5 text-sm">
                        /{isYearly ? "year" : "month"}
                      </span>
                    </div>
                    {isYearly && (
                      <p className="text-xs font-medium text-[#5a36e6] mt-1">
                        ${Math.round(plan.yearlyPrice / 12)}/mo billed yearly
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="p-0 flex-1 flex flex-col">
                    <button
                      type="button"
                      disabled={anyBusy}
                      aria-busy={mainBusy}
                      onClick={() => void handleCheckout(plan.id, false)}
                      className={`w-full mb-2.5 py-3.5 px-4 text-[16px] font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2 ${
                        plan.popular
                          ? "bg-gradient-to-t from-[#5a36e6] to-[#6c47ff] hover:from-[#4f2dd4] hover:to-[#5a36e6] shadow-lg shadow-[#6c47ff]/35 border border-[#9e7aff]/60 text-white"
                          : "bg-gradient-to-t from-[#0d0d0d] to-[#2e2e36] hover:from-[#000000] hover:to-[#1f1f26] shadow-md shadow-black/20 border border-[#3a3a44] text-white"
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
                      className="w-full mb-4 py-1.5 text-[12.5px] font-medium text-[#6c47ff] hover:text-[#5a36e6] hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2"
                    >
                      {trialBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Or try 1 day for $1 via NOWPayments
                    </button>

                    <ul className="space-y-3 font-medium py-4 border-t border-[#e7e1ff]/80">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center">
                          <span className="text-[#6c47ff] grid place-content-center mr-3 shrink-0">
                            {feature.icon}
                          </span>
                          <span className="text-sm text-[#0d0d0d]">{feature.text}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="space-y-3 pt-4 mt-auto border-t border-[#e7e1ff]/80">
                      <h4 className="font-semibold text-sm text-[#0d0d0d]">{plan.includes[0]}</h4>
                      <ul className="space-y-2.5">
                        {plan.includes.slice(1).map((item, idx) => (
                          <li key={idx} className="flex items-center">
                            <span className="h-5 w-5 bg-[#f2efff] border border-[#6c47ff]/50 rounded-full grid place-content-center mr-3 shrink-0">
                              <CheckCheck className="h-3.5 w-3.5 text-[#6c47ff]" />
                            </span>
                            <span className="text-sm text-[#6b6b73]">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TimelineContent>
            );
          })}
        </div>

        {/* High-volume Pro tier bar (keeps our 4th real plan accessible) */}
        <TimelineContent
          as="div"
          animationNum={7}
          timelineRef={pricingRef}
          customVariants={revealVariants}
          className="mt-2 rounded-2xl border border-[#e7e1ff] bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-hairline transition-all duration-300 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2efff] text-[#6c47ff]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[17px] font-semibold text-[#0d0d0d]">
                  {proCfg.name} — {proCfg.credits.toLocaleString()} credits / month
                </h3>
                <span className="rounded-full bg-[#f2efff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6c47ff]">
                  ${isYearly ? proCfg.yearlyTotalUsd : proCfg.monthlyUsd}/{isYearly ? "year" : "month"}
                </span>
              </div>
              <p className="mt-1 text-[13.5px] text-[#6b6b73]">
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
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#6c47ff] px-5 text-[13.5px] font-semibold text-white hover:bg-[#5a36e6] transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2"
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
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e7e1ff] bg-[#faf9ff] px-4 text-[13px] font-semibold text-[#5a36e6] hover:border-[#6c47ff] transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2"
            >
              {busyKey === "pro:trial" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              $1 1-day trial
            </button>
          </div>
        </TimelineContent>

        {compact && (
          <div className="mt-8 text-center">
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5a36e6] hover:text-[#4524c7] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c47ff] focus-visible:ring-offset-2 rounded"
            >
              Compare plans in detail →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
