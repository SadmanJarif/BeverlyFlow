import { useState } from "react";
import { CheckoutModal } from "../../components/CheckoutModal";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Check,
  CreditCard,
  Download,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import {
  CREDIT_PACKS,
  PLANS,
  type BillingInterval,
  type CreditPackId,
  type PlanId,
} from "../../../shared/config";
import type { BillingOverviewResponse } from "../../../shared/types";
import { api } from "../../lib/api";

const PLAN_RANK: Record<string, number> = {
  free: 0,
  starter: 1,
  grow: 2,
  scale: 3,
  pro: 4,
};

interface BillingViewProps {
  billing: BillingOverviewResponse | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
  notify: (msg: string, tone?: "success" | "error") => void;
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === "active" || s === "completed" || s === "paid") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {s === "active" ? "Active" : s === "paid" ? "Paid" : "Completed"}
      </span>
    );
  }
  if (s === "trialing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
        1-Day Trial
      </span>
    );
  }
  if (s === "canceled_at_period_end") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Cancels at period end
      </span>
    );
  }
  if (s === "partially_paid" || s === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
        {s === "partially_paid" ? "Partially Paid" : "Pending"}
      </span>
    );
  }
  if (s === "refunded") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
        Refunded
      </span>
    );
  }
  if (s === "expired" || s === "failed" || s === "canceled") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">
        {s.charAt(0).toUpperCase() + s.slice(1)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
      Free Plan
    </span>
  );
}

export function BillingView({ billing, loading, onRefresh, notify }: BillingViewProps) {
  const [interval, setInterval] = useState<BillingInterval>(
    billing?.plan.billingInterval || "monthly"
  );
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [canceling, setCanceling] = useState(false);
  const [resuming, setResuming] = useState(false);

  if (loading && !billing) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 rounded-2xl border border-white/10 bg-white/5" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-2xl border border-white/10 bg-white/5" />
          ))}
        </div>
        <div className="h-64 rounded-2xl border border-white/10 bg-white/5" />
      </div>
    );
  }

  const plan = billing?.plan;
  const currentRank = PLAN_RANK[plan?.id || "free"] ?? 0;
  const hasPaidPlan = Boolean(plan && plan.id !== "free");
  const canCancel = Boolean(
    hasPaidPlan && plan && (plan.status === "active" || plan.status === "trialing")
  );
  const canResume = Boolean(hasPaidPlan && plan?.status === "canceled_at_period_end");

  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  const handleRenew = async () => {
    if (!plan || plan.id === "free") return;
    setBusyKey("renew");
    try {
      const res = await api.startNowPaymentsCheckout(plan.id, plan.billingInterval, false);
      setCheckoutUrl(res.checkoutUrl);
      setBusyKey(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not start renewal checkout.", "error");
      setBusyKey(null);
    }
  };

  const handlePlanAction = async (targetPlanId: PlanId, trial: boolean) => {
    const key = `${targetPlanId}:${trial ? "trial" : interval}`;
    setBusyKey(key);
    try {
      if (trial) {
        const res = await api.startNowPaymentsCheckout(targetPlanId, interval, true);
        setCheckoutUrl(res.checkoutUrl);
        setBusyKey(null);
        return;
      }
      const res = await api.changeBillingPlan(targetPlanId, interval);
      if (res.action === "downgrade_scheduled") {
        notify(
          `Downgrade to ${targetPlanId.toUpperCase()} scheduled for period end.`,
          "success"
        );
        await onRefresh();
      } else if (res.action === "checkout" && res.checkoutUrl) {
        setCheckoutUrl(res.checkoutUrl);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update plan.", "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleTopup = async (packId: CreditPackId) => {
    setBusyKey(`topup:${packId}`);
    try {
      const res = await api.startTopupCheckout(packId);
      setCheckoutUrl(res.checkoutUrl);
      setBusyKey(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not start top-up checkout.", "error");
      setBusyKey(null);
    }
  };

  const handleCancelConfirm = async () => {
    setCanceling(true);
    try {
      await api.cancelBillingPlan(cancelReason.trim() || undefined);
      setShowCancelModal(false);
      setCancelReason("");
      notify("Plan set to cancel at the end of your current prepaid period.", "success");
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not cancel plan.", "error");
    } finally {
      setCanceling(false);
    }
  };

  const handleResume = async () => {
    setResuming(true);
    try {
      await api.resumeBillingPlan();
      notify("Your plan has been resumed!", "success");
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not resume plan.", "error");
    } finally {
      setResuming(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Billing &amp; Subscription
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Prepaid crypto plans via NOWPayments, instant credit top-ups, and downloadable receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onRefresh()}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Renewal Reminder Banner */}
      {plan?.renewalReminderDue && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-300 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">
                Your {plan.name} prepaid period expires in {plan.daysRemaining}{" "}
                {plan.daysRemaining === 1 ? "day" : "days"}
              </p>
              <p className="text-xs text-amber-100/90">
                Renew now to extend your period seamlessly with zero interruption.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busyKey !== null}
            onClick={() => void handleRenew()}
            className="btn-gradient inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            {busyKey === "renew" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Zap className="h-3.5 w-3.5" />
            )}
            Renew now
          </button>
        </div>
      )}

      {/* Current Plan Summary Glass Card */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_-25px_rgba(34,211,238,0.35)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-cyan-500/15 blur-3xl"
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                <CreditCard className="h-4.5 w-4.5" />
              </span>
              <h2 className="text-xl font-bold text-white">{plan?.name || "Free"} Plan</h2>
              <StatusBadge status={plan?.status || "free"} />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-violet-300" />
                <strong className="text-white tabular-nums">
                  {(billing?.credits ?? 0).toLocaleString()}
                </strong>{" "}
                credits available
              </span>
              {plan?.currentPeriodEnd && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-cyan-300" />
                  {plan.status === "expired" ? "Expired on " : plan.cancelAtPeriodEnd ? "Access until " : "Renews / ends "}
                  <strong className="text-white">
                    {new Date(plan.currentPeriodEnd).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </strong>
                  {plan.daysRemaining > 0 && ` (${plan.daysRemaining}d left)`}
                </span>
              )}
              {plan?.scheduledPlanId && (
                <span className="inline-flex items-center gap-1.5 text-amber-200">
                  Scheduled switch to{" "}
                  <strong className="uppercase">{plan.scheduledPlanId}</strong> at period end
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {hasPaidPlan && (
              <button
                type="button"
                disabled={busyKey !== null}
                onClick={() => void handleRenew()}
                className="btn-gradient inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {busyKey === "renew" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Renew period
              </button>
            )}
            {canResume && (
              <button
                type="button"
                disabled={resuming}
                onClick={() => void handleResume()}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer disabled:opacity-60"
              >
                {resuming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
                Resume plan
              </button>
            )}
            {canCancel && (
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
              >
                Cancel plan
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Upgrade / Downgrade Plan Switcher */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Change or Upgrade Plan</h2>
            <p className="text-xs text-slate-300">
              Upgrades charge only the pro-rated remaining-days difference. Downgrades apply cleanly at period end.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur-md text-xs">
            <button
              type="button"
              onClick={() => setInterval("monthly")}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors cursor-pointer ${
                interval === "monthly" ? "bg-[#6c47ff] text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval("yearly")}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors cursor-pointer ${
                interval === "yearly" ? "bg-[#6c47ff] text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Yearly (Save 26%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {PLANS.map((p) => {
            const isCurrent = plan?.id === p.id && plan?.status !== "expired";
            const targetRank = PLAN_RANK[p.id] ?? 1;
            const isUpgrade = hasPaidPlan && targetRank > currentRank && plan?.status !== "expired";
            const isDowngrade = hasPaidPlan && targetRank < currentRank && plan?.status !== "expired";
            const price = interval === "yearly" ? p.yearlyTotalUsd : p.monthlyUsd;
            const actionKey = `${p.id}:${interval}`;
            const trialKey = `${p.id}:trial`;

            return (
              <div
                key={p.id}
                className={`group flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] motion-reduce:transform-none ${
                  isCurrent
                    ? "border-violet-400/60 bg-violet-500/15 shadow-[0_18px_45px_-20px_rgba(139,92,246,0.55)]"
                    : "border-white/12 bg-white/5 hover:border-violet-400/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{p.name}</h3>
                    {isCurrent ? (
                      <span className="rounded-full bg-violet-500/30 border border-violet-300/40 px-2.5 py-0.5 text-[10px] font-semibold text-violet-100">
                        Current
                      </span>
                    ) : p.featured ? (
                      <span className="rounded-full bg-[#6c47ff] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white tabular-nums">${price}</span>
                    <span className="text-xs text-slate-300">
                      /{interval === "yearly" ? "year" : "month"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-violet-200">
                    {p.credits.toLocaleString()} credits / month
                  </p>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">{p.capacityLabel}</p>
                </div>

                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    disabled={busyKey !== null || isCurrent}
                    onClick={() => void handlePlanAction(p.id, false)}
                    className={`w-full h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                      isCurrent
                        ? "border border-white/15 bg-white/10 text-slate-300"
                        : isDowngrade
                          ? "border border-amber-400/40 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25"
                          : "btn-gradient text-white"
                    }`}
                  >
                    {busyKey === actionKey && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {isCurrent
                      ? "Current Plan"
                      : isUpgrade
                        ? `Upgrade (Pro-rated)`
                        : isDowngrade
                          ? `Downgrade at period end`
                          : `Choose ${p.name}`}
                  </button>
                  {!hasPaidPlan && (
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => void handlePlanAction(p.id, true)}
                      className="w-full py-1 text-[11px] font-medium text-violet-200 hover:text-white hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {busyKey === trialKey ? "Starting…" : "Or try 1 day for $1"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* One-Time Credit Top-Ups */}
      <div className="rounded-2xl border border-white/12 bg-white/5 p-6 backdrop-blur-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">One-Time Credit Top-Ups</h2>
            <p className="text-xs text-slate-300">
              Need extra image passes right now? Top-up credits stack on top of your balance and never expire.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-200">
            <Sparkles className="h-3.5 w-3.5" />
            Instant delivery via NOWPayments
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CREDIT_PACKS.map((pack) => {
            const key = `topup:${pack.id}`;
            return (
              <div
                key={pack.id}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.04] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-400/40 motion-reduce:transform-none"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{pack.name}</span>
                    {pack.badge && (
                      <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {pack.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-2xl font-bold text-white tabular-nums">
                    ${pack.priceUsd}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">{pack.description}</p>
                </div>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => void handleTopup(pack.id)}
                  className="mt-4 h-9 w-full rounded-xl border border-white/15 bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {busyKey === key && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Buy {pack.credits} credits
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7-Day Unused-Credits Refund Rule */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-5 py-4 backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-200">
            <p className="font-semibold text-white">
              7-Day Unused Credits Refund Guarantee
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              Unused credits are refundable within {billing?.refundPolicyDays ?? 7} days of purchase.
              {billing?.refundEligible
                ? " Your latest payment is currently eligible for a refund review."
                : " Failed jobs refund their credits automatically."}
            </p>
          </div>
        </div>
        <Link
          to="/refund-policy"
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-200 hover:text-white hover:underline shrink-0"
        >
          View refund policy
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Payment & Invoice History */}
      <div className="rounded-2xl border border-white/12 bg-white/5 backdrop-blur-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-base font-bold text-white">Payment &amp; Invoice History</h2>
          <span className="text-xs text-slate-300">
            {(billing?.payments.length ?? 0)} records
          </span>
        </div>

        {!billing?.payments.length ? (
          <div className="px-6 py-12 text-center space-y-2">
            <CreditCard className="mx-auto h-8 w-8 text-slate-400" />
            <p className="text-sm font-semibold text-white">No payments yet</p>
            <p className="text-xs text-slate-400">
              Your crypto invoices and downloadable HTML/PDF receipts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Credits</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {billing.payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {new Date(p.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-white">
                      {p.description || "BeverlyFlow Credits"}
                      {p.invoiceNumber && (
                        <span className="ml-2 font-mono text-[10px] text-slate-400">
                          {p.invoiceNumber}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-white tabular-nums">
                      ${(p.amount / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-emerald-300 tabular-nums">
                      +{p.credits.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {p.invoiceId ? (
                        <a
                          href={`/api/billing/invoices/${encodeURIComponent(p.invoiceId)}/receipt`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-violet-200 hover:bg-white/10 hover:text-white"
                        >
                          <Download className="h-3 w-3" />
                          Receipt / PDF
                        </a>
                      ) : p.status === "pending" && p.invoiceUrl ? (
                        <a
                          href={p.invoiceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/25"
                        >
                          Resume payment
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancel Plan Confirm Modal */}
      {showCancelModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-plan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#120e24]/95 p-6 backdrop-blur-2xl shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="cancel-plan-title" className="text-lg font-bold text-white">
                  Cancel your {plan?.name} plan?
                </h3>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  You will keep full access and all remaining credits until your prepaid period ends
                  {plan?.currentPeriodEnd
                    ? ` on ${new Date(plan.currentPeriodEnd).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}`
                    : ""}
                  . You can resume anytime before expiry.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowCancelModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label htmlFor="cancel-reason" className="block text-xs font-medium text-slate-200 mb-1.5">
                Optional reason (helps us improve)
              </label>
              <textarea
                id="cancel-reason"
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Too expensive, finished my project, switching tools…"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="h-10 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                Keep plan
              </button>
              <button
                type="button"
                disabled={canceling}
                onClick={() => void handleCancelConfirm()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer disabled:opacity-60"
              >
                {canceling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                Confirm cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <CheckoutModal
        checkoutUrl={checkoutUrl}
        onClose={() => setCheckoutUrl(null)}
        onSuccess={() => {
          setCheckoutUrl(null);
          notify("Payment confirmed! Your credits have been updated.", "success");
          void onRefresh();
        }}
      />
    </div>
  );
}
