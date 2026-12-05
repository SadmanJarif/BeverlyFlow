import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Bitcoin,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Download,
  History,
  KeyRound,
  LayoutDashboard,
  Loader2,
  PlusSquare,
  RefreshCw,
  Settings,
  Trash2,
} from "lucide-react";
import { PRICING_PACKS, type PackId } from "../../shared/config";
import type { CreditsResponse, JobRecord, PaymentRecord } from "../../shared/types";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { formatRelativeExpiry } from "../lib/utils";
import { ImageCleanerTool } from "../components/ImageCleanerTool";
import { SeoHead } from "../components/SeoHead";
import { TextRewriterTool } from "../components/TextRewriterTool";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

type DashboardSection = "overview" | "new" | "history" | "billing" | "api-keys" | "settings";

function sectionFromPath(pathname: string): DashboardSection {
  if (pathname.startsWith("/dashboard/new")) return "new";
  if (pathname.startsWith("/dashboard/history")) return "history";
  if (pathname.startsWith("/dashboard/billing")) return "billing";
  if (pathname.startsWith("/dashboard/api-keys")) return "api-keys";
  if (pathname.startsWith("/dashboard/settings")) return "settings";
  return "overview";
}

export function DashboardPage() {
  const { me, loading, refresh, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const section = sectionFromPath(location.pathname);

  const [creditsData, setCreditsData] = useState<CreditsResponse | null>(null);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [fetching, setFetching] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // History filters
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // New job tool switcher
  const [newTool, setNewTool] = useState<"image" | "text">("image");

  // Billing checkout state
  const [checkoutBusy, setCheckoutBusy] = useState<string | null>(null);
  const [billingError, setBillingError] = useState<string | null>(null);

  // Settings delete account
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const checkoutState = searchParams.get("checkout");

  const loadDashboard = useCallback(async () => {
    setFetching(true);
    try {
      const [cRes, jRes, pRes] = await Promise.all([
        api.getCredits(),
        api.listJobs(),
        api.listPayments(),
      ]);
      setCreditsData(cRes);
      setJobs(jRes.jobs);
      setPayments(pRes.payments);
    } catch {
      // handled by auth guard
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (me?.authenticated) {
      void loadDashboard();
    } else if (!loading) {
      setFetching(false);
    }
  }, [me?.authenticated, loading, loadDashboard]);

  const handleDeleteJob = async (jobId: string) => {
    setDeletingId(jobId);
    try {
      await api.deleteJob(jobId);
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? {
                ...j,
                status: "deleted",
                filesExpired: true,
                signedOutputUrl: null,
                signedPngUrl: null,
                signedJpgUrl: null,
                signedInputUrl: null,
              }
            : j
        )
      );
      await refresh();
    } finally {
      setDeletingId(null);
    }
  };

  const handleCryptoCheckout = async (packId: PackId) => {
    setCheckoutBusy(packId);
    setBillingError(null);
    try {
      const res = await api.startNowPaymentsCheckout(packId);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setBillingError(err instanceof Error ? err.message : "Could not start crypto checkout.");
      setCheckoutBusy(null);
    }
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

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      if (typeFilter !== "all" && j.type !== typeFilter) return false;
      if (statusFilter !== "all" && j.status !== statusFilter) return false;
      return true;
    });
  }, [jobs, typeFilter, statusFilter]);

  const jobsThisMonth = useMemo(() => {
    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);
    return jobs.filter((j) => new Date(j.createdAt) >= startOfMonth).length;
  }, [jobs]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28">
        <Loader2 className="h-6 w-6 animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  if (!me?.authenticated) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Card>
          <h1 className="text-2xl font-bold text-white">Sign in to open your Dashboard</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Access your credit balance, job history, crypto billing, and instant file deletion.
          </p>
          <Button className="mt-6" asChild>
            <Link to="/login?mode=signup">Sign in — 3 Free Credits</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const sidebarItems: { id: DashboardSection; to: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "new", to: "/dashboard/new", label: "New Job", icon: PlusSquare },
    { id: "history", to: "/dashboard/history", label: "History", icon: History },
    { id: "billing", to: "/dashboard/billing", label: "Billing / Credits", icon: CreditCard },
    { id: "api-keys", to: "/dashboard/api-keys", label: "API Keys", icon: KeyRound },
    { id: "settings", to: "/dashboard/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <SeoHead
        title="Dashboard — BeverlyFlow"
        description="Manage BeverlyFlow credits, new cleaning jobs, job history, crypto billing, and account settings."
        path={location.pathname}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <Card className="p-3">
            <div className="px-3 py-2 mb-2 border-b border-white/[0.06]">
              <p className="text-xs font-semibold text-white truncate">{me.user?.name}</p>
              <p className="text-[11px] text-zinc-500 truncate">{me.user?.email}</p>
            </div>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto">
              {sidebarItems.map((item) => {
                const active = section === item.id;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#2563EB] text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </Card>

          <Card className="p-4 hidden lg:block">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Credits</span>
              <Coins className="h-4 w-4 text-[#3B82F6]" />
            </div>
            <p className="mt-1 text-2xl font-extrabold text-white">
              {creditsData?.balance ?? me.credits}
            </p>
            <Button size="sm" className="mt-3 w-full" asChild>
              <Link to="/dashboard/billing">Buy Credits</Link>
            </Button>
          </Card>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {section === "overview" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-white">Overview</h1>
                  <p className="text-xs text-zinc-400">
                    Quick snapshot of your credits, monthly activity, and recent jobs.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => void loadDashboard()}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="p-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Credit Balance</span>
                    <Coins className="h-4 w-4 text-[#3B82F6]" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-white">
                    {creditsData?.balance ?? me.credits}
                  </p>
                  <Link
                    to="/dashboard/billing"
                    className="mt-2 inline-block text-xs text-[#3B82F6] hover:underline"
                  >
                    Top up with crypto →
                  </Link>
                </Card>

                <Card className="p-5">
                  <span className="text-xs text-zinc-400">Jobs This Month</span>
                  <p className="mt-2 text-3xl font-extrabold text-white">{jobsThisMonth}</p>
                  <p className="mt-1 text-xs text-zinc-500">{jobs.length} total in last 30d</p>
                </Card>

                <Card className="p-5">
                  <span className="text-xs text-zinc-400">Account Tier</span>
                  <p className="mt-2 text-xl font-bold text-white">
                    {me.isPaidUser ? "Paid (Batch Unlocked)" : "Free Tier"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Files auto-delete 24h after creation
                  </p>
                </Card>
              </div>

              {/* Quick Upload */}
              <div>
                <h2 className="text-sm font-semibold text-white mb-3">Quick Upload</h2>
                <ImageCleanerTool defaultTab="scan" />
              </div>

              {/* Recent Jobs with Thumbnails */}
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-white">Recent Jobs</h2>
                  <Link
                    to="/dashboard/history"
                    className="text-xs text-[#3B82F6] hover:underline"
                  >
                    View all →
                  </Link>
                </div>
                {fetching ? (
                  <p className="py-6 text-center text-xs text-zinc-400">Loading…</p>
                ) : jobs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-400">
                    No jobs yet. Drop an image above to run your first scan or clean pass.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {jobs.slice(0, 4).map((job) => (
                      <div
                        key={job.id}
                        className="flex items-center gap-3 rounded-xl border border-white/8 bg-zinc-950/80 p-3"
                      >
                        {job.signedOutputUrl || job.signedPngUrl ? (
                          <img
                            src={job.signedOutputUrl || job.signedPngUrl || ""}
                            alt={job.params.originalFileName || job.type}
                            className="h-12 w-12 rounded-lg object-cover border border-white/10 shrink-0"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-900 border border-white/10 text-[10px] text-zinc-500 shrink-0">
                            {job.type === "text_rewrite" ? "TEXT" : "EXPIRED"}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-white truncate">
                            {job.params.originalFileName || job.type.replace("_", " ")}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-400">
                            <Badge variant={job.status === "completed" ? "success" : "secondary"}>
                              {job.status}
                            </Badge>
                            <span>{job.cost} cr</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}

          {/* NEW JOB (ALL TOOLS) */}
          {section === "new" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-white">New Job</h1>
                  <p className="text-xs text-zinc-400">
                    Run Image Scan, Metadata Strip, Visible Logo Remove, Deep Clean, Batch, or AI
                    Text Rewriter.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-zinc-950 p-1 border border-white/8">
                  <Button
                    size="sm"
                    variant={newTool === "image" ? "default" : "ghost"}
                    onClick={() => setNewTool("image")}
                  >
                    Image Tools
                  </Button>
                  <Button
                    size="sm"
                    variant={newTool === "text" ? "default" : "ghost"}
                    onClick={() => setNewTool("text")}
                  >
                    AI Text Rewriter
                  </Button>
                </div>
              </div>

              {newTool === "image" ? (
                <ImageCleanerTool defaultTab="scan" />
              ) : (
                <TextRewriterTool />
              )}
            </div>
          )}

          {/* HISTORY */}
          {section === "history" && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">Job History (Last 30 Days)</h1>
                  <p className="text-xs text-zinc-400">
                    Download files until 24h expiry or click Delete Now to purge immediately.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-zinc-200"
                  >
                    <option value="all">All types</option>
                    <option value="logo_remove">Logo Remove</option>
                    <option value="deep_clean">Deep Clean</option>
                    <option value="text_rewrite">Text Rewrite</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-zinc-200"
                  >
                    <option value="all">All statuses</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="deleted">Deleted</option>
                  </select>
                </div>
              </div>

              {filteredJobs.length === 0 ? (
                <p className="py-10 text-center text-xs text-zinc-400">
                  No jobs match your filters.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-zinc-400">
                        <th className="py-2.5 pr-4">Type</th>
                        <th className="py-2.5 pr-4">File</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 pr-4">Cost</th>
                        <th className="py-2.5 pr-4">Expiry</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredJobs.map((job) => (
                        <tr key={job.id}>
                          <td className="py-3 pr-4 font-medium capitalize text-white">
                            {job.type.replace("_", " ")}
                          </td>
                          <td className="py-3 pr-4 text-zinc-400">
                            {job.params.originalFileName ||
                              (job.params.wordCount
                                ? `${job.params.wordCount} words`
                                : job.id.slice(0, 8))}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge
                              variant={
                                job.status === "completed"
                                  ? "success"
                                  : job.status === "failed"
                                    ? "destructive"
                                    : "secondary"
                              }
                            >
                              {job.status}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 text-zinc-300">{job.cost} cr</td>
                          <td className="py-3 pr-4 text-zinc-400">
                            {job.type === "text_rewrite" ? (
                              "—"
                            ) : job.filesExpired ? (
                              <span className="text-zinc-500">Purged</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-blue-300">
                                <Clock className="h-3 w-3" />
                                {formatRelativeExpiry(job.expiresAt)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {!job.filesExpired && (job.signedPngUrl || job.signedOutputUrl) && (
                                <Button size="sm" variant="outline" asChild>
                                  <a href={job.signedPngUrl || job.signedOutputUrl || "#"}>
                                    <Download className="h-3 w-3" />
                                    PNG
                                  </a>
                                </Button>
                              )}
                              {!job.filesExpired && job.signedJpgUrl && (
                                <Button size="sm" variant="outline" asChild>
                                  <a href={job.signedJpgUrl}>
                                    <Download className="h-3 w-3" />
                                    JPG
                                  </a>
                                </Button>
                              )}
                              {!job.filesExpired && job.type !== "text_rewrite" && (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={deletingId === job.id}
                                  onClick={() => void handleDeleteJob(job.id)}
                                >
                                  {deletingId === job.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3 w-3" />
                                  )}
                                  Delete
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {/* BILLING / BUY CREDITS */}
          {section === "billing" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white">Billing &amp; Buy Credits</h1>
                <p className="text-xs text-zinc-400">
                  Pay with crypto via NOWPayments. Credits are added automatically upon network
                  confirmation.
                </p>
              </div>

              {checkoutState === "success" && (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <span>
                    Payment submitted! Your credits will appear automatically as soon as NOWPayments
                    confirms the transaction.
                  </span>
                </div>
              )}

              {billingError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
                  {billingError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PRICING_PACKS.map((pack) => (
                  <Card key={pack.id} className="p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-white">{pack.name}</h3>
                        <Badge variant={pack.billing === "one_time" ? "default" : "secondary"}>
                          {pack.billing === "one_time" ? "Pack" : "1-Mo Pass"}
                        </Badge>
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-white">
                        ${pack.priceUsd.toFixed(pack.billing === "monthly" ? 0 : 2)}
                      </p>
                      <p className="text-xs font-medium text-[#3B82F6]">
                        {pack.credits} credits{" "}
                        {pack.neverExpires ? "· never expire" : "· 1 month"}
                      </p>
                      <p className="mt-2 text-[11px] text-zinc-400">{pack.description}</p>
                    </div>
                    <Button
                      size="sm"
                      className="mt-4 w-full"
                      disabled={checkoutBusy !== null}
                      onClick={() => void handleCryptoCheckout(pack.id)}
                    >
                      {checkoutBusy === pack.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Bitcoin className="h-3.5 w-3.5" />
                      )}
                      Pay with crypto
                    </Button>
                  </Card>
                ))}
              </div>

              {/* Payment History Table */}
              <Card>
                <h2 className="text-base font-semibold text-white mb-4">Payment History</h2>
                {payments.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">
                    No payments recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-zinc-400">
                          <th className="py-2 pr-4">Date</th>
                          <th className="py-2 pr-4">Provider</th>
                          <th className="py-2 pr-4">Amount</th>
                          <th className="py-2 pr-4">Credits</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-4 text-zinc-400">
                              {new Date(p.createdAt).toLocaleString()}
                            </td>
                            <td className="py-2.5 pr-4 capitalize text-zinc-200">{p.provider}</td>
                            <td className="py-2.5 pr-4 text-white">
                              ${(p.amount / 100).toFixed(2)}
                            </td>
                            <td className="py-2.5 pr-4 text-blue-300">+{p.credits} cr</td>
                            <td className="py-2.5">
                              <Badge
                                variant={
                                  p.status === "completed"
                                    ? "success"
                                    : p.status === "failed"
                                      ? "destructive"
                                      : "secondary"
                                }
                              >
                                {p.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* API KEYS (COMING SOON) */}
          {section === "api-keys" && (
            <Card className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#3B82F6]" />
                <h1 className="text-xl font-bold text-white">API Keys</h1>
                <Badge>Coming Soon</Badge>
              </div>
              <p className="text-sm text-zinc-400 max-w-xl">
                Programmatic REST API access for automated C2PA scanning, visible logo removal, and
                Deep Clean pipelines is currently in private beta. Your existing credit packs will
                work seamlessly with API keys once launched.
              </p>
              <Button variant="outline" size="sm" asChild>
                <Link to="/developers">Preview API Documentation</Link>
              </Button>
            </Card>
          )}

          {/* SETTINGS */}
          {section === "settings" && (
            <div className="space-y-6">
              <Card className="space-y-4">
                <h1 className="text-xl font-bold text-white">Account Settings</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl bg-zinc-950 p-3.5 border border-white/8">
                    <span className="text-zinc-500">Name</span>
                    <p className="mt-1 text-sm font-medium text-white">{me.user?.name}</p>
                  </div>
                  <div className="rounded-xl bg-zinc-950 p-3.5 border border-white/8">
                    <span className="text-zinc-500">Email</span>
                    <p className="mt-1 text-sm font-medium text-white">{me.user?.email}</p>
                  </div>
                </div>
              </Card>

              <Card className="border-red-500/25 space-y-3">
                <h2 className="text-base font-semibold text-red-300">Danger Zone</h2>
                <p className="text-xs text-zinc-400">
                  Permanently delete your BeverlyFlow account, sessions, credit ledger, and any
                  remaining stored files. This cannot be undone.
                </p>
                {!confirmDelete ? (
                  <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(true)}>
                    Delete Account
                  </Button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={deletingAccount}
                      onClick={() => void handleDeleteAccount()}
                    >
                      {deletingAccount ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Yes, Permanently Delete My Account
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
