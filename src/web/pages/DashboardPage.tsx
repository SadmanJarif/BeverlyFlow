import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  Coins,
  Download,
  History,
  Loader2,
  RefreshCw,
  Trash2,
  Wand2,
} from "lucide-react";
import type { CreditsResponse, JobRecord } from "../../shared/types";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { formatRelativeExpiry } from "../lib/utils";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export function DashboardPage() {
  const { me, loading, refresh } = useAuth();
  const [creditsData, setCreditsData] = useState<CreditsResponse | null>(null);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [fetching, setFetching] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setFetching(true);
    try {
      const [cRes, jRes] = await Promise.all([api.getCredits(), api.listJobs()]);
      setCreditsData(cRes);
      setJobs(jRes.jobs);
    } catch {
      // handled via auth guard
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
              }
            : j
        )
      );
      await refresh();
    } finally {
      setDeletingId(null);
    }
  };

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
            Track your credit balance, daily free refill, 30-day job history, and instant file
            deletion controls.
          </p>
          <Button className="mt-6" asChild>
            <Link to="/login">Sign in — 5 Free Credits</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Dashboard — BeverlyFlow"
        description="Manage your BeverlyFlow credits, job history, re-downloads, and 24-hour file deletion."
        path="/dashboard"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-zinc-400">
            Signed in as <span className="text-zinc-200">{me.user?.email}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={() => void loadDashboard()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
          <Button size="sm" asChild>
            <Link to="/">
              <Wand2 className="h-3.5 w-3.5" />
              New Clean Job
            </Link>
          </Button>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Credit Balance
            </span>
            <Coins className="h-4 w-4 text-[#3B82F6]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {creditsData?.balance ?? me.credits}
          </p>
          <p className="mt-1 text-xs text-emerald-400">
            {creditsData?.dailyRefillGrantedToday
              ? "+1 free daily refill applied today"
              : "+1 free credit refills daily"}
          </p>
        </Card>

        <Card>
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Today&apos;s Usage
          </span>
          <div className="mt-2 space-y-1 text-xs text-zinc-300">
            <p>
              Logo Remove: <strong>{creditsData?.usageToday.logoRemove ?? 0}</strong> /{" "}
              {creditsData?.usageToday.logoRemoveLimit ?? 5}
            </p>
            <p>
              Deep Clean: <strong>{creditsData?.usageToday.deepClean ?? 0}</strong>
            </p>
            <p>
              Text Rewrites: <strong>{creditsData?.usageToday.textRewrite ?? 0}</strong>
            </p>
          </div>
        </Card>

        <Card>
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Account Tier
          </span>
          <p className="mt-2 text-xl font-bold text-white">
            {me.isPaidUser ? "Paid (Batch Unlocked)" : "Free Tier"}
          </p>
          <Link
            to="/pricing"
            className="mt-2 inline-block text-xs font-medium text-[#3B82F6] hover:underline"
          >
            {me.isPaidUser ? "Top up credits →" : "View credit packs & waitlist →"}
          </Link>
        </Card>
      </div>

      {/* Job History (Last 30 Days) */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#3B82F6]" />
            <h2 className="text-base font-semibold text-white">Job History (Last 30 Days)</h2>
          </div>
          <span className="text-xs text-zinc-500">
            Private R2 files auto-delete 24h after creation
          </span>
        </div>

        {fetching ? (
          <div className="py-10 text-center text-sm text-zinc-400">Loading jobs…</div>
        ) : jobs.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-400">
            No jobs yet. Upload an image on the home page or rewrite text to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-zinc-400">
                  <th className="py-2.5 pr-4">Type</th>
                  <th className="py-2.5 pr-4">File / Details</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Cost</th>
                  <th className="py-2.5 pr-4">File Expiry</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {jobs.map((job) => (
                  <tr key={job.id} className="text-zinc-200">
                    <td className="py-3 pr-4 font-medium capitalize">
                      {job.type.replace("_", " ")}
                    </td>
                    <td className="py-3 pr-4 text-zinc-400">
                      {job.params.originalFileName ||
                        (job.params.wordCount ? `${job.params.wordCount} words` : job.id.slice(0, 8))}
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
                    <td className="py-3 pr-4">{job.cost} cr</td>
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
                            Delete Now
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

      {/* Credit Ledger */}
      {creditsData && creditsData.ledger.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold text-white mb-4">Credit Ledger</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {creditsData.ledger.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg bg-zinc-950/80 border border-white/[0.06] px-3.5 py-2 text-xs"
              >
                <div>
                  <span className="font-medium text-zinc-200">{row.reason}</span>
                  <span className="ml-2 text-zinc-500">
                    {new Date(row.createdAt).toLocaleString()}
                  </span>
                </div>
                <span
                  className={`font-mono font-semibold ${
                    row.delta > 0 ? "text-emerald-400" : "text-zinc-300"
                  }`}
                >
                  {row.delta > 0 ? `+${row.delta}` : row.delta} cr
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
