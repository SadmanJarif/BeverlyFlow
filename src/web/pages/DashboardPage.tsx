import React, { useCallback, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Check,
  Copy,
  CreditCard,
  Download,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  BRAND,
  PLANS,
  type BillingInterval,
  type PlanId,
} from "../../shared/config";
import type { ApiKeyRow, JobRecord, PaymentRecord } from "../../shared/types";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";

type McpTab = "claude" | "codex" | "cursor";

export function DashboardPage() {
  const { me, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Plan selector state
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("grow");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  // API keys state
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [keysLimit, setKeysLimit] = useState(10);
  const [loadingKeys, setLoadingKeys] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [createdKeyOnce, setCreatedKeyOnce] = useState<{ name: string; rawKey: string } | null>(
    null
  );
  const [copyModalTab, setCopyModalTab] = useState<"claude" | "curl">("claude");

  // MCP snippet tab
  const [mcpTab, setMcpTab] = useState<McpTab>("claude");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Delete account modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Recent jobs & payments history state
  const [recentJobs, setRecentJobs] = useState<JobRecord[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);

  const checkoutNotice = searchParams.get("checkout");

  const loadKeys = useCallback(async () => {
    setLoadingKeys(true);
    try {
      const res = await api.listApiKeys();
      setKeys(res.keys);
      setKeysLimit(res.limit);
    } catch {
      // ignore
    } finally {
      setLoadingKeys(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setLoadingJobs(true);
    setLoadingPayments(true);
    try {
      const [jobsRes, payRes] = await Promise.allSettled([
        api.listJobs(),
        api.listPayments(),
      ]);
      if (jobsRes.status === "fulfilled") setRecentJobs(jobsRes.value.jobs);
      if (payRes.status === "fulfilled") setPaymentHistory(payRes.value.payments);
    } finally {
      setLoadingJobs(false);
      setLoadingPayments(false);
    }
  }, []);

  useEffect(() => {
    if (me?.authenticated) {
      void loadKeys();
      void loadHistory();
    }
  }, [me?.authenticated, loadKeys, loadHistory]);

  // Smooth scroll to #subscription or #api-keys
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
      <div className="flex justify-center py-28 bg-[#faf9ff]">
        <Loader2 className="h-6 w-6 animate-spin text-[#6c47ff]" />
      </div>
    );
  }

  if (!me?.authenticated || !me.user) {
    return <Navigate to="/login?redirect_uri=dashboard" replace />;
  }

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleStartTrial = async () => {
    setCheckoutBusy(true);
    setPlanError(null);
    try {
      const res = await api.startNowPaymentsCheckout(selectedPlan, interval, true);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : "Could not start trial invoice.");
      setCheckoutBusy(false);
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
  const memberSince = new Date(me.user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const mcpEndpoint = `${BRAND.url}/api/mcp`;
  const mcpSnippets: Record<McpTab, string> = {
    claude: `claude mcp add --transport http --scope user beverlyflow ${mcpEndpoint} \\\n  --header "Authorization: Bearer bf_your_api_key"`,
    codex: `codex mcp add beverlyflow --url ${mcpEndpoint}`,
    cursor: `{\n  "mcpServers": {\n    "beverlyflow": {\n      "url": "${mcpEndpoint}",\n      "headers": {\n        "Authorization": "Bearer bf_your_api_key"\n      }\n    }\n  }\n}`,
  };

  return (
    <div className="min-h-[80vh] bg-[#faf9ff] py-10 sm:py-14">
      <SeoHead
        title="Account | BeverlyFlow"
        description="Manage your BeverlyFlow plan, credits, personal bf_ API keys, and MCP server setup."
        path="/dashboard"
      />

      {/* Centered single-column Account layout (~420px wide matching ui/dashboard-full.png) */}
      <div className="mx-auto max-w-[440px] px-4 space-y-5">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0d0d0d]">Account</h1>
          <p className="text-[13px] text-[#6b6b73]">{me.user.email}</p>
        </div>

        {checkoutNotice === "success" && (
          <div className="rounded-xl border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-3 text-[13px] text-[#15803d]">
            Payment submitted via NOWPayments. Your plan and credits unlock automatically upon
            confirmation.
          </div>
        )}

        {/* PLAN CARD (#subscription) */}
        <section
          id="subscription"
          className="rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-hairline space-y-4"
        >
          <div>
            <p className="text-[18px] font-bold text-[#0d0d0d]">{me.plan.name}</p>
            <p className="text-[13px] text-[#6b6b73]">
              {me.credits} credit{me.credits === 1 ? "" : "s"} left
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#ebebeb]">
            <span className="text-[13px] font-semibold text-[#0d0d0d]">Pick a plan</span>
            <div className="inline-flex items-center gap-0.5 rounded-[10px] border border-[#ebebeb] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setInterval("monthly")}
                className={`rounded-[8px] px-2.5 py-1 text-[12px] font-semibold cursor-pointer ${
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
                className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[12px] font-semibold cursor-pointer ${
                  interval === "yearly"
                    ? "bg-[#f2efff] text-[#6c47ff]"
                    : "text-[#6b6b73] hover:text-[#0d0d0d]"
                }`}
              >
                Yearly
                <span className="rounded-full bg-[#ecfdf3] px-1.5 py-0.5 text-[10px] font-semibold text-[#15803d]">
                  Save 26%
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {PLANS.map((plan) => {
              const active = selectedPlan === plan.id;
              const price = interval === "yearly" ? plan.yearlyMonthlyUsd : plan.monthlyUsd;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    active
                      ? "border-[#6c47ff] bg-[#faf9ff]"
                      : "border-[#ebebeb] bg-white hover:border-[#d9d4ee]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        active ? "border-[#6c47ff] bg-[#6c47ff]" : "border-[#d9d4ee]"
                      }`}
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-bold text-[#0d0d0d]">{plan.name}</span>
                        {plan.badge && (
                          <span className="text-[11px] font-semibold text-[#6c47ff]">
                            {plan.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6b6b73] truncate">{plan.capacityLabel}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[14px] font-bold text-[#0d0d0d]">${price}</p>
                    <p className="text-[10px] text-[#8a8a93]">/ month</p>
                  </div>
                </button>
              );
            })}
          </div>

          {planError && (
            <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12px] text-[#b91c1c]">
              {planError}
            </div>
          )}

          <div>
            <button
              type="button"
              disabled={checkoutBusy}
              onClick={() => void handleStartTrial()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors cursor-pointer"
            >
              {checkoutBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              Try {chosenPlanObj.name} for $1
            </button>
            <p className="mt-2 text-center text-[11px] text-[#8a8a93]">
              Every plan starts with a $1 trial for one day via NOWPayments · Cancel anytime
            </p>
          </div>
        </section>

        {/* API KEYS CARD (#api-keys) */}
        <section
          id="api-keys"
          className="rounded-2xl border border-[#ebebeb] bg-white shadow-hairline overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#ebebeb]">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-bold text-[#0d0d0d]">API keys</h2>
              {keys.length > 0 && (
                <span className="text-[12px] text-[#8a8a93]">
                  · {keys.length} of {keysLimit}
                </span>
              )}
            </div>
            {keys.length > 0 && keys.length < keysLimit && (
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#ebebeb] bg-white px-2.5 text-[12px] font-semibold text-[#0d0d0d] hover:bg-[#faf9ff] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Create key
              </button>
            )}
          </div>

          <div className="p-5">
            {loadingKeys ? (
              <p className="py-4 text-center text-[12px] text-[#8a8a93]">Loading keys…</p>
            ) : keys.length === 0 ? (
              <div className="py-4 text-center space-y-3">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#f2efff] text-[#6c47ff]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <p className="mx-auto max-w-[260px] text-[12px] leading-relaxed text-[#6b6b73]">
                  Clean watermarks from your own code, or from Claude Code, Cursor, and Codex.
                  Removals use your credits.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#6c47ff] px-3.5 text-[13px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Create key
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#ebebeb]">
                {keys.map((k) => (
                  <div key={k.id} className="flex items-center justify-between py-2.5 gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#0d0d0d] truncate">{k.name}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#8a8a93]">
                        <span className="rounded bg-[#faf9ff] border border-[#ebebeb] px-1.5 py-0.5 font-mono text-[#0d0d0d]">
                          {k.prefix}
                        </span>
                        <span className="rounded bg-[#f2efff] px-1.5 py-0.5 font-mono text-[10px] text-[#5a36e6]">
                          {(k.scopes && k.scopes.length > 0 ? k.scopes : ["*"]).join(", ")}
                        </span>
                        <span>{k.requestCount ?? 0} calls</span>
                        <span>
                          · {k.lastUsedAt ? `Used ${new Date(k.lastUsedAt).toLocaleDateString()}` : "Never used"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      title="Delete key"
                      onClick={() => void handleDeleteKey(k.id)}
                      className="rounded-lg p-1.5 text-[#8a8a93] hover:bg-[#fef2f2] hover:text-[#dc2626] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#ebebeb] bg-[#faf9ff] px-5 py-3 text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#8a8a93]">REST API</span>
              <code className="font-mono text-[11px] text-[#0d0d0d] truncate">
                {BRAND.url}/api/v1
              </code>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void copyText("rest-base", `${BRAND.url}/api/v1`)}
                className="text-[#8a8a93] hover:text-[#0d0d0d] cursor-pointer"
                title="Copy REST API base URL"
              >
                {copiedId === "rest-base" ? (
                  <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <a href="/docs" className="font-semibold text-[#6c47ff] hover:underline">
                Docs
              </a>
            </div>
          </div>
        </section>

        {/* MCP SERVER CARD */}
        <section className="rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-hairline space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-[#0d0d0d]">MCP server</h2>
            <div className="flex items-center gap-1.5 text-[11px] text-[#8a8a93]">
              <code className="font-mono truncate max-w-[190px]">{mcpEndpoint}</code>
              <button
                type="button"
                onClick={() => void copyText("mcp-url", mcpEndpoint)}
                className="hover:text-[#0d0d0d] cursor-pointer"
                title="Copy MCP URL"
              >
                {copiedId === "mcp-url" ? (
                  <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-[10px] border border-[#ebebeb] bg-white p-1">
            {(
              [
                ["claude", "Claude Code"],
                ["codex", "Codex"],
                ["cursor", "Cursor"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMcpTab(id)}
                className={`rounded-[8px] px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                  mcpTab === id
                    ? "bg-[#f2efff] text-[#6c47ff]"
                    : "text-[#6b6b73] hover:text-[#0d0d0d]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative rounded-xl bg-[#0d0d0d] p-3.5 text-white">
            <button
              type="button"
              onClick={() => void copyText(`mcp-${mcpTab}`, mcpSnippets[mcpTab])}
              className="absolute right-2.5 top-2.5 rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {copiedId === `mcp-${mcpTab}` ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <pre className="overflow-x-auto pr-7 font-mono text-[11px] leading-relaxed text-zinc-100">
              {mcpSnippets[mcpTab]}
            </pre>
          </div>

          <p className="text-[12px] text-[#6b6b73]">
            Authenticate with a personal <code className="font-mono text-[#0d0d0d]">bf_</code> key
            above. Tools are listed in{" "}
            <a href="/docs" className="font-semibold text-[#6c47ff] hover:underline">
              API docs
            </a>
            .
          </p>
        </section>

        {/* RECENT JOBS HISTORY */}
        <section
          id="jobs"
          className="rounded-2xl border border-[#ebebeb] bg-white shadow-hairline overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#ebebeb]">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#6c47ff]" />
              <h2 className="text-[14px] font-bold text-[#0d0d0d]">Recent jobs</h2>
            </div>
            <span className="text-[11px] text-[#8a8a93]">{recentJobs.length} shown</span>
          </div>
          <div className="p-5">
            {loadingJobs ? (
              <p className="py-4 text-center text-[12px] text-[#8a8a93]">Loading jobs…</p>
            ) : recentJobs.length === 0 ? (
              <p className="py-4 text-center text-[12px] text-[#6b6b73]">
                No cleaning jobs yet. Upload an image on the homepage or any tool page to see results here.
              </p>
            ) : (
              <div className="divide-y divide-[#ebebeb]">
                {recentJobs.slice(0, 15).map((job) => {
                  const dlUrl = job.signedPngUrl || job.signedOutputUrl || job.signedJpgUrl;
                  return (
                    <div key={job.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[13px] font-semibold text-[#0d0d0d] capitalize">
                            {job.type.replace("_", " ")}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              job.status === "completed"
                                ? "bg-[#ecfdf3] text-[#15803d]"
                                : job.status === "failed"
                                  ? "bg-[#fef2f2] text-[#dc2626]"
                                  : "bg-[#faf9ff] text-[#6c47ff]"
                            }`}
                          >
                            {job.status}
                          </span>
                          <span className="text-[11px] font-mono text-[#6b6b73]">
                            {job.cost} cr
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#8a8a93]">
                          {new Date(job.createdAt).toLocaleString()}
                        </p>
                        {job.error && (
                          <p className="mt-1 text-[11px] text-[#dc2626] break-words">{job.error}</p>
                        )}
                      </div>
                      {dlUrl && job.status === "completed" && (
                        <a
                          href={dlUrl}
                          download
                          className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-[8px] border border-[#e7e1ff] bg-[#faf9ff] px-2.5 text-[11.5px] font-semibold text-[#6c47ff] hover:bg-[#f2efff]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* PAYMENTS HISTORY */}
        <section
          id="payments"
          className="rounded-2xl border border-[#ebebeb] bg-white shadow-hairline overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#ebebeb]">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#6c47ff]" />
              <h2 className="text-[14px] font-bold text-[#0d0d0d]">Payments</h2>
            </div>
            <span className="text-[11px] text-[#8a8a93]">{paymentHistory.length} total</span>
          </div>
          <div className="p-5">
            {loadingPayments ? (
              <p className="py-4 text-center text-[12px] text-[#8a8a93]">Loading payments…</p>
            ) : paymentHistory.length === 0 ? (
              <p className="py-4 text-center text-[12px] text-[#6b6b73]">
                No invoices yet. Pick a plan above to start a $1 1-day trial or subscription via NOWPayments.
              </p>
            ) : (
              <div className="divide-y divide-[#ebebeb]">
                {paymentHistory.slice(0, 15).map((p) => (
                  <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0d0d0d]">
                        ${(p.amount >= 100 ? p.amount / 100 : p.amount).toFixed(2)} · {p.credits} credits
                      </p>
                      <p className="text-[11px] text-[#8a8a93]">
                        {p.provider} · {new Date(p.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                        p.status === "completed" || p.status === "finished" || p.status === "confirmed"
                          ? "bg-[#ecfdf3] text-[#15803d]"
                          : "bg-[#fefce8] text-[#a16207]"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* MEMBER SINCE + DELETE ACCOUNT */}
        <section className="rounded-2xl border border-[#ebebeb] bg-white divide-y divide-[#ebebeb] shadow-hairline text-[13px]">
          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-[#6b6b73]">Member since</span>
            <span className="font-semibold text-[#0d0d0d]">{memberSince}</span>
          </div>
          <div className="flex items-center justify-between px-5 py-3.5">
            <span className="text-[#6b6b73]">Account</span>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="font-semibold text-[#dc2626] hover:underline cursor-pointer"
            >
              Delete account
            </button>
          </div>
        </section>
      </div>

      {/* MODAL 1: CREATE API KEY (matches ui/modal-create-api-key.png) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="animate-cxl-pop w-full max-w-[420px] rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-xl">
            <h3 className="text-[18px] font-bold text-[#0d0d0d]">Create API key</h3>
            <form onSubmit={handleCreateKey} className="mt-4 space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#0d0d0d] mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Claude Code"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="h-11 w-full rounded-[10px] border border-[#6c47ff] bg-white px-3.5 text-[14px] text-[#0d0d0d] placeholder:text-[#8a8a93] focus:outline-none focus:ring-2 focus:ring-[#6c47ff]/20"
                />
                <p className="mt-1.5 text-[12px] text-[#6b6b73]">
                  Name it after where it will live, so you know which one to delete later.
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="inline-flex h-9 items-center rounded-[10px] border border-[#ebebeb] bg-white px-3.5 text-[13px] font-semibold text-[#0d0d0d] hover:bg-[#f4f4f6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingKey || !newKeyName.trim()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#6c47ff] px-4 text-[13px] font-semibold text-white hover:bg-[#5a36e6] disabled:opacity-50 cursor-pointer"
                >
                  {creatingKey && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: COPY YOUR KEY ONCE (with Claude Code & curl tabs) */}
      {createdKeyOnce && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="animate-cxl-pop w-full max-w-[480px] rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0d0d0d]">Copy your key</h3>
              <button
                type="button"
                onClick={() => setCreatedKeyOnce(null)}
                className="rounded-lg p-1 text-[#8a8a93] hover:text-[#0d0d0d] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-[13px] text-[#6b6b73]">
              This key for <strong>{createdKeyOnce.name}</strong> is shown{" "}
              <strong className="text-[#0d0d0d]">once</strong>. Store it safely; we only save its
              SHA-256 hash.
            </p>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e7e1ff] bg-[#faf9ff] px-3.5 py-2.5">
              <code className="font-mono text-[12px] text-[#0d0d0d] break-all">
                {createdKeyOnce.rawKey}
              </code>
              <button
                type="button"
                onClick={() => void copyText("raw-key", createdKeyOnce.rawKey)}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#6c47ff] px-2.5 text-[12px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
              >
                {copiedId === "raw-key" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === "raw-key" ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="inline-flex items-center gap-1 rounded-[10px] border border-[#ebebeb] p-1">
              <button
                type="button"
                onClick={() => setCopyModalTab("claude")}
                className={`rounded-[8px] px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                  copyModalTab === "claude"
                    ? "bg-[#f2efff] text-[#6c47ff]"
                    : "text-[#6b6b73]"
                }`}
              >
                Claude Code
              </button>
              <button
                type="button"
                onClick={() => setCopyModalTab("curl")}
                className={`rounded-[8px] px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                  copyModalTab === "curl"
                    ? "bg-[#f2efff] text-[#6c47ff]"
                    : "text-[#6b6b73]"
                }`}
              >
                curl
              </button>
            </div>

            <pre className="overflow-x-auto rounded-xl bg-[#0d0d0d] p-3.5 font-mono text-[11px] leading-relaxed text-zinc-100">
              {copyModalTab === "claude"
                ? `claude mcp add --transport http --scope user beverlyflow ${mcpEndpoint} \\\n  --header "Authorization: Bearer ${createdKeyOnce.rawKey}"`
                : `curl -s ${BRAND.url}/api/v1/account \\\n  -H "Authorization: Bearer ${createdKeyOnce.rawKey}"`}
            </pre>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCreatedKeyOnce(null)}
                className="inline-flex h-9 items-center rounded-[10px] bg-[#6c47ff] px-4 text-[13px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE ACCOUNT CONFIRM */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="animate-cxl-pop w-full max-w-[400px] rounded-2xl border border-[#ebebeb] bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-[18px] font-bold text-[#0d0d0d]">Delete account?</h3>
            <p className="text-[13px] text-[#6b6b73]">
              This permanently deletes your account, sessions, API keys, credits, and stored files.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="inline-flex h-9 items-center rounded-[10px] border border-[#ebebeb] bg-white px-3.5 text-[13px] font-semibold text-[#0d0d0d] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => void handleDeleteAccount()}
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#dc2626] px-4 text-[13px] font-semibold text-white hover:bg-[#b91c1c] cursor-pointer"
              >
                {deletingAccount && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Delete account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
