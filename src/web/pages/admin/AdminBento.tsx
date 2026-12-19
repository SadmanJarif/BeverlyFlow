import { useCallback, useEffect, useRef, useState } from "react";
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
import { PeakChart } from "../../components/ui/peak-chart";

type Period = "24h" | "7d" | "30d" | "all";
type KpiPeriod = "Weekly" | "Monthly" | "Yearly";

interface KpiCardPayload {
  key: string;
  title: string;
  data: number[];
  labels: string[];
  value: number;
  valueSuffix: string;
  decimals: number;
  caption: string;
  updatedText: string;
  trend: "up" | "down" | "none";
}

interface AdminKpisResponse {
  period: KpiPeriod;
  cards: KpiCardPayload[];
}

const KPI_PERIODS: KpiPeriod[] = ["Weekly", "Monthly", "Yearly"];

function PeakChartCell({
  card,
  period,
  onPeriodChange,
}: {
  card: KpiCardPayload;
  period: KpiPeriod;
  onPeriodChange: (next: string) => void;
}) {
  const cellRef = useRef<HTMLDivElement | null>(null);
  const [cellWidth, setCellWidth] = useState(420);

  useEffect(() => {
    const el = cellRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setCellWidth(Math.max(280, Math.min(540, w)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isAllZero = card.data.length === 0 || card.data.every((v) => v === 0);

  return (
    <div ref={cellRef} className="w-full flex justify-center">
      {isAllZero ? (
        <div
          className="bf-card flex flex-col justify-between p-6 w-full"
          style={{ maxWidth: cellWidth, aspectRatio: "540 / 696" }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              {card.updatedText}
            </span>
            <select
              aria-label={`${card.title} period`}
              value={period}
              onChange={(e) => onPeriodChange(e.target.value)}
              className="rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#6633ee]"
            >
              {KPI_PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="my-auto text-center space-y-2 py-8">
            <p className="text-sm font-medium text-zinc-300">{card.title}</p>
            <p className="text-4xl font-semibold text-white">
              {card.decimals > 0 ? (0).toFixed(card.decimals) : "0"}
              {card.valueSuffix}
            </p>
            <p className="text-xs text-zinc-400">
              No {card.title.toLowerCase()} recorded in this {period.toLowerCase()} window yet.
            </p>
          </div>
          <div className="text-xs text-zinc-500 text-center">{card.caption}</div>
        </div>
      ) : (
        <PeakChart
          data={card.data}
          labels={card.labels}
          value={card.value}
          valueSuffix={card.valueSuffix}
          decimals={card.decimals}
          title={card.title}
          caption={card.caption}
          updatedText={card.updatedText}
          trend={card.trend}
          periods={KPI_PERIODS}
          period={period}
          onPeriodChange={onPeriodChange}
          accent="#6633ee"
          loop={0}
          width={cellWidth}
        />
      )}
    </div>
  );
}

export interface AdminStatsPayload {
  period: string;
  kpis: {
    mrrUsd: number;
    totalRevenueUsd: number;
    periodRevenueUsd: number;
    todaySalesUsd: number;
    revenue7dUsd?: number;
    revenue30dUsd?: number;
    failedPaymentsCount?: number;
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

  const [kpiPeriod, setKpiPeriod] = useState<KpiPeriod>("Monthly");
  const [kpis, setKpis] = useState<KpiCardPayload[] | null>(null);
  const [kpisLoading, setKpisLoading] = useState(true);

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

  const kpiRequestRef = useRef(0);
  const loadKpis = useCallback(async (p: KpiPeriod) => {
    const requestId = ++kpiRequestRef.current;
    setKpisLoading(true);
    try {
      const res = await fetch(`/api/admin/kpis?period=${encodeURIComponent(p)}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as AdminKpisResponse;
      // Ignore stale responses: a slower earlier-period fetch must not
      // overwrite the cards for the period currently selected.
      if (requestId !== kpiRequestRef.current || json.period !== p) return;
      setKpis(json.cards);
    } catch {
      // Keep last good cards instead of blanking/zeroing the KPI row.
    } finally {
      if (requestId === kpiRequestRef.current) setKpisLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(period);
  }, [period, load]);

  useEffect(() => {
    void loadKpis(kpiPeriod);
  }, [kpiPeriod, loadKpis]);

  const handleKpiPeriodChange = useCallback((next: string) => {
    if (next === "Weekly" || next === "Monthly" || next === "Yearly") {
      setKpiPeriod(next);
    }
  }, []);

  const totalPlanSubs = data ? data.planMix.reduce((s, p) => s + p.count, 0) : 0;
  const toolEntries = data ? Object.entries(data.generationsByTool).sort((a, b) => b[1] - a[1]) : [];
  const maxToolCount = Math.max(1, ...toolEntries.map(([, c]) => c));

  return (
    <div className="space-y-6">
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
            onClick={() => {
              void load(period);
              void loadKpis(kpiPeriod);
            }}
            aria-label="Refresh stats"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#121216] text-zinc-400 hover:text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading || kpisLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* PeakChart 2x2 KPI Hero */}
      <section aria-label="Key performance metrics" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
            KPI Trends ({kpiPeriod})
          </p>
          <div className="inline-flex rounded-xl border border-white/10 bg-[#121216] p-1 text-xs">
            {KPI_PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setKpiPeriod(p)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  kpiPeriod === p
                    ? "bg-[#6633ee] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {kpisLoading && !kpis ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-full max-w-[420px] mx-auto rounded-[28px] border border-white/10 bg-white/[0.04] backdrop-blur-xl animate-pulse"
                style={{ aspectRatio: "540 / 696" }}
              />
            ))}
          </div>
        ) : kpis ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {kpis.map((card) => (
              <PeakChartCell
                key={card.key}
                card={card}
                period={kpiPeriod}
                onPeriodChange={handleKpiPeriodChange}
              />
            ))}
          </div>
        ) : null}
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && !data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-36 xl:col-span-3 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl"
            />
          ))}
        </div>
      ) : data ? (
        /* Responsive Bento Grid: 1 col mobile (375px), 2 cols tablet (768px), 12 cols desktop (1440px) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          {[
            {
              label: "Revenue Today",
              value: usd(data.kpis.todaySalesUsd),
              sub: `24h: ${usd(data.kpis.last24hRevenueUsd)} · ${data.kpis.last24hOrders} orders`,
              icon: CreditCard,
              accent: "border-emerald-400/30 hover:border-emerald-400/65 text-emerald-300",
              stroke: "#34d399",
              points: data.series.map((s) => s.revenue),
            },
            {
              label: "Revenue (7d / 30d)",
              value: usd(data.kpis.revenue7dUsd ?? data.kpis.periodRevenueUsd),
              sub: `30d: ${usd(data.kpis.revenue30dUsd ?? data.kpis.totalRevenueUsd)}`,
              icon: DollarSign,
              accent: "border-cyan-400/30 hover:border-cyan-400/65 text-cyan-300",
              stroke: "#22d3ee",
              points: data.series.map((s) => s.revenue),
            },
            {
              label: "Monthly Recurring (MRR)",
              value: usd(data.kpis.mrrUsd),
              sub: `Lifetime: ${usd(data.kpis.totalRevenueUsd)}`,
              icon: TrendingUp,
              accent: "border-violet-400/30 hover:border-violet-400/65 text-violet-300",
              stroke: "#a78bfa",
              points: data.series.map((s) => s.revenue),
            },
            {
              label: "Active Subscribers",
              value: data.kpis.activeSubscribers.toLocaleString(),
              sub: `Conv ${data.kpis.conversionRate}% · Churn ${data.kpis.churnRate}%`,
              icon: Users,
              accent: "border-fuchsia-400/30 hover:border-fuchsia-400/65 text-fuchsia-300",
              stroke: "#e879f9",
              points: data.series.map((s) => s.signups),
            },
            {
              label: "New Signups",
              value: data.kpis.totalUsers.toLocaleString(),
              sub: `Today ${data.kpis.signupsToday} · 7d ${data.kpis.signups7d} · 30d ${data.kpis.signups30d}`,
              icon: UserPlus,
              accent: "border-sky-400/30 hover:border-sky-400/65 text-sky-300",
              stroke: "#38bdf8",
              points: data.series.map((s) => s.signups),
            },
            {
              label: "Jobs Run",
              value: data.kpis.totalGenerations.toLocaleString(),
              sub: `${data.kpis.creditsUsed.toLocaleString()} credits consumed`,
              icon: Layers,
              accent: "border-amber-400/30 hover:border-amber-400/65 text-amber-300",
              stroke: "#fbbf24",
              points: data.series.map((s) => s.generations),
            },
            {
              label: "Failed / Expired Payments",
              value: String(data.kpis.failedPaymentsCount ?? 0),
              sub: "Monitor in Payments & Billing",
              icon: Activity,
              accent: "border-rose-400/30 hover:border-rose-400/65 text-rose-300",
              stroke: "#fb7185",
              points: data.series.map((s) => Math.max(0, s.revenue > 0 ? 1 : 0)),
            },
            {
              label: "Unread Messages",
              value: String(data.kpis.unreadMessages),
              sub: "Support & refund inquiries",
              icon: RefreshCw,
              accent: "border-indigo-400/30 hover:border-indigo-400/65 text-indigo-300",
              stroke: "#818cf8",
              points: data.series.map((s) => s.signups),
            },
          ].map((k) => {
            const Icon = k.icon;
            const vals = k.points.length >= 2 ? k.points : [0, 0, 0];
            const max = Math.max(1, ...vals);
            const pathD = vals
              .map((v, idx) => {
                const x = (idx / Math.max(1, vals.length - 1)) * 88;
                const y = 26 - (v / max) * 22;
                return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(" ");

            return (
              <div
                key={k.label}
                className={`group xl:col-span-3 rounded-2xl border bg-white/[0.04] backdrop-blur-xl p-5 transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] motion-reduce:transform-none ${k.accent.split(" text-")[0]}`}
              >
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{k.label}</span>
                  <Icon className={`h-4 w-4 transition-transform duration-200 group-hover:scale-110 ${k.accent.split(" ").slice(-1)[0]}`} />
                </div>
                <div className="mt-2.5 flex items-end justify-between gap-2">
                  <p className="text-2xl sm:text-3xl font-semibold tabular-nums text-white">
                    {k.value}
                  </p>
                  <svg viewBox="0 0 88 28" className="h-7 w-20 shrink-0 overflow-visible" aria-hidden="true">
                    <path
                      d={pathD}
                      fill="none"
                      stroke={k.stroke}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">{k.sub}</p>
              </div>
            );
          })}

          {/* Chart 1: Revenue Stream (8 cols on desktop) */}
          <div className="md:col-span-2 xl:col-span-8 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Revenue Stream ({period.toUpperCase()})</h2>
                <p className="text-xs text-slate-400">
                  Period total: <span className="text-slate-200 font-medium">{usd(data.kpis.periodRevenueUsd)}</span>
                </p>
              </div>
              <span className="rounded-full border border-[#6c47ff]/40 bg-[#6c47ff]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#c4b5fd]">
                NOWPayments USD
              </span>
            </div>
            <RevenueStreamChart series={data.series} />
          </div>

          {/* Plan Mix Gauge (4 cols on desktop) */}
          <div className="xl:col-span-4 rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-5 flex flex-col justify-between">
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
          <div className="xl:col-span-4 rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-5">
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
          <div className="xl:col-span-4 rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-5">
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
          <div className="md:col-span-2 xl:col-span-4 rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-5">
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
