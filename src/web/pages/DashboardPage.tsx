import React, { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  Gift,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import {
  BRAND,
  CREDIT_PACKS,
  LIMITS,
  PLANS,
  REFERRAL_REWARD_CREDITS,
  type BillingInterval,
  type CreditPackId,
  type PlanId,
} from "../../shared/config";
import type { ApiKeyRow, JobRecord, PaymentRecord } from "../../shared/types";
import { SeoHead } from "../components/SeoHead";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";

type McpTab = "claude" | "codex" | "cursor";
type CodeTab = "curl" | "js" | "python";

export function DashboardPage() {
  const { me, loading, refresh, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Plan & top-up state
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("grow");
  const [checkoutBusy, setCheckoutBusy] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  // API keys & developer tabs
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [keysLimit, setKeysLimit] = useState(10);
  const [loadingKeys, setLoadingKeys] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [createdKeyOnce, setCreatedKeyOnce] = useState<{ name: string; rawKey: string } | null>(
    null
  );
  const [codeTab, setCodeTab] = useState<CodeTab>("curl");
  const [mcpTab, setMcpTab] = useState<McpTab>("claude");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Referrals (Give 5, Get 5)
  const [referral, setReferral] = useState<{
    code: string;
    shareUrl: string;
    rewardCredits: number;
    invitedCount: number;
    earnedCredits: number;
    hasClaimed: boolean;
    claimedCode: string | null;
  } | null>(null);
  const [claimCode, setClaimCode] = useState("");
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimMsg, setClaimMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // History gallery & payments
  const [recentJobs, setRecentJobs] = useState<JobRecord[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);

  // Delete account modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const checkoutNotice = searchParams.get("checkout");

  const loadAll = useCallback(async () => {
    setLoadingKeys(true);
    setLoadingJobs(true);
    setLoadingPayments(true);
    try {
      const [keysRes, jobsRes, payRes, refRes] = await Promise.allSettled([
        api.listApiKeys(),
        api.listJobs(),
        api.listPayments(),
        api.getMyReferral(),
      ]);
      if (keysRes.status === "fulfilled") {
        setKeys(keysRes.value.keys);
        setKeysLimit(keysRes.value.limit);
      }
      if (jobsRes.status === "fulfilled") setRecentJobs(jobsRes.value.jobs);
      if (payRes.status === "fulfilled") setPaymentHistory(payRes.value.payments);
      if (refRes.status === "fulfilled") setReferral(refRes.value);
    } finally {
      setLoadingKeys(false);
      setLoadingJobs(false);
      setLoadingPayments(false);
    }
  }, []);

  useEffect(() => {
    if (me?.authenticated) {
      void loadAll();
    }
  }, [me?.authenticated, loadAll]);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }, [location.hash, loading]);

  if (loading) {
    return (
      <div className="flex justify-center py-28 bg-transparent">
        <Loader2 className="h-6 w-6 animate-spin text-[#a78bfa]" aria-label="Loading dashboard" />
      </div>
    );
  }

  if (!me?.authenticated || !me.user) {
    return <Navigate to="/login?redirect_uri=/dashboard" replace />;
  }

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handlePlanCheckout = async (trial: boolean) => {
    setCheckoutBusy(trial ? "trial" : "plan");
    setPlanError(null);
    try {
      const res = await api.startNowPaymentsCheckout(selectedPlan, interval, trial);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : "Could not start NOWPayments invoice.");
      setCheckoutBusy(null);
    }
  };

  const handleTopupCheckout = async (packId: CreditPackId) => {
    setCheckoutBusy(packId);
    setPlanError(null);
    try {
      const res = await api.startTopupCheckout(packId);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : "Could not start top-up invoice.");
      setCheckoutBusy(null);
    }
  };

  const handleClaimReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimCode.trim()) return;
    setClaimBusy(true);
    setClaimMsg(null);
    try {
      const res = await api.claimReferral(claimCode.trim());
      setClaimMsg({
        ok: true,
        text: `Applied ${res.code} — +${res.creditsGranted} credits added to both accounts!`,
      });
      setClaimCode("");
      await Promise.all([refresh(), loadAll()]);
    } catch (err) {
      setClaimMsg({
        ok: false,
        text: err instanceof Error ? err.message : "Could not apply referral code.",
      });
    } finally {
      setClaimBusy(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    setDeletingJobId(jobId);
    try {
      await api.deleteJob(jobId);
      setRecentJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? { ...j, status: "deleted", filesExpired: true, signedOutputUrl: null }
            : j
        )
      );
    } finally {
      setDeletingJobId(null);
    }
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setCreatingKey(true);
    try {
      const res = await api.createApiKey(newKeyName.trim());
      setKeys((prev) => [res.key, ...prev]);
      setShowCreateModal(false);
      setNewKeyName("");
      setCreatedKeyOnce({ name: res.key.name, rawKey: res.rawKey });
    } finally {
      setCreatingKey(false);
    }
  };

  const handleDeleteKey = async (id: string) => {
    await api.deleteApiKey(id);
    setKeys((prev) => prev.filter((k) => k.id !== id));
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await api.deleteAccount();
      await signOut();
      navigate("/", { replace: true });
    } finally {
      setDeletingAccount(false);
    }
  };

  const chosenPlanObj = PLANS.find((p) => p.id === selectedPlan) ?? PLANS[1];
  const currentPlanObj = PLANS.find((p) => p.id === me.plan.id);
  const creditCap = currentPlanObj?.credits ?? 10;
  const creditPct = Math.min(100, Math.round((me.credits / Math.max(1, creditCap)) * 100));
  const lowCredits = me.credits <= 2;

  const totalApiRequests = keys.reduce((acc, k) => acc + Number(k.requestCount ?? 0), 0);
  const maxKeyRequests = Math.max(1, ...keys.map((k) => Number(k.requestCount ?? 0)));

  const mcpEndpoint = `${BRAND.url}/api/mcp`;
  const mcpSnippets: Record<McpTab, string> = {
    claude: `claude mcp add --transport http --scope user beverlyflow ${mcpEndpoint} \\\n  --header "Authorization: Bearer bf_your_api_key"`,
    codex: `codex mcp add beverlyflow --url ${mcpEndpoint}`,
    cursor: `{\n  "mcpServers": {\n    "beverlyflow": {\n      "url": "${mcpEndpoint}",\n      "headers": {\n        "Authorization": "Bearer bf_your_api_key"\n      }\n    }\n  }\n}`,
  };

  const codeSnippets: Record<CodeTab, string> = {
    curl: `curl -X GET "${BRAND.url}/api/v1/account" \\\n  -H "Authorization: Bearer bf_your_api_key"`,
    js: `const res = await fetch("${BRAND.url}/api/v1/account", {\n  headers: { Authorization: "Bearer bf_your_api_key" },\n});\nconsole.log(await res.json());`,
    python: `import requests\nr = requests.get(\n    "${BRAND.url}/api/v1/account",\n    headers={"Authorization": "Bearer bf_your_api_key"},\n)\nprint(r.json())`,
  };

  return (
    <div className="min-h-[82vh] bg-transparent py-8 sm:py-12 text-[#edf0f5]">
      <SeoHead
        title="Dashboard | BeverlyFlow"
        description="Manage your BeverlyFlow credits, past jobs, referrals, top-ups, personal bf_ API keys, and MCP server."
        path="/dashboard"
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        {/* Header + Usage Meter */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#a78bfa]">
              Workspace Dashboard
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {me.user.name || "Your Account"}
            </h1>
            <p className="text-sm text-slate-400">{me.user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              className="btn-gradient inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" /> Clean new image
            </Link>
            <Link
              to="/tools/batch"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/10"
            >
              Batch 20
            </Link>
          </div>
        </div>

        {/* Checkout status banner */}
        {checkoutNotice === "success" && (
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-200 backdrop-blur-md">
            Payment received — your NOWPayments invoice is being confirmed and credits will reflect
            shortly.
          </div>
        )}
        {checkoutNotice === "cancelled" && (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-950/50 px-4 py-3 text-sm text-amber-200 backdrop-blur-md">
            Checkout was cancelled. No crypto was charged.
          </div>
        )}

        {/* Low-credit upgrade nudge */}
        {lowCredits && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#a78bfa]/50 bg-[#6c47ff]/20 px-5 py-3.5 backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-sm text-white">
              <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
              <span>
                <strong>Running low ({me.credits} credits left).</strong> Grab a $1 1-day trial,
                one-time credit top-up, or invite a friend for +{REFERRAL_REWARD_CREDITS} free credits.
              </span>
            </div>
            <a
              href="#subscription"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-semibold text-black hover:bg-slate-200"
            >
              Refill credits <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {/* Top KPI Row: Credit Usage Meter + Active Plan + Privacy Auto-Delete */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bf-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Credit Balance
              </span>
              <Zap className="h-4 w-4 text-[#a78bfa]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-white">
                {me.credits.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">credits available</span>
            </div>
            <div className="space-y-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all ${
                    lowCredits
                      ? "bg-gradient-to-r from-amber-400 to-rose-500"
                      : "bg-gradient-to-r from-[#38bdf8] via-[#6c47ff] to-[#a78bfa]"
                  }`}
                  style={{ width: `${Math.max(4, creditPct)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {me.plan.name} tier · {me.credits >= 5 ? `${Math.floor(me.credits / 5)} full diffusion runs` : "Free browser C2PA strip always available"}
              </p>
            </div>
          </div>

          <div className="bf-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Current Plan
              </span>
              <CreditCard className="h-4 w-4 text-[#38bdf8]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-white">{me.plan.name}</span>
              <span className="rounded-full bg-[#6c47ff]/25 border border-[#a78bfa]/40 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#e9d5ff]">
                {me.plan.status}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {me.isPaidUser
                ? `Billed ${me.plan.billingInterval} via NOWPayments`
                : "Upgrade with a $1 1-day trial or save 26% on annual billing."}
            </p>
          </div>

          <div className="bf-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                File Privacy
              </span>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-lg font-bold text-white">24-hour auto-delete</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every uploaded &amp; cleaned file is purged automatically after {LIMITS.fileExpiryHours}h
              by our hourly cron job, or immediately with Delete below.
            </p>
          </div>
        </div>

        {/* PAST JOBS GALLERY (with Re-Download + Delete + Credits Used) */}
        <section id="jobs" className="bf-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#a78bfa]" />
              <h2 className="text-base font-semibold text-white">Recent Jobs Gallery</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              Auto-purged after 24h · {recentJobs.length} shown
            </span>
          </div>

          {loadingJobs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : recentJobs.length === 0 ? (
            <div className="px-5 py-10 text-center space-y-3">
              <p className="text-sm text-slate-300">No cleaned images yet.</p>
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#6c47ff] px-4 text-xs font-semibold text-white hover:bg-[#5a36e6]"
              >
                Try the live cleaner <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {recentJobs.slice(0, 15).map((job) => {
                const downloadUrl = job.signedPngUrl || job.signedOutputUrl || job.signedJpgUrl;
                const isDeleted = job.status === "deleted";
                return (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {downloadUrl && !job.filesExpired ? (
                        <img
                          src={downloadUrl}
                          alt={job.params?.originalFileName || job.type}
                          loading="lazy"
                          className="h-11 w-11 rounded-lg object-cover border border-white/15 bg-black/50 shrink-0"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 shrink-0">
                          <ImageIcon className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {job.params?.originalFileName || job.type.replace(/_/g, " ")}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-400">
                          <span
                            className={`rounded-full px-2 py-0.5 font-semibold uppercase text-[10px] ${
                              job.status === "completed"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : job.status === "failed"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : "bg-white/10 text-slate-300"
                            }`}
                          >
                            {job.status}
                          </span>
                          <span className="font-mono text-[#c4b5fd]">{job.cost} cr</span>
                          <span>·</span>
                          <span>{new Date(job.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {downloadUrl && !job.filesExpired ? (
                        <a
                          href={downloadUrl}
                          download
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#a78bfa]/40 bg-[#6c47ff]/20 px-3 text-xs font-semibold text-[#e9d5ff] hover:bg-[#6c47ff]/35"
                        >
                          <Download className="h-3.5 w-3.5" /> Re-download
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-500 px-2">
                          {isDeleted ? "Deleted" : "Expired (24h)"}
                        </span>
                      )}
                      {!isDeleted && (
                        <button
                          type="button"
                          disabled={deletingJobId === job.id}
                          onClick={() => void handleDeleteJob(job.id)}
                          aria-label="Delete job files now"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer disabled:opacity-50"
                        >
                          {deletingJobId === job.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* MONETISATION ROW: Subscription + One-Time Credit Top-Ups + Referrals (Give 5, Get 5) */}
        <div id="subscription" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Subscription + $1 Trial */}
          <section className="bf-card lg:col-span-7 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-white">Plans &amp; $1 Trial</h2>
                <p className="text-xs text-slate-400">
                  Monthly or yearly plans via NOWPayments crypto · Save 26% yearly
                </p>
              </div>
              <div className="inline-flex rounded-full border border-white/15 bg-black/50 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setInterval("monthly")}
                  className={`rounded-full px-3 py-1 font-semibold cursor-pointer ${
                    interval === "monthly" ? "bg-[#6c47ff] text-white" : "text-slate-300"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setInterval("yearly")}
                  className={`rounded-full px-3 py-1 font-semibold cursor-pointer ${
                    interval === "yearly" ? "bg-[#6c47ff] text-white" : "text-slate-300"
                  }`}
                >
                  Yearly · -26%
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLANS.map((p) => {
                const active = selectedPlan === p.id;
                const price = interval === "yearly" ? p.yearlyMonthlyUsd : p.monthlyUsd;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlan(p.id)}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? "border-[#a78bfa] bg-[#6c47ff]/20 shadow-[0_0_24px_-8px_rgba(108,71,255,0.6)]"
                        : "border-white/10 bg-black/40 hover:border-white/25"
                    }`}
                  >
                    <p className="text-xs font-semibold text-white">{p.name}</p>
                    <p className="mt-1 text-lg font-bold font-mono text-white">${price}/mo</p>
                    <p className="text-[11px] text-[#c4b5fd]">{p.credits.toLocaleString()} cr</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={checkoutBusy !== null}
                onClick={() => void handlePlanCheckout(true)}
                className="btn-gradient inline-flex h-11 flex-1 min-w-[180px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {checkoutBusy === "trial" && <Loader2 className="h-4 w-4 animate-spin" />}
                Start {chosenPlanObj.name} $1 Trial (1 day)
              </button>
              <button
                type="button"
                disabled={checkoutBusy !== null}
                onClick={() => void handlePlanCheckout(false)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer disabled:opacity-60"
              >
                {checkoutBusy === "plan" && <Loader2 className="h-4 w-4 animate-spin" />}
                Full {interval} ($
                {interval === "yearly" ? chosenPlanObj.yearlyTotalUsd : chosenPlanObj.monthlyUsd})
              </button>
            </div>

            {/* One-Time Credit-Pack Top-Ups */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">One-Time Credit Top-Ups</h3>
                <span className="text-[11px] text-slate-400">No subscription required</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CREDIT_PACKS.map((pack) => (
                  <div
                    key={pack.id}
                    className="rounded-xl border border-white/10 bg-black/45 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold text-white">{pack.name}</span>
                        {pack.badge && (
                          <span className="rounded-full bg-[#6c47ff]/30 px-2 py-0.5 text-[10px] font-semibold text-[#e9d5ff]">
                            {pack.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xl font-bold font-mono text-[#c4b5fd]">
                        ${pack.priceUsd}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                        {pack.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={checkoutBusy !== null}
                      onClick={() => void handleTopupCheckout(pack.id)}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#a78bfa]/40 bg-[#6c47ff]/20 text-xs font-semibold text-white hover:bg-[#6c47ff]/35 cursor-pointer disabled:opacity-50"
                    >
                      {checkoutBusy === pack.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Buy {pack.credits} cr
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {planError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/35 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {planError}
              </div>
            )}
          </section>

          {/* Referral Program (Give 5, Get 5) */}
          <section id="referrals" className="bf-card lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4 text-[#a78bfa]" />
                  <h2 className="text-lg font-semibold text-white">
                    Give {REFERRAL_REWARD_CREDITS}, Get {REFERRAL_REWARD_CREDITS}
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  +{referral?.earnedCredits ?? 0} cr earned
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Share your personal link. When a friend creates a BeverlyFlow account, both of you
                instantly receive <strong>+{REFERRAL_REWARD_CREDITS} bonus credits</strong>.
              </p>

              {referral && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/50 px-3 py-2.5">
                    <code className="text-xs font-mono text-[#e9d5ff] truncate">
                      {referral.shareUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText("ref-url", referral.shareUrl)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#6c47ff] px-2.5 text-[11.5px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
                    >
                      {copiedId === "ref-url" ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                      <p className="text-lg font-bold font-mono text-white">
                        {referral.invitedCount}
                      </p>
                      <p className="text-[11px] text-slate-400">Friends joined</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                      <p className="text-lg font-bold font-mono text-[#c4b5fd]">
                        {referral.code}
                      </p>
                      <p className="text-[11px] text-slate-400">Your referral code</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Claim a friend's code if not claimed yet */}
              {referral && !referral.hasClaimed && (
                <form onSubmit={handleClaimReferral} className="pt-3 border-t border-white/10 space-y-2">
                  <label className="block text-xs font-medium text-slate-300">
                    Have a friend&apos;s referral code?
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={claimCode}
                      onChange={(e) => setClaimCode(e.target.value)}
                      placeholder="BF-XXXXXXXX"
                      className="h-9 flex-1 rounded-lg border border-white/15 bg-black/50 px-3 text-xs font-mono text-white placeholder:text-slate-500 focus:border-[#a78bfa] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={claimBusy || !claimCode.trim()}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50 cursor-pointer"
                    >
                      {claimBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Apply"}
                    </button>
                  </div>
                </form>
              )}

              {claimMsg && (
                <p
                  className={`text-xs ${claimMsg.ok ? "text-emerald-300" : "text-rose-300"}`}
                  role="status"
                >
                  {claimMsg.text}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-[11.5px] text-slate-400">
              Referral credits never expire and work across all image cleaning, API, and MCP tools.
            </div>
          </section>
        </div>

        {/* DEVELOPER SECTION: API Keys + Usage Chart + Code Samples + MCP + Rate Limits */}
        <section id="api-keys" className="bf-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#a78bfa]" />
                <h2 className="text-base font-semibold text-white">Developer API Keys &amp; MCP</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Rate limit: <span className="font-mono text-slate-200">{LIMITS.v1UploadsPer10Min} uploads / 10 min</span> ·
                Up to {keysLimit} scoped <code className="text-[#c4b5fd]">bf_</code> keys · Total requests:{" "}
                <span className="font-mono text-[#c4b5fd]">{totalApiRequests.toLocaleString()}</span>
              </p>
            </div>
            <button
              type="button"
              disabled={keys.length >= keysLimit}
              onClick={() => setShowCreateModal(true)}
              className="btn-gradient inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> New API Key
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {/* Left: Keys list + usage bar chart */}
            <div className="lg:col-span-6 p-5 space-y-4">
              {loadingKeys ? (
                <div className="h-24 rounded-xl bg-white/5 animate-pulse" />
              ) : keys.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-black/40 p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-white">No API keys yet</p>
                  <p className="text-xs text-slate-400">
                    Create a personal <code className="text-[#c4b5fd]">bf_</code> key to call{" "}
                    <code>/api/v1</code> or connect Claude/Cursor MCP.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {keys.map((k) => {
                    const reqCount = Number(k.requestCount ?? 0);
                    const pct = Math.max(4, Math.round((reqCount / maxKeyRequests) * 100));
                    return (
                      <div
                        key={k.id}
                        className="rounded-xl border border-white/10 bg-black/45 p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{k.name}</p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
                                {k.prefix}…
                              </span>
                              <span>{reqCount.toLocaleString()} calls</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteKey(k.id)}
                            aria-label={`Revoke ${k.name}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {/* Mini per-key usage bar */}
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6c47ff] to-[#38bdf8]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <BarChart3 className="h-3.5 w-3.5 text-[#38bdf8]" />
                  OpenAPI 3.1 Reference &amp; Endpoints
                </span>
                <a href="/docs" className="font-semibold text-[#c4b5fd] hover:text-white">
                  Open /docs →
                </a>
              </div>
            </div>

            {/* Right: Copyable REST + MCP Snippets */}
            <div className="lg:col-span-6 p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    REST API Quickstart
                  </span>
                  <div className="inline-flex gap-1">
                    {(["curl", "js", "python"] as CodeTab[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setCodeTab(t)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase cursor-pointer ${
                          codeTab === t ? "bg-[#6c47ff] text-white" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative rounded-xl border border-white/10 bg-black/70 p-3.5">
                  <pre className="overflow-x-auto text-[11.5px] font-mono text-indigo-100 pr-8">
                    <code>{codeSnippets[codeTab]}</code>
                  </pre>
                  <button
                    type="button"
                    onClick={() => void copyText(`code-${codeTab}`, codeSnippets[codeTab])}
                    aria-label="Copy code snippet"
                    className="absolute right-2.5 top-2.5 rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    {copiedId === `code-${codeTab}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    MCP Server Setup
                  </span>
                  <div className="inline-flex gap-1">
                    {(["claude", "codex", "cursor"] as McpTab[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setMcpTab(t)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize cursor-pointer ${
                          mcpTab === t ? "bg-[#6c47ff] text-white" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative rounded-xl border border-white/10 bg-black/70 p-3.5">
                  <pre className="overflow-x-auto text-[11.5px] font-mono text-sky-100 pr-8">
                    <code>{mcpSnippets[mcpTab]}</code>
                  </pre>
                  <button
                    type="button"
                    onClick={() => void copyText(`mcp-${mcpTab}`, mcpSnippets[mcpTab])}
                    aria-label="Copy MCP snippet"
                    className="absolute right-2.5 top-2.5 rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    {copiedId === `mcp-${mcpTab}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PAYMENTS HISTORY + ACCOUNT ACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="bf-card lg:col-span-8 overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-white">Payment History</h2>
              <span className="font-mono text-[11px] text-slate-400">NOWPayments (USD)</span>
            </div>
            {loadingPayments ? (
              <div className="p-5 h-20 animate-pulse bg-white/5" />
            ) : paymentHistory.length === 0 ? (
              <p className="px-5 py-6 text-xs text-slate-400 text-center">
                No invoices yet. Start a $1 trial or credit pack above.
              </p>
            ) : (
              <div className="divide-y divide-white/10">
                {paymentHistory.slice(0, 10).map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-5 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-white">
                        ${(p.amount / 100).toFixed(2)} USD · +{p.credits.toLocaleString()} credits
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(p.createdAt).toLocaleString()} · {p.provider}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold uppercase text-[10px] ${
                        p.status === "completed" || p.status === "finished"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : p.status === "failed"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bf-card lg:col-span-4 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-white">Account Controls</h2>
              <p className="text-xs text-slate-400">
                Member since{" "}
                {new Date(me.user.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => void signOut()}
                className="w-full h-10 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="w-full h-10 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
              >
                Delete account permanently
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Create API Key Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bf-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Create API Key</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateKey} className="space-y-4">
              <input
                type="text"
                required
                maxLength={60}
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="e.g. Claude Code MCP or Production CI"
                className="h-11 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#a78bfa] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="h-10 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingKey}
                  className="btn-gradient h-10 rounded-xl px-4 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {creatingKey ? "Creating…" : "Create key"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reveal Created Key Once Modal */}
      {createdKeyOnce && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bf-card w-full max-w-lg p-6 space-y-4">
            <h3 className="text-base font-semibold text-white">Save your new API key</h3>
            <p className="text-xs text-slate-300">
              For security, we only store a SHA-256 hash. Copy{" "}
              <strong>{createdKeyOnce.name}</strong> now — it won&apos;t be shown again.
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#a78bfa]/40 bg-black/70 px-3.5 py-2.5">
              <code className="text-xs font-mono text-[#e9d5ff] break-all">
                {createdKeyOnce.rawKey}
              </code>
              <button
                type="button"
                onClick={() => void copyText("new-key", createdKeyOnce.rawKey)}
                className="rounded-lg bg-[#6c47ff] px-3 py-1.5 text-xs font-semibold text-white shrink-0 cursor-pointer"
              >
                {copiedId === "new-key" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCreatedKeyOnce(null)}
                className="btn-gradient h-10 rounded-xl px-5 text-xs font-semibold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bf-card w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-semibold text-white">Delete account permanently?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              This removes your account, active sessions, API keys, and job history permanently.
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="h-10 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => void handleDeleteAccount()}
                className="h-10 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer disabled:opacity-50"
              >
                {deletingAccount ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
