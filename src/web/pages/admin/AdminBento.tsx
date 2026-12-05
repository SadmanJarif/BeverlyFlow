import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  CreditCard,
  DollarSign,
  Layers,
  RefreshCw,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";

type Period = "24h" | "7d" | "30d" | "all";

export interface AdminStatsPayload {
  period: string;
  kpis: {
    mrrUsd: number;
    totalRevenueUsd: number;
    periodRevenueUsd: number;
    todaySalesUsd: number;
    last24hRevenueUsd: number;
    last24hOrders: number;
    totalUsers: number;
    signupsToday: number;
    signups7d: number;
    signups30d: number;
    activeSubscribers: number;
    creditsUsed: number;
    totalGenerations: number;
    conversionRate: number;
    churnRate: number;
    unreadMessages: number;
  };
  generationsByTool: Record<string, number>;
  planMix: { id: string; name: string; count: number }[];
  series: { label: string; revenue: number; signups: number; generations: number }[];
  recentPayments: {
    id: string;
    email: string;
    plan: string;
    amountUsd: number;
    status: string;
    createdAt: string;
  }[];
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n >= 100 ? 0 : 2,
  }).format(n);

function RevenueStreamChart({
  series,
}: {
  series: { label: string; revenue: number; signups: number }[];
}) {
  if (!series.length) {
    return (
      <div className="flex h-44 items-center justify-center text-xs text-zinc-500">
        No revenue events in this period yet.
      </div>
    );
  }
  const maxVal = Math.max(1, ...series.map((s) => s.revenue));
  const w = 420;
  const h = 150;
  const padX = 12;
  const padY = 16;
  const pts = series.map((s, i) => {
    const x = padX + (i / Math.max(1, series.length - 1)) * (w - padX * 2);
    const y = h - padY - (s.revenue / maxVal) * (h - padY * 2);
    return { x, y, ...s };
  });
  const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${padX},${h - padY} ${poly} ${(w - padX).toFixed(1)},${h - padY}`;

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="bfAdminRevGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6c47ff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#6c47ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#bfAdminRevGrad)" />
        <polyline
          points={poly}
          fill="none"
          stroke="#9e7aff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map((p, idx) => (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={p.revenue > 0 ? 3.2 : 2}
            fill={p.revenue > 0 ? "#c4b5fd" : "#3f3f46"}
          >
            <title>{`${p.label}: ${usd(p.revenue)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
        <span>{series[0]?.label}</span>
        <span>{series[Math.floor(series.length / 2)]?.label}</span>
        <span>{series[series.length - 1]?.label}</span>
      </div>
    </div>
  );
}

function SignupsBarChart({ series }: { series: { label: string; signups: number }[] }) {
  const maxVal = Math.max(1, ...series.map((s) => s.signups));
  return (
    <div className="space-y-2">
      <div className="flex h-36 items-end gap-1.5 pt-2">
        {series.map((s, idx) => {
          const pct = Math.max(6, Math.round((s.signups / maxVal) * 100));
          return (
            <div key={idx} className="group relative flex-1 flex flex-col items-center h-full justify-end">
              <div
                title={`${s.label}: ${s.signups} signups`}
                style={{ height: `${pct}%` }}
                className="w-full rounded-t-md bg-gradient-to-t from-[#6c47ff]/60 to-[#9e7aff] transition-opacity group-hover:opacity-100 opacity-85"
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
        <span>{series[0]?.label}</span>
        <span>{series[series.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function AdminBento({
  onBadgeSync,
}: {
  onBadgeSync?: (unreadMessages: number) => void;
}) {
  const [period, setPeriod] = useState<Period>("30d");
  const [data, setData] = useState<AdminStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (p: Period) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/admin/stats?period=${p}`, { credentials: "include" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as AdminStatsPayload;
        setData(json);
        onBadgeSync?.(json.kpis.unreadMessages);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load overview stats.");
      } finally {
        setLoading(false);
      }
    },
    [onBadgeSync]
  );

  useEffect(() => {
    void load(period);
  }, [period, load]);

  const totalPlanSubs = data ? data.planMix.reduce((s, p) => s + p.count, 0) : 0;
  const toolEntries = data ? Object.entries(data.generationsByTool).sort((a, b) => b[1] - a[1]) : [];
  const maxToolCount = Math.max(1, ...toolEntries.map(([, c]) => c));

  return (
    <div className="space-y-5">
      {/* Top header + period toggles (USD only, no EUR, no credit badge) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Overview</h1>
          <p className="text-xs text-zinc-400">
            Live BeverlyFlow revenue, signups, subscriptions, and generation telemetry (USD)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#121216] p-1 text-xs">
            {(["24h", "7d", "30d", "all"] as Period[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-lg px-2.5 py-1 font-medium uppercase transition-colors cursor-pointer ${
                  period === p
                    ? "bg-[#6c47ff] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void load(period)}
            aria-label="Refresh stats"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#121216] text-zinc-400 hover:text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && !data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`h-36 animate-pulse rounded-2xl border border-white/[0.07] bg-[#111115] ${
                i < 4 ? "xl:col-span-3" : "xl:col-span-6 h-60"
              }`}
            />
          ))}
        </div>
      ) : data ? (
        /* Responsive Bento Grid: 1 col mobile (375px), 2 cols tablet (768px), 12 cols desktop (1440px) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          {/* KPI 1: MRR */}
          <div className="xl:col-span-3 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Monthly Recurring Revenue</span>
              <DollarSign className="h-4 w-4 text-[#9e7aff]" />
            </div>
            <p className="mt-2.5 text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              {usd(data.kpis.mrrUsd)}
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Total revenue: <span className="text-zinc-300">{usd(data.kpis.totalRevenueUsd)}</span>
            </p>
          </div>

          {/* KPI 2: Today / 24h Sales */}
          <div className="xl:col-span-3 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Last 24h Revenue</span>
              <CreditCard className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2.5 text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              {usd(data.kpis.last24hRevenueUsd)}
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Today: <span className="text-zinc-300">{usd(data.kpis.todaySalesUsd)}</span> ·{" "}
              <span className="text-emerald-400">{data.kpis.last24hOrders} orders</span>
            </p>
          </div>

          {/* KPI 3: Signups */}
          <div className="xl:col-span-3 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Total Users</span>
              <UserPlus className="h-4 w-4 text-sky-400" />
            </div>
            <p className="mt-2.5 text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              {data.kpis.totalUsers.toLocaleString()}
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Today <span className="text-zinc-200">{data.kpis.signupsToday}</span> · 7d{" "}
              <span className="text-zinc-200">{data.kpis.signups7d}</span> · 30d{" "}
              <span className="text-zinc-200">{data.kpis.signups30d}</span>
            </p>
          </div>

          {/* KPI 4: Subscribers & Conversion */}
          <div className="xl:col-span-3 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Active Subscribers</span>
              <TrendingUp className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2.5 text-2xl sm:text-3xl font-semibold tabular-nums text-white">
              {data.kpis.activeSubscribers}
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Conv <span className="text-emerald-400">{data.kpis.conversionRate}%</span> · Churn{" "}
              <span className="text-zinc-300">{data.kpis.churnRate}%</span>
            </p>
          </div>

          {/* Chart 1: Revenue Stream (8 cols on desktop) */}
          <div className="md:col-span-2 xl:col-span-8 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Revenue Stream ({period.toUpperCase()})</h2>
                <p className="text-xs text-zinc-500">
                  Period total: <span className="text-zinc-200 font-medium">{usd(data.kpis.periodRevenueUsd)}</span>
                </p>
              </div>
              <span className="rounded-full border border-[#6c47ff]/40 bg-[#6c47ff]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#c4b5fd]">
                NOWPayments USD
              </span>
            </div>
            <RevenueStreamChart series={data.series} />
          </div>

          {/* Plan Mix Gauge (4 cols on desktop) */}
          <div className="xl:col-span-4 rounded-2xl border border-white/[0.08] bg-[#111115] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Plan Mix</h2>
                <Users className="h-4 w-4 text-zinc-500" />
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {totalPlanSubs} active paid subscriptions
              </p>

              <div className="mt-4 space-y-3">
                {data.planMix.map((plan) => {
                  const pct = totalPlanSubs > 0 ? Math.round((plan.count / totalPlanSubs) * 100) : 0;
                  return (
                    <div key={plan.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300 font-medium">{plan.name}</span>
                        <span className="font-mono text-zinc-400">
                          {plan.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(pct, plan.count > 0 ? 6 : 0)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#6c47ff] to-[#9e7aff]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs">
              <span className="text-zinc-400">Total credits consumed</span>
              <span className="font-mono font-semibold text-[#c4b5fd]">
                {data.kpis.creditsUsed.toLocaleString()} cr
              </span>
            </div>
          </div>

          {/* Signups Chart (4 cols) */}
          <div className="xl:col-span-4 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-sm font-semibold text-white">New Signups</h2>
                <p className="text-xs text-zinc-500">{period.toUpperCase()} trend</p>
              </div>
              <Activity className="h-4 w-4 text-[#9e7aff]" />
            </div>
            <SignupsBarChart series={data.series} />
          </div>

          {/* Generations by Tool (4 cols) */}
          <div className="xl:col-span-4 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Generations by Tool</h2>
                <p className="text-xs text-zinc-500">
                  {data.kpis.totalGenerations.toLocaleString()} all-time jobs
                </p>
              </div>
              <Layers className="h-4 w-4 text-zinc-500" />
            </div>

            {toolEntries.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">
                No jobs recorded in this period.
              </p>
            ) : (
              <div className="space-y-2.5">
                {toolEntries.slice(0, 6).map(([tool, count]) => (
                  <div key={tool} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-zinc-300 truncate">{tool}</span>
                      <span className="font-mono text-zinc-400">{count}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        style={{ width: `${Math.max(8, Math.round((count / maxToolCount) * 100))}%` }}
                        className="h-full rounded-full bg-[#6c47ff]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Payments (4 cols) */}
          <div className="md:col-span-2 xl:col-span-4 rounded-2xl border border-white/[0.08] bg-[#111115] p-5">
            <h2 className="text-sm font-semibold text-white">Recent Payments</h2>
            <p className="text-xs text-zinc-500 mb-3">Latest NOWPayments invoices</p>

            {data.recentPayments.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">No payments yet.</p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {data.recentPayments.slice(0, 6).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-200">{p.email}</p>
                      <p className="text-[11px] text-zinc-500">
                        {p.plan} · {new Date(p.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-semibold text-white">{usd(p.amountUsd)}</p>
                      <span
                        className={`inline-block text-[10px] font-medium ${
                          p.status === "completed" || p.status === "finished"
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
