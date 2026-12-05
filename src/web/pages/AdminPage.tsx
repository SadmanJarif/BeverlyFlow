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
  const [fetching, setFetching] = useState(true);
  const [grantAmounts, setGrantAmounts] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setFetching(true);
    try {
      const [s, u, j, p] = await Promise.all([
        api.adminStats(),
        api.adminUsers(),
        api.adminJobs(),
        api.adminPayments(),
      ]);
      setStats(s.stats);
      setUsers(u.users);
      setJobs(j.jobs);
      setPayments(p.payments);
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
      <div className="flex justify-center py-28 bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#6c47ff]" />
      </div>
    );
  }

  if (!me?.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Card className="p-8">
          <h1 className="text-xl font-bold text-[#0d0d0d]">403 — Admin Only</h1>
          <p className="mt-2 text-sm text-[#6b6b73]">
            This console is restricted to the email configured in <code>ADMIN_EMAIL</code>.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 space-y-8 bg-white text-[#0d0d0d]">
      <SeoHead title="Admin Console | BeverlyFlow" description="BeverlyFlow Admin" path="/admin" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-[#6c47ff]" />
          <h1 className="text-2xl font-bold text-[#0d0d0d]">Admin Console</h1>
        </div>
        {statusMsg && <Badge variant="success">{statusMsg}</Badge>}
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-[#6b6b73]">Total Users</p>
            <p className="mt-1 text-2xl font-bold text-[#0d0d0d]">{stats.totalUsers}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[#6b6b73]">Jobs (24h / Total)</p>
            <p className="mt-1 text-2xl font-bold text-[#0d0d0d]">
              {stats.jobsLast24h} / {stats.totalJobs}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[#6b6b73]">Credits Spent</p>
            <p className="mt-1 text-2xl font-bold text-[#6c47ff]">{stats.totalCreditsSpent}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[#6b6b73]">Completed Revenue</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">
              ${stats.completedPaymentsUsd.toFixed(2)}
            </p>
          </Card>
        </div>
      )}

      {/* Users */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#6c47ff]" />
          <h2 className="text-base font-semibold text-[#0d0d0d]">Users ({users.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ebebeb] text-[#6b6b73]">
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Credits</th>
                <th className="py-2 pr-4">Jobs</th>
                <th className="py-2 pr-4">Grant credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-medium text-[#0d0d0d]">{u.email}</td>
                  <td className="py-2.5 pr-4 font-mono text-[#6c47ff] font-semibold">
                    {u.credits}
                  </td>
                  <td className="py-2.5 pr-4 text-[#6b6b73]">{u.jobCount}</td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        className="h-8 w-24 text-xs"
                        placeholder="50"
                        value={grantAmounts[u.id] ?? ""}
                        onChange={(e) =>
                          setGrantAmounts((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                      />
                      <Button size="sm" onClick={() => void handleGrant(u.id)}>
                        <PlusCircle className="h-3.5 w-3.5" /> Grant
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
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[#6c47ff]" />
          <h2 className="text-base font-semibold text-[#0d0d0d]">Payments ({payments.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ebebeb] text-[#6b6b73]">
                <th className="py-2 pr-4">Provider Ref</th>
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">USD</th>
                <th className="py-2 pr-4">Credits</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-2 pr-4 font-mono text-[#0d0d0d]">{p.providerRef}</td>
                  <td className="py-2 pr-4 text-[#6b6b73]">{p.userEmail || p.userId}</td>
                  <td className="py-2 pr-4 font-medium">${p.amount.toFixed(2)}</td>
                  <td className="py-2 pr-4">{p.credits}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={p.status === "finished" || p.status === "confirmed" ? "success" : "default"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="py-2 text-[#8a8a93]">{new Date(p.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent jobs */}
      <Card className="p-5 space-y-4">
        <h2 className="text-base font-semibold text-[#0d0d0d]">Recent Jobs ({jobs.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ebebeb] text-[#6b6b73]">
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Cost</th>
                <th className="py-2">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebebeb]">
              {jobs.slice(0, 30).map((j) => (
                <tr key={j.id}>
                  <td className="py-2 pr-4 text-[#0d0d0d]">{j.userEmail}</td>
                  <td className="py-2 pr-4 text-[#6b6b73]">{j.type}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={j.status === "completed" ? "success" : "default"}>{j.status}</Badge>
                  </td>
                  <td className="py-2 pr-4">{j.cost}</td>
                  <td className="py-2 text-[#8a8a93]">{new Date(j.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
