import { useCallback, useEffect, useState } from "react";
import { CreditCard, Loader2, PlusCircle, ShieldCheck, Users } from "lucide-react";
import type { AdminStatsResponse, AdminUserRow, PaymentRecord } from "../../shared/types";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";

export function AdminPage() {
  const { me, loading } = useAuth();
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [jobs, setJobs] = useState<
    {
      id: string;
      userEmail: string;
      type: string;
      status: string;
      cost: number;
      createdAt: string;
      hasFiles: boolean;
    }[]
  >([]);
  const [waitlist, setWaitlist] = useState<{ email: string; createdAt: string }[]>([]);
  const [fetching, setFetching] = useState(true);
  const [grantAmounts, setGrantAmounts] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setFetching(true);
    try {
      const [s, u, j, p, w] = await Promise.all([
        api.adminStats(),
        api.adminUsers(),
        api.adminJobs(),
        api.adminPayments(),
        api.adminWaitlist(),
      ]);
      setStats(s.stats);
      setUsers(u.users);
      setJobs(j.jobs);
      setPayments(p.payments);
      setWaitlist(w.waitlist);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (me?.isAdmin) {
      void loadAll();
    } else if (!loading) {
      setFetching(false);
    }
  }, [me?.isAdmin, loading, loadAll]);

  const handleGrant = async (userId: string) => {
    const delta = Number(grantAmounts[userId] || "50");
    if (!Number.isFinite(delta) || delta === 0) return;
    const res = await api.adminGrantCredits(userId, delta, "manual_grant");
    setStatusMsg(`Updated balance to ${res.newBalance} credits.`);
    await loadAll();
  };

  if (loading || fetching) {
    return (
      <div className="flex justify-center py-28">
        <Loader2 className="h-6 w-6 animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  if (!me?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Card>
          <h1 className="text-xl font-bold text-white">403 — Admin Only</h1>
          <p className="mt-2 text-sm text-zinc-400">
            This console is restricted to the email configured in <code>ADMIN_EMAIL</code>.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead title="Admin Console — BeverlyFlow" description="BeverlyFlow Admin" path="/admin" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-[#3B82F6]" />
          <h1 className="text-2xl font-bold text-white">Admin Console</h1>
        </div>
        {statusMsg && <Badge variant="success">{statusMsg}</Badge>}
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-zinc-400">Total Users</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.totalUsers}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-zinc-400">Jobs (24h / Total)</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {stats.jobsLast24h} / {stats.totalJobs}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-zinc-400">Credits Spent</p>
            <p className="mt-1 text-2xl font-bold text-blue-300">{stats.totalCreditsSpent}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-zinc-400">Completed Revenue</p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">
              ${stats.completedPaymentsUsd.toFixed(2)}
            </p>
          </Card>
        </div>
      )}

      {/* Users & Credit Grants */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-[#3B82F6]" />
          <h2 className="text-base font-semibold text-white">Users &amp; Credit Grants</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-zinc-400">
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Credits</th>
                <th className="py-2 pr-4">Jobs</th>
                <th className="py-2 pr-4">Tier</th>
                <th className="py-2 text-right">Grant Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 text-zinc-200">{u.email}</td>
                  <td className="py-2.5 pr-4 font-mono text-blue-300">{u.credits}</td>
                  <td className="py-2.5 pr-4 text-zinc-400">{u.jobCount}</td>
                  <td className="py-2.5 pr-4">
                    <Badge variant={u.isPaid ? "success" : "secondary"}>
                      {u.isPaid ? "Paid" : "Free"}
                    </Badge>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Input
                        type="number"
                        className="h-8 w-20 text-xs"
                        placeholder="50"
                        value={grantAmounts[u.id] ?? "50"}
                        onChange={(e) =>
                          setGrantAmounts((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                      />
                      <Button size="sm" onClick={() => void handleGrant(u.id)}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        Grant
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Payments */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="h-4 w-4 text-[#3B82F6]" />
          <h2 className="text-base font-semibold text-white">Payments ({payments.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-zinc-400">
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Provider</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2 pr-4">Credits</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-2 pr-4 text-zinc-200">{p.userEmail}</td>
                  <td className="py-2 pr-4 capitalize text-zinc-300">{p.provider}</td>
                  <td className="py-2 pr-4 text-white">${(p.amount / 100).toFixed(2)}</td>
                  <td className="py-2 pr-4 text-blue-300">+{p.credits}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={p.status === "completed" ? "success" : "secondary"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="py-2 text-zinc-500">
                    {new Date(p.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent Jobs */}
      <Card>
        <h2 className="text-base font-semibold text-white mb-4">Recent Jobs</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-zinc-400">
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Cost</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-2 pr-4 text-zinc-300">{j.userEmail}</td>
                  <td className="py-2 pr-4 text-zinc-300">{j.type}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={j.status === "completed" ? "success" : "secondary"}>
                      {j.status}
                    </Badge>
                  </td>
                  <td className="py-2 pr-4 text-zinc-400">{j.cost} cr</td>
                  <td className="py-2 text-zinc-500">
                    {new Date(j.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Waitlist */}
      <Card>
        <h2 className="text-base font-semibold text-white mb-3">
          Waitlist ({waitlist.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {waitlist.map((w) => (
            <Badge key={w.email} variant="secondary">
              {w.email}
            </Badge>
          ))}
          {waitlist.length === 0 && (
            <p className="text-xs text-zinc-500">No waitlist signups yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
