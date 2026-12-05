import { useCallback, useEffect, useState } from "react";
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
  FileSearch,
  Gift,
  Home,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  Shield,
  Sparkles,
  Trash2,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { BRAND, REFERRAL_REWARD_CREDITS } from "../../shared/config";
import { TOOLS_REGISTRY } from "../../shared/tools";
import type { ApiKeyRow, BillingOverviewResponse, JobRecord } from "../../shared/types";
import { BrandLogo } from "../components/BrandLogo";
import { SeoHead } from "../components/SeoHead";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarNav,
  SidebarSection,
  SidebarToggle,
  useSidebar,
} from "../components/ui/sidebar";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { BillingView } from "./dashboard/BillingView";

function DashboardBrandMark() {
  const { collapsed } = useSidebar();
  return (
    <Link
      to="/"
      aria-label="BeverlyFlow home"
      className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]"
    >
      {collapsed ? (
        <img
          src="/logo-128.png"
          srcSet="/logo-64.png 1x, /logo-128.png 2x"
          width={28}
          height={28}
          alt="BeverlyFlow"
          className="size-7 shrink-0 rounded-xl object-contain"
        />
      ) : (
        <BrandLogo size="sm" />
      )}
    </Link>
  );
}

function DashboardUserFooter({
  user,
  onSignOut,
}: {
  user: { name: string; email: string };
  onSignOut: () => void;
}) {
  const { collapsed } = useSidebar();
  const initial = (user.name || user.email || "U").charAt(0).toUpperCase();
  return (
    <div className="flex w-full flex-col gap-2">
      <Link
        to="/"
        title="Back to homepage"
        className={`flex items-center rounded-xl text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors ${
          collapsed ? "justify-center p-2" : "gap-2.5 px-2.5 py-2"
        }`}
      >
        <Home className="h-4 w-4 shrink-0 text-slate-400" />
        {!collapsed && <span className="truncate">Back to homepage</span>}
      </Link>
      {collapsed ? (
        <div className="flex flex-col items-center gap-2 pt-1">
          <span
            title={user.email}
            className="flex size-7 items-center justify-center rounded-full bg-violet-500/25 text-xs font-semibold text-violet-200"
          >
            {initial}
          </span>
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            onClick={onSignOut}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-rose-300 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            onClick={onSignOut}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-rose-300 cursor-pointer shrink-0"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

type DashTab = "overview" | "tools" | "jobs" | "billing" | "api" | "referrals";
type CodeTab = "curl" | "js" | "python";
type McpTab = "claude" | "codex" | "cursor";

const TOOL_ACCENTS = [
  "border-violet-400/30 hover:border-violet-400/70 hover:shadow-[0_18px_45px_-20px_rgba(139,92,246,0.65)] text-violet-300 bg-violet-500/15",
  "border-cyan-400/30 hover:border-cyan-400/70 hover:shadow-[0_18px_45px_-20px_rgba(34,211,238,0.55)] text-cyan-300 bg-cyan-500/15",
  "border-emerald-400/30 hover:border-emerald-400/70 hover:shadow-[0_18px_45px_-20px_rgba(52,211,153,0.55)] text-emerald-300 bg-emerald-500/15",
  "border-fuchsia-400/30 hover:border-fuchsia-400/70 hover:shadow-[0_18px_45px_-20px_rgba(232,121,249,0.55)] text-fuchsia-300 bg-fuchsia-500/15",
  "border-amber-400/30 hover:border-amber-400/70 hover:shadow-[0_18px_45px_-20px_rgba(251,191,36,0.55)] text-amber-300 bg-amber-500/15",
  "border-sky-400/30 hover:border-sky-400/70 hover:shadow-[0_18px_45px_-20px_rgba(56,189,248,0.55)] text-sky-300 bg-sky-500/15",
  "border-rose-400/30 hover:border-rose-400/70 hover:shadow-[0_18px_45px_-20px_rgba(251,113,133,0.55)] text-rose-300 bg-rose-500/15",
];

function resolveTab(pathname: string, hash: string): DashTab {
  if (pathname.startsWith("/dashboard/billing") || hash === "#subscription") return "billing";
  if (pathname.startsWith("/dashboard/tools")) return "tools";
  if (pathname.startsWith("/dashboard/jobs")) return "jobs";
  if (pathname.startsWith("/dashboard/api") || hash === "#api-keys") return "api";
  if (pathname.startsWith("/dashboard/referrals")) return "referrals";
  return "overview";
}

function getTabPath(tab: DashTab): string {
  return tab === "overview" ? "/dashboard" : `/dashboard/${tab}`;
}

export function DashboardPage() {
  const { me, loading: authLoading, refresh, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const activeTab = resolveTab(location.pathname, location.hash);
  const checkoutNotice = searchParams.get("checkout");

  const [billing, setBilling] = useState<BillingOverviewResponse | null>(null);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [keysLimit, setKeysLimit] = useState(10);
  const [referral, setReferral] = useState<{
    code: string;
    shareUrl: string;
    rewardCredits: number;
    invitedCount: number;
    earnedCredits: number;
    hasClaimed: boolean;
    claimedCode: string | null;
  } | null>(null);

  const [dataLoading, setDataLoading] = useState(true);
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  // API key modals & code tabs
  const [showCreateKey, setShowCreateKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [createdKeyOnce, setCreatedKeyOnce] = useState<{ name: string; rawKey: string } | null>(null);
  const [codeTab, setCodeTab] = useState<CodeTab>("curl");
  const [mcpTab, setMcpTab] = useState<McpTab>("claude");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Referral claim
  const [claimCode, setClaimCode] = useState("");
  const [claimBusy, setClaimBusy] = useState(false);

  // Renewal quick action
  const [renewBusy, setRenewBusy] = useState(false);

  // Desktop collapsible sidebar state (matches Admin panel)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const notify = useCallback((msg: string, tone: "success" | "error" = "success") => {
    setToast({ msg, tone });
    window.setTimeout(() => {
      setToast((cur) => (cur?.msg === msg ? null : cur));
    }, 3200);
  }, []);

  const loadAll = useCallback(async () => {
    setDataLoading(true);
    try {
      const [billingRes, jobsRes, keysRes, refRes] = await Promise.allSettled([
        api.getBillingOverview(),
        api.listJobs(),
        api.listApiKeys(),
        api.getMyReferral(),
      ]);
      if (billingRes.status === "fulfilled") setBilling(billingRes.value);
      if (jobsRes.status === "fulfilled") setJobs(jobsRes.value.jobs);
      if (keysRes.status === "fulfilled") {
        setKeys(keysRes.value.keys);
        setKeysLimit(keysRes.value.limit);
      }
      if (refRes.status === "fulfilled") setReferral(refRes.value);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (me?.authenticated) {
      void loadAll();
    }
  }, [me?.authenticated, loadAll]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-transparent px-5 py-12">
        <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
          <div className="h-10 w-64 rounded-xl bg-white/10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-36 rounded-2xl border border-white/10 bg-white/5" />
            ))}
          </div>
          <div className="h-72 rounded-2xl border border-white/10 bg-white/5" />
        </div>
      </div>
    );
  }

  if (!me?.authenticated || !me.user) {
    return (
      <Navigate
        to={`/login?redirect_uri=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  const firstName = (me.user.name || me.user.email.split("@")[0] || "Creator").split(" ")[0];
  const credits = billing?.credits ?? me.credits ?? 0;
  const planName = billing?.plan.name ?? me.plan?.name ?? "Free";
  const planStatus = billing?.plan.status ?? (me.plan?.id === "free" ? "free" : "active");
  const creditsUsedThisMonth = billing?.creditsUsedThisMonth ?? 0;
  const jobsThisMonth = billing?.jobsThisMonth ?? jobs.length;

  const copyText = async (id: string, text: string, label = "Copied to clipboard") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      notify(label, "success");
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      notify("Could not copy to clipboard", "error");
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    setDeletingJobId(jobId);
    try {
      await api.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      notify("Job deleted", "success");
    } catch {
      notify("Could not delete job", "error");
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
      setCreatedKeyOnce({ name: res.key.name, rawKey: res.rawKey });
      setNewKeyName("");
      setShowCreateKey(false);
      notify("API key created — copy it now!", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create API key", "error");
    } finally {
      setCreatingKey(false);
    }
  };

  const handleDeleteKey = async (id: string) => {
    try {
      await api.deleteApiKey(id);
      setKeys((prev) => prev.filter((k) => k.id !== id));
      notify("API key revoked", "success");
    } catch {
      notify("Could not revoke API key", "error");
    }
  };

  const handleClaimReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimCode.trim()) return;
    setClaimBusy(true);
    try {
      const res = await api.claimReferral(claimCode.trim());
      setClaimCode("");
      notify(`+${res.creditsGranted} bonus credits added!`, "success");
      await Promise.all([refresh(), loadAll()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Invalid referral code", "error");
    } finally {
      setClaimBusy(false);
    }
  };

  const handleQuickRenew = async () => {
    if (!billing?.plan || billing.plan.id === "free") {
      navigate("/dashboard/billing");
      return;
    }
    setRenewBusy(true);
    try {
      const res = await api.startNowPaymentsCheckout(
        billing.plan.id,
        billing.plan.billingInterval,
        false
      );
      window.location.href = res.checkoutUrl;
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not start renewal checkout", "error");
      setRenewBusy(false);
    }
  };

  const NAV_ITEMS: { id: DashTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "tools", label: "Tools", icon: Wand2 },
    { id: "jobs", label: "Jobs", icon: ImageIcon },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "api", label: "API & MCP", icon: KeyRound },
    { id: "referrals", label: "Referrals", icon: Gift },
  ];

  const codeSnippets: Record<CodeTab, string> = {
    curl: `curl -s -X POST https://beverlyflow.xyz/api/v1/synthid-remover \\
  -H "Authorization: Bearer bf_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{"uploadId":"up_abc123","strength":"low"}'`,
    js: `const res = await fetch("https://beverlyflow.xyz/api/v1/synthid-remover", {
  method: "POST",
  headers: {
    Authorization: "Bearer bf_your_api_key",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ uploadId: "up_abc123", strength: "low" }),
}).then((r) => r.json());`,
    python: `import requests
res = requests.post(
    "https://beverlyflow.xyz/api/v1/synthid-remover",
    headers={"Authorization": "Bearer bf_your_api_key"},
    json={"uploadId": "up_abc123", "strength": "low"},
).json()`,
  };

  const mcpSnippets: Record<McpTab, string> = {
    claude: `claude mcp add --transport http beverlyflow https://beverlyflow.xyz/api/mcp \\
  --header "Authorization: Bearer bf_your_api_key"`,
    codex: `[mcp_servers.beverlyflow]
url = "https://beverlyflow.xyz/api/mcp"
bearer_token_env_var = "BEVERLYFLOW_API_KEY"`,
    cursor: `{
  "mcpServers": {
    "beverlyflow": {
      "url": "https://beverlyflow.xyz/api/mcp",
      "headers": { "Authorization": "Bearer bf_your_api_key" }
    }
  }
}`,
  };

  return (
    <div className="min-h-screen bg-transparent text-[#edf0f5] flex flex-col lg:flex-row">
      <SeoHead
        title={`Dashboard — ${BRAND.name}`}
        description="Manage your credits, tools, recent image cleanings, prepaid billing, and API keys."
        path="/dashboard"
      />

      {/* Desktop Collapsible Glass Sidebar (matches Admin panel) */}
      <div
        className="dark hidden lg:flex shrink-0 border-r border-white/10 bg-white/[0.04] backdrop-blur-xl"
        style={
          {
            "--background": "transparent",
            "--foreground": "#fafafa",
            "--muted-foreground": "#c4c4d0",
            "--border": "rgba(255,255,255,0.1)",
            "--primary": "#6c47ff",
            "--primary-foreground": "#ffffff",
          } as React.CSSProperties
        }
      >
        <Sidebar
          variant="collapsible"
          collapsed={sidebarCollapsed}
          onCollapsedChange={setSidebarCollapsed}
          className="h-screen sticky top-0 bg-transparent"
          aria-label="Dashboard navigation"
        >
          <SidebarHeader>
            <DashboardBrandMark />
            <SidebarToggle />
          </SidebarHeader>
          <SidebarNav>
            <SidebarSection label="Workspace">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <SidebarItem
                    key={item.id}
                    icon={
                      <Icon
                        className={`h-4 w-4 ${active ? "text-violet-300" : "text-slate-400"}`}
                      />
                    }
                    active={active}
                    onClick={() => navigate(getTabPath(item.id))}
                  >
                    {item.label}
                  </SidebarItem>
                );
              })}
            </SidebarSection>

            {me.isAdmin && (
              <SidebarSection label="Admin">
                <SidebarItem
                  icon={<Shield className="h-4 w-4 text-amber-300" />}
                  onClick={() => navigate("/admin")}
                >
                  Open Admin Panel
                </SidebarItem>
              </SidebarSection>
            )}
          </SidebarNav>
          <SidebarFooter>
            <DashboardUserFooter
              user={{ name: me.user.name || firstName, email: me.user.email }}
              onSignOut={() => void signOut().then(() => navigate("/"))}
            />
          </SidebarFooter>
        </Sidebar>
      </div>

      {/* Mobile Top Glass Strip (minimal, transparent glass, no solid black) */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-white/5 backdrop-blur-xl px-4 py-3">
        <Link to="/" aria-label="BeverlyFlow home">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/35 bg-violet-500/20 px-2.5 py-1 font-mono text-xs font-semibold text-violet-100 tabular-nums">
            <Zap className="h-3 w-3 text-violet-300" />
            {credits} cr
          </span>
          <button
            type="button"
            aria-label="Sign out"
            onClick={() => void signOut().then(() => navigate("/"))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-28 lg:pb-12 max-w-[1280px] mx-auto w-full space-y-6">
        {/* Show BeverlyFlow logo on the main page right before Workspace Overview once the desktop sidebar collapses */}
        {sidebarCollapsed && (
          <div className="hidden lg:flex items-center justify-between">
            <Link
              to="/"
              aria-label="BeverlyFlow home"
              className="inline-flex items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]"
            >
              <BrandLogo size="sm" />
            </Link>
          </div>
        )}

        {/* Checkout Notification Banner */}
        {checkoutNotice === "success" && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3.5 text-sm text-emerald-100 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>
                Payment received! Credits and your prepaid period activate automatically once NOWPayments confirms the transaction.
              </span>
            </div>
          </div>
        )}
        {checkoutNotice === "cancelled" && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-5 py-3.5 text-sm text-amber-100 backdrop-blur-xl">
            <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
            <span>Checkout was cancelled. No charges were made.</span>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Greeting */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                  Workspace Overview
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                  Welcome back, {firstName}
                </h1>
              </div>
              <Link
                to="/#tool"
                className="btn-gradient inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white"
              >
                <Sparkles className="h-4 w-4" />
                Clean an image
              </Link>
            </div>

            {/* In-App Renewal Reminder */}
            {billing?.plan.renewalReminderDue && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-5 py-3.5 backdrop-blur-xl">
                <div className="flex items-center gap-2.5 text-sm text-amber-100">
                  <Clock className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>
                    Your <strong>{planName}</strong> plan ends in{" "}
                    <strong>{billing.plan.daysRemaining}d</strong>. Renew to keep uninterrupted access.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={renewBusy}
                  onClick={() => void handleQuickRenew()}
                  className="btn-gradient inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  {renewBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Renew now
                </button>
              </div>
            )}

            {/* 4 Colorful Gradient-Accent Overview Cards */}
            {dataLoading && !billing ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-pulse">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-40 rounded-2xl border border-white/10 bg-white/5" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* 1. Credit Balance (Violet / Fuchsia) */}
                <div className="group relative overflow-hidden rounded-2xl border border-violet-400/30 bg-white/5 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-violet-400/65 hover:shadow-[0_20px_50px_-20px_rgba(139,92,246,0.7)] motion-reduce:transform-none flex flex-col justify-between">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 blur-2xl"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-violet-200">Credit Balance</span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 border border-violet-400/30 text-violet-200 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6">
                      <Zap className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="my-3">
                    <p className="text-4xl font-bold tracking-tight text-white tabular-nums">
                      {credits.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {credits <= 3 ? "Running low — top up anytime" : "Ready for web, API & MCP"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard/billing")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-200 hover:text-white cursor-pointer"
                  >
                    Top up credits
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>

                {/* 2. Current Plan (Cyan / Sky) */}
                <div className="group relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-white/5 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-cyan-400/65 hover:shadow-[0_20px_50px_-20px_rgba(34,211,238,0.6)] motion-reduce:transform-none flex flex-col justify-between">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-cyan-500/30 to-sky-500/20 blur-2xl"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-200">Current Plan</span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/30 to-sky-500/30 border border-cyan-400/30 text-cyan-200 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
                      <CreditCard className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="my-3">
                    <p className="text-2xl font-bold text-white">{planName}</p>
                    <p className="mt-1 text-xs text-slate-300">
                      {planStatus === "canceled_at_period_end"
                        ? "Cancels at period end"
                        : planStatus === "expired"
                          ? "Prepaid period expired"
                          : billing?.plan.currentPeriodEnd
                            ? `Active · ${billing.plan.daysRemaining}d left`
                            : "Free tier · 1 daily credit"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard/billing")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-200 hover:text-white cursor-pointer"
                  >
                    Manage billing
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>

                {/* 3. Usage This Month (Emerald) */}
                <div className="group relative overflow-hidden rounded-2xl border border-emerald-400/30 bg-white/5 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-emerald-400/65 hover:shadow-[0_20px_50px_-20px_rgba(52,211,153,0.55)] motion-reduce:transform-none flex flex-col justify-between">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-500/20 blur-2xl"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-200">Usage This Month</span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-500/30 border border-emerald-400/30 text-emerald-200 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6">
                      <BarChart3 className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="my-3">
                    <p className="text-3xl font-bold text-white tabular-nums">
                      {jobsThisMonth.toLocaleString()}{" "}
                      <span className="text-sm font-medium text-slate-300">jobs</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-300 tabular-nums">
                      {creditsUsedThisMonth.toLocaleString()} credits used this month
                    </p>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300"
                      style={{
                        width: `${Math.min(100, Math.max(8, creditsUsedThisMonth > 0 ? (creditsUsedThisMonth / Math.max(1, creditsUsedThisMonth + credits)) * 100 : 8))}%`,
                      }}
                    />
                  </div>
                </div>

                {/* 4. Quick Actions (Amber / Orange) */}
                <div className="group relative overflow-hidden rounded-2xl border border-amber-400/30 bg-white/5 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-amber-400/65 hover:shadow-[0_20px_50px_-20px_rgba(251,191,36,0.55)] motion-reduce:transform-none flex flex-col justify-between">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-amber-500/30 to-orange-500/20 blur-2xl"
                  />
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-amber-200">Quick Actions</span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/30 to-orange-500/30 border border-amber-400/30 text-amber-200 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
                      <Sparkles className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/tools/batch"
                      className="rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-2 text-center text-[11.5px] font-semibold text-white hover:bg-white/15 transition-colors"
                    >
                      Batch 20×
                    </Link>
                    <Link
                      to="/tools/metadata-inspector"
                      className="rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-2 text-center text-[11.5px] font-semibold text-white hover:bg-white/15 transition-colors"
                    >
                      Free Scan
                    </Link>
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard/api")}
                      className="rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-2 text-center text-[11.5px] font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      API Keys
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        referral
                          ? void copyText("ref-quick", referral.shareUrl, "Referral link copied!")
                          : navigate("/dashboard/referrals")
                      }
                      className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-2.5 py-2 text-center text-[11.5px] font-semibold text-amber-100 hover:bg-amber-500/25 transition-colors cursor-pointer"
                    >
                      +{REFERRAL_REWARD_CREDITS} Refer
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tool Launcher Grid */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Tool Launcher</h2>
                  <p className="text-xs text-slate-300">
                    Launch any watermark cleaner, binary C2PA scanner, or batch pipeline.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/tools")}
                  className="text-xs font-semibold text-violet-200 hover:text-white cursor-pointer"
                >
                  View all →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {TOOLS_REGISTRY.map((tool, idx) => {
                  const accent = TOOL_ACCENTS[idx % TOOL_ACCENTS.length];
                  return (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      className={`group rounded-2xl border bg-white/5 p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] motion-reduce:transform-none flex flex-col justify-between gap-3 ${accent.split(" text-")[0]}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${accent.split(" ").slice(-2).join(" ")}`}
                        >
                          {tool.slug.includes("metadata") ? (
                            <FileSearch className="h-5 w-5" />
                          ) : tool.slug.includes("batch") ? (
                            <Layers className="h-5 w-5" />
                          ) : (
                            <Wand2 className="h-5 w-5" />
                          )}
                        </span>
                        <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-200">
                          {tool.creditLabel}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white group-hover:text-violet-200 transition-colors">
                          {tool.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-300 line-clamp-2 leading-relaxed">
                          {tool.shortDesc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Recent Jobs */}
            <section className="rounded-2xl border border-white/12 bg-white/5 backdrop-blur-xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div>
                  <h2 className="text-base font-bold text-white">Recent Jobs</h2>
                  <p className="text-xs text-slate-400">
                    Outputs are privately signed and auto-purged after 24 hours.
                  </p>
                </div>
                {jobs.length > 5 && (
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard/jobs")}
                    className="text-xs font-semibold text-violet-200 hover:text-white cursor-pointer"
                  >
                    See all ({jobs.length}) →
                  </button>
                )}
              </div>

              {jobs.length === 0 ? (
                <div className="px-6 py-12 text-center space-y-3">
                  <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 border border-violet-400/30 text-violet-300">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-white">No cleaned files yet</p>
                  <p className="text-xs text-slate-300 max-w-sm mx-auto">
                    Drop your first AI image to inspect C2PA metadata for free and remove visible or invisible watermarks.
                  </p>
                  <Link
                    to="/#tool"
                    className="btn-gradient inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold text-white"
                  >
                    Clean your first image
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {jobs.slice(0, 6).map((job) => (
                    <div
                      key={job.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {job.signedOutputUrl && !job.filesExpired ? (
                          <img
                            src={job.signedOutputUrl}
                            alt=""
                            loading="lazy"
                            className="h-12 w-12 rounded-xl object-cover border border-white/15 shrink-0"
                          />
                        ) : (
                          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-400 shrink-0">
                            <ImageIcon className="h-5 w-5" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {job.params?.originalFileName || job.type.replace("_", " ")}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                            <span>{new Date(job.createdAt).toLocaleString()}</span>
                            <span>·</span>
                            <span className="font-mono">{job.cost} cr</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            job.status === "completed"
                              ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                              : job.status === "failed"
                                ? "border border-rose-400/35 bg-rose-500/15 text-rose-200"
                                : "border border-amber-400/35 bg-amber-500/15 text-amber-200"
                          }`}
                        >
                          {job.status}
                        </span>
                        {(job.signedPngUrl || job.signedOutputUrl) && !job.filesExpired && (
                          <a
                            href={job.signedPngUrl || job.signedOutputUrl || "#"}
                            download
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-white hover:bg-white/15"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Download</span>
                          </a>
                        )}
                        <button
                          type="button"
                          aria-label="Delete job"
                          disabled={deletingJobId === job.id}
                          onClick={() => void handleDeleteJob(job.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:border-rose-400/40 hover:text-rose-300 cursor-pointer disabled:opacity-50"
                        >
                          {deletingJobId === job.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TOOLS TAB */}
        {activeTab === "tools" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">All Cleaning Tools</h1>
              <p className="mt-1 text-sm text-slate-300">
                Choose a specialized workflow — browser-local metadata tools are always free.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TOOLS_REGISTRY.map((tool, idx) => {
                const accent = TOOL_ACCENTS[idx % TOOL_ACCENTS.length];
                return (
                  <Link
                    key={tool.slug}
                    to={`/tools/${tool.slug}`}
                    className={`group rounded-2xl border bg-white/5 p-6 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] motion-reduce:transform-none flex flex-col justify-between gap-4 ${accent.split(" text-")[0]}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${accent.split(" ").slice(-2).join(" ")}`}
                      >
                        <Wand2 className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                        {tool.creditLabel}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">{tool.name}</h2>
                      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                        {tool.shortDesc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-200">
                      Open tool <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* JOBS TAB */}
        {activeTab === "jobs" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">Job History</h1>
                <p className="mt-1 text-sm text-slate-300">
                  All image &amp; text cleanings from the past 24 hours.
                </p>
              </div>
              <Link
                to="/#tool"
                className="btn-gradient inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold text-white"
              >
                New cleaning
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/5 backdrop-blur-xl overflow-hidden">
              {jobs.length === 0 ? (
                <div className="px-6 py-14 text-center space-y-3">
                  <ImageIcon className="mx-auto h-9 w-9 text-slate-400" />
                  <p className="text-sm font-semibold text-white">No jobs recorded yet</p>
                  <p className="text-xs text-slate-400">
                    Clean an image on the homepage or in Tools to see it here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-white/[0.03]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {job.signedOutputUrl && !job.filesExpired ? (
                          <img
                            src={job.signedOutputUrl}
                            alt=""
                            loading="lazy"
                            className="h-14 w-14 rounded-xl object-cover border border-white/15 shrink-0"
                          />
                        ) : (
                          <span className="inline-flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-400 shrink-0">
                            <ImageIcon className="h-5 w-5" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {job.params?.originalFileName || job.type}
                          </p>
                          <p className="text-xs text-slate-400">
                            {new Date(job.createdAt).toLocaleString()} · {job.cost} credits
                            {job.filesExpired ? " · Expired" : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            job.status === "completed"
                              ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                              : "border border-rose-400/35 bg-rose-500/15 text-rose-200"
                          }`}
                        >
                          {job.status}
                        </span>
                        {(job.signedPngUrl || job.signedOutputUrl) && !job.filesExpired && (
                          <a
                            href={job.signedPngUrl || job.signedOutputUrl || "#"}
                            download
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white hover:bg-white/15"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </a>
                        )}
                        <button
                          type="button"
                          aria-label="Delete job"
                          disabled={deletingJobId === job.id}
                          onClick={() => void handleDeleteJob(job.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* BILLING TAB */}
        {activeTab === "billing" && (
          <BillingView
            billing={billing}
            loading={dataLoading}
            onRefresh={async () => {
              await Promise.all([refresh(), loadAll()]);
            }}
            notify={notify}
          />
        )}

        {/* API & MCP TAB */}
        {activeTab === "api" && (
          <div id="api-keys" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">API Keys &amp; MCP</h1>
                <p className="mt-1 text-sm text-slate-300">
                  Automate image cleaning via REST (`/api/v1`) or Claude Code / Codex / Cursor MCP.
                </p>
              </div>
              <button
                type="button"
                disabled={keys.length >= keysLimit}
                onClick={() => setShowCreateKey(true)}
                className="btn-gradient inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Create API key ({keys.length}/{keysLimit})
              </button>
            </div>

            {createdKeyOnce && (
              <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-5 backdrop-blur-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-white">
                    Save your new key “{createdKeyOnce.name}” — shown once only
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreatedKeyOnce(null)}
                    className="text-emerald-200 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-mono text-xs text-white">
                  <span className="truncate flex-1">{createdKeyOnce.rawKey}</span>
                  <button
                    type="button"
                    onClick={() => void copyText("new-key", createdKeyOnce.rawKey, "API key copied!")}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/25 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
              </div>
            )}

            {/* Key List */}
            <div className="rounded-2xl border border-white/12 bg-white/5 backdrop-blur-xl overflow-hidden">
              {keys.length === 0 ? (
                <div className="px-6 py-10 text-center space-y-2">
                  <KeyRound className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="text-sm font-semibold text-white">No API keys yet</p>
                  <p className="text-xs text-slate-400">
                    Create a scoped `bf_` key to call `/api/v1` or connect `/api/mcp`.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {keys.map((k) => (
                    <div key={k.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-white">{k.name}</p>
                        <p className="font-mono text-xs text-slate-400">
                          {k.prefix}•••••••• · {k.requestCount ?? 0} requests
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteKey(k.id)}
                        className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                      >
                        Revoke
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Code + MCP Snippets */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">REST API Quickstart</h2>
                  <div className="inline-flex gap-1 rounded-lg bg-white/5 p-0.5 text-[11px]">
                    {(["curl", "js", "python"] as CodeTab[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setCodeTab(t)}
                        className={`rounded-md px-2 py-1 font-semibold uppercase cursor-pointer ${
                          codeTab === t ? "bg-[#6c47ff] text-white" : "text-slate-300"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-[11.5px] text-slate-200 leading-relaxed">
                  {codeSnippets[codeTab]}
                </pre>
                <button
                  type="button"
                  onClick={() => void copyText("code", codeSnippets[codeTab], "Snippet copied!")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200 hover:text-white cursor-pointer"
                >
                  {copiedId === "code" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy snippet
                </button>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">MCP Agent Setup</h2>
                  <div className="inline-flex gap-1 rounded-lg bg-white/5 p-0.5 text-[11px]">
                    {(["claude", "codex", "cursor"] as McpTab[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setMcpTab(t)}
                        className={`rounded-md px-2 py-1 font-semibold capitalize cursor-pointer ${
                          mcpTab === t ? "bg-[#6c47ff] text-white" : "text-slate-300"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-3.5 font-mono text-[11.5px] text-slate-200 leading-relaxed">
                  {mcpSnippets[mcpTab]}
                </pre>
                <button
                  type="button"
                  onClick={() => void copyText("mcp", mcpSnippets[mcpTab], "MCP config copied!")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200 hover:text-white cursor-pointer"
                >
                  {copiedId === "mcp" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy MCP snippet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REFERRALS TAB */}
        {activeTab === "referrals" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Give {REFERRAL_REWARD_CREDITS}, Get {REFERRAL_REWARD_CREDITS} Credits
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Share your link — when a friend signs up, you both receive +{REFERRAL_REWARD_CREDITS} free credits.
              </p>
            </div>

            {referral && (
              <div className="rounded-2xl border border-fuchsia-400/30 bg-white/5 p-6 backdrop-blur-xl space-y-4">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5">
                  <span className="font-mono text-xs text-white truncate flex-1">
                    {referral.shareUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText("ref", referral.shareUrl, "Referral link copied!")}
                    className="btn-gradient inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy link
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-xs text-slate-400">Friends Invited</p>
                    <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                      {referral.invitedCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-xs text-slate-400">Bonus Credits Earned</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-300 tabular-nums">
                      +{referral.earnedCredits}
                    </p>
                  </div>
                </div>

                {!referral.hasClaimed && (
                  <form onSubmit={handleClaimReferral} className="flex gap-2 pt-2">
                    <input
                      value={claimCode}
                      onChange={(e) => setClaimCode(e.target.value)}
                      placeholder="Have a friend's referral code?"
                      className="h-10 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={claimBusy || !claimCode.trim()}
                      className="h-10 rounded-xl border border-white/15 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer disabled:opacity-50"
                    >
                      {claimBusy ? "Claiming…" : "Claim"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Glass Tab Bar (< 1024px) */}
      <nav
        aria-label="Mobile dashboard navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 flex items-center justify-around rounded-2xl border border-white/15 bg-[#120e24]/85 backdrop-blur-2xl px-2 py-2 shadow-[0_18px_45px_rgba(0,0,0,0.75)]"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(getTabPath(item.id))}
              className={`flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                active ? "bg-violet-500/25 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-violet-300" : ""}`} />
              <span>{item.label === "API & MCP" ? "API" : item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Create API Key Modal */}
      {showCreateKey && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <form
            onSubmit={handleCreateKey}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#120e24]/95 p-6 backdrop-blur-2xl shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create API Key</h3>
              <button
                type="button"
                onClick={() => setShowCreateKey(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="e.g. Production CI, Claude Code"
              autoFocus
              className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateKey(false)}
                className="h-10 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingKey || !newKeyName.trim()}
                className="btn-gradient h-10 rounded-xl px-5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {creatingKey ? "Creating…" : "Create key"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 lg:bottom-6 right-5 z-50 rounded-xl border px-4 py-2.5 text-xs font-semibold backdrop-blur-xl shadow-2xl ${
            toast.tone === "error"
              ? "border-rose-400/40 bg-rose-950/85 text-rose-100"
              : "border-emerald-400/40 bg-emerald-950/85 text-emerald-100"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
