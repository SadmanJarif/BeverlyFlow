import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  Check,
  CheckCircle2,
  Coins,
  Download,
  ExternalLink,
  Eye,
  KeyRound,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { canChangeRole, hasPermission, type UserRole } from "../../../shared/rbac";

export type NotifyFn = (msg: string, type?: "success" | "error") => void;

export interface ConfirmRequest {
  title: string;
  body: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}

export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 animate-pulse rounded-xl border border-white/[0.06] bg-[#111115]"
        />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-[#111115]/60 px-6 py-12 text-center">
      <p className="text-sm font-medium text-zinc-200">{title}</p>
      <p className="mt-1 text-xs text-zinc-500">{hint}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

/* ─────────────────────────── USERS SECTION ─────────────────────────── */
interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  banned: boolean;
  banReason: string | null;
  plan: string;
  planStatus: string;
  credits: number;
  generationsCount: number;
  lastIp: string | null;
  lastActiveAt: string | null;
  createdAt: string;
}

export function UsersSection({
  actorRole,
  notify,
  askConfirm,
}: {
  actorRole: UserRole;
  notify: NotifyFn;
  askConfirm: (req: ConfirmRequest) => void;
}) {
  const canWrite = hasPermission(actorRole, "users:write");
  const canBan = hasPermission(actorRole, "users:ban");
  const canDelete = hasPermission(actorRole, "users:delete");
  const canRole = hasPermission(actorRole, "users:role_staff");

  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("createdAt");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [detailUser, setDetailUser] = useState<Record<string, unknown> | null>(null);
  const [creditModal, setCreditModal] = useState<AdminUserItem | null>(null);
  const [creditDelta, setCreditDelta] = useState("50");
  const [creditReason, setCreditReason] = useState("Support grant");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        role: roleFilter,
        status: statusFilter,
        sort,
        page: String(page),
        pageSize: "20",
      });
      const res = await adminFetch<{
        totalUsers: number;
        totalFiltered: number;
        users: AdminUserItem[];
      }>(`/api/admin/users?${params.toString()}`);
      setTotalUsers(res.totalUsers);
      setTotalFiltered(res.totalFiltered);
      setUsers(res.users);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  }, [q, roleFilter, statusFilter, sort, page, notify]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 180);
    return () => clearTimeout(t);
  }, [load]);

  const openDetail = async (id: string) => {
    try {
      const res = await adminFetch<Record<string, unknown>>(`/api/admin/users/${id}`);
      setDetailUser(res);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load user details", "error");
    }
  };

  const handleRoleSelect = (u: AdminUserItem, nextRole: UserRole) => {
    if (nextRole === u.role) return;
    const check = canChangeRole(actorRole, u.role, nextRole);
    if (!check.allowed) {
      notify(check.reason || "Not allowed", "error");
      return;
    }
    askConfirm({
      title: `Change role for ${u.email}?`,
      body: `This will change ${u.email} from "${u.role}" to "${nextRole}" and record the change in the audit log.`,
      confirmLabel: `Set role to ${nextRole}`,
      onConfirm: async () => {
        await adminFetch(`/api/admin/users/${u.id}/role`, {
          method: "POST",
          body: JSON.stringify({ role: nextRole }),
        });
        notify(`Updated ${u.email} to ${nextRole}`);
        await load();
      },
    });
  };

  const submitCredits = async () => {
    if (!creditModal) return;
    const delta = Number(creditDelta);
    if (!Number.isInteger(delta) || delta === 0 || !creditReason.trim()) {
      notify("Enter a non-zero integer and reason.", "error");
      return;
    }
    const target = creditModal;
    setCreditModal(null);
    askConfirm({
      title: `${delta > 0 ? "Grant" : "Deduct"} ${Math.abs(delta)} credits?`,
      body: `Apply ${delta > 0 ? `+${delta}` : delta} credits to ${target.email} with reason: "${creditReason}".`,
      confirmLabel: "Confirm adjustment",
      destructive: delta < 0,
      onConfirm: async () => {
        await adminFetch(`/api/admin/users/${target.id}/credits`, {
          method: "POST",
          body: JSON.stringify({ delta, reason: creditReason.trim() }),
        });
        notify(`Adjusted credits for ${target.email}`);
        await load();
      },
    });
  };

  const pageCount = Math.max(1, Math.ceil(totalFiltered / 20));

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">
            Users{" "}
            <span className="ml-1.5 rounded-full bg-white/[0.08] px-2.5 py-0.5 text-xs font-mono text-zinc-300">
              {totalUsers.toLocaleString()}
            </span>
          </h1>
          <p className="text-xs text-zinc-400">
            Search, inspect, and manage BeverlyFlow accounts{!canWrite ? " (read-only)" : ""}
          </p>
        </div>
        <a
          href="/api/admin/users/export.csv"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-[#121216] px-3 text-xs font-medium text-zinc-200 hover:border-[#6c47ff]"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search name, email, ID..."
            className="h-9 w-full rounded-xl border border-white/10 bg-[#111115] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#6c47ff] focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setPage(1);
            setRoleFilter(e.target.value);
          }}
          className="h-9 rounded-xl border border-white/10 bg-[#111115] px-3 text-xs text-zinc-200"
        >
          <option value="all">All roles</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff</option>
          <option value="user">User</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-9 rounded-xl border border-white/10 bg-[#111115] px-3 text-xs text-zinc-200"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-9 rounded-xl border border-white/10 bg-[#111115] px-3 text-xs text-zinc-200"
        >
          <option value="createdAt">Sort: Newest signup</option>
          <option value="credits">Sort: Credits</option>
          <option value="generations">Sort: Generations</option>
          <option value="lastActive">Sort: Last active</option>
          <option value="email">Sort: Email</option>
        </select>
      </div>

      {loading ? (
        <SkeletonList rows={6} />
      ) : users.length === 0 ? (
        <EmptyState title="No users matched your filters" hint="Try clearing your search query or status filter." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-3">Plan</th>
                <th className="py-3 px-3">Credits</th>
                <th className="py-3 px-3">Jobs</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Joined</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => {
                const isOwner = u.role === "owner";
                const canChangeThisRole =
                  canRole &&
                  !isOwner &&
                  (actorRole === "owner" || (actorRole === "admin" && u.role !== "admin"));

                return (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6c47ff]/20 text-[11px] font-semibold text-[#c4b5fd]">
                          {(u.name || u.email).charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white max-w-[180px]">{u.name || "—"}</p>
                          <p className="truncate text-[11px] text-zinc-400 max-w-[200px]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 capitalize text-zinc-200">
                        {u.plan}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-[#c4b5fd]">{u.credits}</td>
                    <td className="py-3 px-3 font-mono text-zinc-300">{u.generationsCount}</td>
                    <td className="py-3 px-3">
                      {u.banned ? (
                        <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-medium text-red-400">
                          Banned
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {canChangeThisRole ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleSelect(u, e.target.value as UserRole)}
                          className="rounded-lg border border-white/10 bg-[#18181d] px-2 py-1 text-[11px] text-white"
                        >
                          <option value="user">user</option>
                          <option value="staff">staff</option>
                          {actorRole === "owner" && <option value="admin">admin</option>}
                        </select>
                      ) : (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                            isOwner
                              ? "bg-[#6c47ff]/25 text-[#c4b5fd]"
                              : "bg-white/[0.07] text-zinc-300"
                          }`}
                        >
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-zinc-400 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="Inspect details"
                          onClick={() => void openDetail(u.id)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {canWrite && (!isOwner || actorRole === "owner") && (
                          <button
                            type="button"
                            title="Grant / deduct credits"
                            onClick={() => {
                              setCreditModal(u);
                              setCreditDelta("50");
                              setCreditReason("Manual adjustment");
                            }}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-[#c4b5fd] cursor-pointer"
                          >
                            <Coins className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canWrite && !isOwner && (
                          <button
                            type="button"
                            title="Revoke all sessions"
                            onClick={() =>
                              askConfirm({
                                title: `Sign out ${u.email}?`,
                                body: "All active browser sessions for this user will be invalidated immediately.",
                                confirmLabel: "Revoke sessions",
                                onConfirm: async () => {
                                  await adminFetch(`/api/admin/users/${u.id}/revoke-sessions`, {
                                    method: "POST",
                                  });
                                  notify(`Revoked sessions for ${u.email}`);
                                },
                              })
                            }
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-amber-300 cursor-pointer"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canBan && !isOwner && (actorRole === "owner" || u.role !== "admin") && (
                          <button
                            type="button"
                            title={u.banned ? "Unban user" : "Ban user"}
                            onClick={() =>
                              askConfirm({
                                title: u.banned ? `Unban ${u.email}?` : `Ban ${u.email}?`,
                                body: u.banned
                                  ? "Restores login and API access for this user."
                                  : "Blocks login, revokes sessions, and blocks API keys for this user.",
                                confirmLabel: u.banned ? "Unban" : "Ban user",
                                destructive: !u.banned,
                                onConfirm: async () => {
                                  await adminFetch(
                                    `/api/admin/users/${u.id}/${u.banned ? "unban" : "ban"}`,
                                    {
                                      method: "POST",
                                      body: JSON.stringify({ reason: "Banned by administrator" }),
                                    }
                                  );
                                  notify(u.banned ? `Unbanned ${u.email}` : `Banned ${u.email}`);
                                  await load();
                                },
                              })
                            }
                            className={`rounded-lg p-1.5 hover:bg-white/10 cursor-pointer ${
                              u.banned ? "text-emerald-400" : "text-zinc-400 hover:text-red-400"
                            }`}
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canDelete && !isOwner && (actorRole === "owner" || u.role !== "admin") && (
                          <button
                            type="button"
                            title="Delete user"
                            onClick={() =>
                              askConfirm({
                                title: `Permanently delete ${u.email}?`,
                                body: "This removes the user, sessions, API keys, and plan records from D1.",
                                confirmLabel: "Delete user",
                                destructive: true,
                                onConfirm: async () => {
                                  await adminFetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
                                  notify(`Deleted ${u.email}`);
                                  await load();
                                },
                              })
                            }
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>
            Page {page} of {pageCount} ({totalFiltered} results)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= pageCount}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Credits Modal */}
      {creditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Adjust credits · {creditModal.email}</h3>
              <button type="button" onClick={() => setCreditModal(null)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400">Delta (positive to grant, negative to deduct)</label>
                <input
                  type="number"
                  value={creditDelta}
                  onChange={(e) => setCreditDelta(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400">Reason (recorded in audit log)</label>
                <input
                  value={creditReason}
                  onChange={(e) => setCreditReason(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 text-sm text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreditModal(null)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void submitCredits()}
                className="rounded-xl bg-[#6c47ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Detail Slide-over */}
      {detailUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70">
          <div className="h-full w-full max-w-lg overflow-y-auto border-l border-white/10 bg-[#101014] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-semibold text-white">
                  {(detailUser.user as AdminUserItem).email}
                </h3>
                <p className="text-xs text-zinc-400">
                  Role: {(detailUser.user as AdminUserItem).role} · Last IP:{" "}
                  {(detailUser.user as AdminUserItem).lastIp || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {canWrite && (detailUser.user as AdminUserItem).role !== "owner" && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const u = detailUser.user as AdminUserItem;
                    askConfirm({
                      title: `Reset free credits for ${u.email}?`,
                      body: "Resets this user's balance to the configured default free credits amount.",
                      confirmLabel: "Reset credits",
                      onConfirm: async () => {
                        await adminFetch(`/api/admin/users/${u.id}/reset-free-credits`, {
                          method: "POST",
                        });
                        notify(`Reset free credits for ${u.email}`);
                        setDetailUser(null);
                        await load();
                      },
                    });
                  }}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:border-[#6c47ff] cursor-pointer"
                >
                  Reset free credits
                </button>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Payments ({(detailUser.payments as unknown[]).length})
              </h4>
              <div className="rounded-xl border border-white/[0.07] bg-[#15151a] divide-y divide-white/[0.06] text-xs">
                {(detailUser.payments as { id: string; amountUsd: number; status: string; createdAt: string }[]).length === 0 ? (
                  <p className="p-3 text-zinc-500">No payments.</p>
                ) : (
                  (detailUser.payments as { id: string; amountUsd: number; status: string; createdAt: string }[]).map((p) => (
                    <div key={p.id} className="flex justify-between p-3">
                      <span className="font-mono text-zinc-300">${p.amountUsd.toFixed(2)} · {p.status}</span>
                      <span className="text-zinc-500">{new Date(p.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Recent Generations ({(detailUser.generations as unknown[]).length})
              </h4>
              <div className="rounded-xl border border-white/[0.07] bg-[#15151a] divide-y divide-white/[0.06] text-xs">
                {(detailUser.generations as { id: string; tool: string; status: string; credits: number }[]).slice(0, 10).map((g) => (
                  <div key={g.id} className="flex justify-between p-3">
                    <span className="font-mono text-zinc-300">{g.tool}</span>
                    <span className="text-zinc-400">{g.status} · {g.credits} cr</span>
                  </div>
                ))}
                {(detailUser.generations as unknown[]).length === 0 && (
                  <p className="p-3 text-zinc-500">No generations yet.</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                API Keys ({(detailUser.apiKeys as unknown[]).length})
              </h4>
              <div className="rounded-xl border border-white/[0.07] bg-[#15151a] divide-y divide-white/[0.06] text-xs">
                {(detailUser.apiKeys as { id: string; name: string; prefix: string; revokedAt: string | null }[]).map((k) => (
                  <div key={k.id} className="flex justify-between p-3">
                    <span className="font-mono text-zinc-200">{k.name} ({k.prefix}…)</span>
                    <span className={k.revokedAt ? "text-red-400" : "text-emerald-400"}>
                      {k.revokedAt ? "Revoked" : "Active"}
                    </span>
                  </div>
                ))}
                {(detailUser.apiKeys as unknown[]).length === 0 && (
                  <p className="p-3 text-zinc-500">No API keys.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── PAYMENTS SECTION ─────────────────────────── */
export function PaymentsSection({
  actorRole,
  notify,
  askConfirm,
}: {
  actorRole: UserRole;
  notify: NotifyFn;
  askConfirm: (req: ConfirmRequest) => void;
}) {
  const canMarkPaid = hasPermission(actorRole, "payments:mark_paid");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      id: string;
      userEmail: string;
      planId: string;
      interval: string;
      amountUsd: number;
      credits: number;
      status: string;
      invoiceUrl: string | null;
      createdAt: string;
    }[]
  >([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ payments: typeof items }>(`/api/admin/payments?status=${status}`);
      setItems(res.payments);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load payments", "error");
    } finally {
      setLoading(false);
    }
  }, [status, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Payments</h1>
          <p className="text-xs text-zinc-400">NOWPayments crypto invoices and manual overrides</p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 rounded-xl border border-white/10 bg-[#111115] px-3 text-xs text-zinc-200"
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="expired">Expired</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {loading ? (
        <SkeletonList />
      ) : items.length === 0 ? (
        <EmptyState title="No payments found" hint="NOWPayments invoices will appear here automatically." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-3">Plan</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Credits</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 text-zinc-200">{p.userEmail}</td>
                  <td className="py-3 px-3 capitalize text-zinc-300">
                    {p.planId} ({p.interval})
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-white">
                    ${p.amountUsd.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#c4b5fd]">{p.credits}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        p.status === "completed"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : p.status === "expired" || p.status === "failed"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-zinc-400">
                    {new Date(p.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {p.invoiceUrl && (
                        <a
                          href={p.invoiceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-zinc-300 hover:border-[#6c47ff]"
                        >
                          Invoice <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {canMarkPaid && p.status !== "completed" && (
                        <button
                          type="button"
                          onClick={() =>
                            askConfirm({
                              title: `Mark payment as paid?`,
                              body: `Marks ${p.id} completed, grants ${p.credits} credits to ${p.userEmail}, and activates the ${p.planId} plan.`,
                              confirmLabel: "Mark paid & grant",
                              onConfirm: async () => {
                                await adminFetch(`/api/admin/payments/${p.id}/mark-paid`, {
                                  method: "POST",
                                });
                                notify(`Marked payment ${p.id} as paid`);
                                await load();
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#6c47ff] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Mark paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── SUBSCRIPTIONS SECTION ─────────────────────────── */
export function SubscriptionsSection({ notify }: { notify: NotifyFn }) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      userId: string;
      userEmail: string;
      planId: string;
      billingInterval: string;
      status: string;
      creditsRemaining: number;
      renewalAt: string;
    }[]
  >([]);

  useEffect(() => {
    adminFetch<{ subscriptions: typeof items }>("/api/admin/subscriptions")
      .then((r) => setItems(r.subscriptions))
      .catch((e) => notify(e instanceof Error ? e.message : "Failed to load subscriptions", "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div>
        <h1 className="text-xl font-semibold text-white">Subscriptions</h1>
        <p className="text-xs text-zinc-400">Active, trialing, and cancelled plan holders</p>
      </div>
      {loading ? (
        <SkeletonList />
      ) : items.length === 0 ? (
        <EmptyState title="No active subscriptions yet" hint="Paid subscribers will appear here once invoices settle." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">Subscriber</th>
                <th className="py-3 px-3">Plan</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Credits Left</th>
                <th className="py-3 px-4">Renewal / Ends</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((s) => (
                <tr key={s.userId}>
                  <td className="py-3 px-4 text-zinc-200">{s.userEmail}</td>
                  <td className="py-3 px-3 capitalize text-white font-medium">
                    {s.planId} · {s.billingInterval}
                  </td>
                  <td className="py-3 px-3">
                    <span className="rounded-full bg-[#6c47ff]/20 px-2 py-0.5 text-[11px] text-[#c4b5fd]">
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-zinc-200">{s.creditsRemaining}</td>
                  <td className="py-3 px-4 text-zinc-400">
                    {new Date(s.renewalAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── COUPONS SECTION ─────────────────────────── */
export function CouponsSection({
  notify,
  askConfirm,
}: {
  notify: NotifyFn;
  askConfirm: (req: ConfirmRequest) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      id: string;
      code: string;
      type: string;
      value: number;
      maxUses: number | null;
      usedCount: number;
      active: boolean;
      expiresAt: string | null;
    }[]
  >([]);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed" | "credits">("percent");
  const [value, setValue] = useState("20");
  const [maxUses, setMaxUses] = useState("100");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminFetch<{ coupons: typeof items }>("/api/admin/coupons");
      setItems(r.coupons);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load coupons", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch("/api/admin/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          value: Number(value),
          maxUses: maxUses ? Number(maxUses) : null,
          perUserLimit: 1,
          active: true,
        }),
      });
      setCode("");
      notify("Coupon created");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create coupon", "error");
    }
  };

  return (
    <div className="space-y-5 min-w-0 max-w-full">
      <div>
        <h1 className="text-xl font-semibold text-white">Coupons</h1>
        <p className="text-xs text-zinc-400">
          Discount NOWPayments checkouts or issue bonus-credit redemption codes
        </p>
      </div>

      <form
        onSubmit={create}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 rounded-2xl border border-white/[0.08] bg-[#111115] p-4"
      >
        <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
          Coupon code
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CODE (e.g. LAUNCH20)"
            className="h-9 rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs text-white uppercase"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
          Reward type
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "percent" | "fixed" | "credits")}
            className="h-9 rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs text-zinc-200"
          >
            <option value="percent">% Discount</option>
            <option value="fixed">Fixed USD Cents</option>
            <option value="credits">Bonus Credits</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
          {type === "percent" ? "Discount (%)" : type === "fixed" ? "Discount (USD cents)" : "Bonus credits"}
          <input
            type="number"
            min={1}
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={type === "percent" ? "e.g. 20" : type === "fixed" ? "e.g. 500" : "e.g. 50"}
            className="h-9 rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs text-white"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
          Max uses
          <input
            type="number"
            min={1}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="e.g. 100"
            className="h-9 rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs text-white"
          />
        </label>
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-transparent select-none" aria-hidden="true">Create</span>
          <button
            type="submit"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#6c47ff] px-4 text-xs font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Create
          </button>
        </div>
      </form>

      {loading ? (
        <SkeletonList rows={3} />
      ) : items.length === 0 ? (
        <EmptyState title="No coupons created yet" hint="Create a promo or bonus-credit code above." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-3">Reward</th>
                <th className="py-3 px-3">Usage</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-mono font-semibold text-white">{c.code}</td>
                  <td className="py-3 px-3 text-zinc-300">
                    {c.type === "percent"
                      ? `${c.value}% off`
                      : c.type === "fixed"
                        ? `$${(c.value / 100).toFixed(2)} off`
                        : `+${c.value} credits`}
                  </td>
                  <td className="py-3 px-3 font-mono text-zinc-400">
                    {c.usedCount} / {c.maxUses ?? "∞"}
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminFetch(`/api/admin/coupons/${c.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ active: !c.active }),
                        });
                        notify(`Coupon ${c.code} ${c.active ? "paused" : "activated"}`);
                        await load();
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer ${
                        c.active ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-700/40 text-zinc-400"
                      }`}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        askConfirm({
                          title: `Delete coupon ${c.code}?`,
                          body: "Users will no longer be able to redeem this code.",
                          confirmLabel: "Delete",
                          destructive: true,
                          onConfirm: async () => {
                            await adminFetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
                            notify(`Deleted ${c.code}`);
                            await load();
                          },
                        })
                      }
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── MESSAGES SECTION ─────────────────────────── */
export function MessagesSection({
  actorRole,
  notify,
  askConfirm,
  onBadgeSync,
}: {
  actorRole: UserRole;
  notify: NotifyFn;
  askConfirm: (req: ConfirmRequest) => void;
  onBadgeSync: (unread: number) => void;
}) {
  const canWrite = hasPermission(actorRole, "messages:write");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      id: string;
      name: string;
      email: string;
      subject: string;
      body: string;
      status: string;
      createdAt: string;
    }[]
  >([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminFetch<{ messages: typeof items }>("/api/admin/messages");
      setItems(r.messages);
      onBadgeSync(r.messages.filter((m) => m.status === "unread").length);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load messages", "error");
    } finally {
      setLoading(false);
    }
  }, [notify, onBadgeSync]);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (id: string, status: "read" | "unread" | "archived") => {
    await adminFetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    notify(`Marked message ${status}`);
    await load();
  };

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div>
        <h1 className="text-xl font-semibold text-white">Messages</h1>
        <p className="text-xs text-zinc-400">
          Public /contact submissions{!canWrite ? " (read-only)" : ""}
        </p>
      </div>

      {loading ? (
        <SkeletonList rows={4} />
      ) : items.length === 0 ? (
        <EmptyState title="Inbox is empty" hint="Submissions from /contact will appear here." />
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border p-4 space-y-2 ${
                m.status === "unread"
                  ? "border-[#6c47ff]/40 bg-[#141320]"
                  : "border-white/[0.08] bg-[#111115]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">{m.subject}</p>
                  <p className="text-xs text-zinc-400">
                    {m.name} ({m.email}) · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[11px] capitalize text-zinc-300">
                  {m.status}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-300 whitespace-pre-wrap">{m.body}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#6c47ff] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#5a36e6]"
                >
                  <Mail className="h-3 w-3" /> Reply
                </a>
                {canWrite && (
                  <>
                    <button
                      type="button"
                      onClick={() => void setStatus(m.id, m.status === "unread" ? "read" : "unread")}
                      className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/30 cursor-pointer"
                    >
                      Mark {m.status === "unread" ? "read" : "unread"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void setStatus(m.id, "archived")}
                      className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/30 cursor-pointer"
                    >
                      Archive
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        askConfirm({
                          title: "Delete message?",
                          body: `Permanently delete message from ${m.email}.`,
                          confirmLabel: "Delete",
                          destructive: true,
                          onConfirm: async () => {
                            await adminFetch(`/api/admin/messages/${m.id}`, { method: "DELETE" });
                            notify("Message deleted");
                            await load();
                          },
                        })
                      }
                      className="rounded-lg border border-red-500/30 px-2.5 py-1 text-[11px] text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── JOBS SECTION ─────────────────────────── */
export function JobsSection({
  actorRole,
  notify,
  askConfirm,
}: {
  actorRole: UserRole;
  notify: NotifyFn;
  askConfirm: (req: ConfirmRequest) => void;
}) {
  const canWrite = hasPermission(actorRole, "jobs:write");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      id: string;
      userEmail: string;
      tool: string;
      status: string;
      credits: number;
      error: string | null;
      createdAt: string;
    }[]
  >([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminFetch<{ jobs: typeof items }>("/api/admin/jobs");
      setItems(r.jobs);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load jobs", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Generations &amp; Jobs</h1>
          <p className="text-xs text-zinc-400">Web, REST API, and MCP processing jobs</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-[#121216] px-3 text-xs text-zinc-300 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <SkeletonList />
      ) : items.length === 0 ? (
        <EmptyState title="No jobs yet" hint="Processing jobs will stream here automatically." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-3">Tool</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Credits</th>
                <th className="py-3 px-3">Error</th>
                <th className="py-3 px-3">Created</th>
                {canWrite && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((j) => (
                <tr key={j.id}>
                  <td className="py-3 px-4 text-zinc-200">{j.userEmail}</td>
                  <td className="py-3 px-3 font-mono text-zinc-300">{j.tool}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        j.status === "completed" || j.status === "succeeded"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : j.status === "failed"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {j.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[#c4b5fd]">{j.credits}</td>
                  <td className="py-3 px-3 text-[11px] text-red-300 max-w-[280px]">
                    {j.status === "failed" ? (
                      <span className="break-words">{j.error || "No error recorded"}</span>
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-zinc-400 whitespace-nowrap">
                    {new Date(j.createdAt).toLocaleString()}
                  </td>
                  {canWrite && (
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {j.status === "failed" && (
                          <button
                            type="button"
                            onClick={async () => {
                              await adminFetch(`/api/admin/jobs/${j.id}/retry`, { method: "POST" });
                              notify("Marked job queued for retry");
                              await load();
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-zinc-300 hover:border-[#6c47ff] cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" /> Retry
                          </button>
                        )}
                        {j.credits > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              askConfirm({
                                title: `Refund ${j.credits} credits?`,
                                body: `Refunds ${j.credits} credits to ${j.userEmail} for job ${j.id}.`,
                                confirmLabel: "Refund credits",
                                onConfirm: async () => {
                                  await adminFetch(`/api/admin/jobs/${j.id}/refund`, {
                                    method: "POST",
                                  });
                                  notify(`Refunded ${j.credits} credits`);
                                  await load();
                                },
                              })
                            }
                            className="rounded-lg border border-white/10 px-2 py-1 text-[11px] text-zinc-300 hover:border-emerald-500/50 cursor-pointer"
                          >
                            Refund
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── API KEYS SECTION ─────────────────────────── */
export function ApiKeysSection({
  actorRole,
  notify,
  askConfirm,
}: {
  actorRole: UserRole;
  notify: NotifyFn;
  askConfirm: (req: ConfirmRequest) => void;
}) {
  const canRevoke = hasPermission(actorRole, "apikeys:revoke");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      id: string;
      userEmail: string;
      name: string;
      prefix: string;
      lastUsedAt: string | null;
      revokedAt: string | null;
      createdAt: string;
    }[]
  >([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminFetch<{ keys: typeof items }>("/api/admin/api-keys");
      setItems(r.keys);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load API keys", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div>
        <h1 className="text-xl font-semibold text-white">API Keys</h1>
        <p className="text-xs text-zinc-400">All user bf_ keys for /api/v1 and /api/mcp</p>
      </div>
      {loading ? (
        <SkeletonList />
      ) : items.length === 0 ? (
        <EmptyState title="No API keys issued" hint="Users can generate bf_ keys from their Account page." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-3">Name</th>
                <th className="py-3 px-3">Prefix</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Last Used</th>
                {canRevoke && <th className="py-3 px-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((k) => (
                <tr key={k.id}>
                  <td className="py-3 px-4 text-zinc-200">{k.userEmail}</td>
                  <td className="py-3 px-3 text-white">{k.name}</td>
                  <td className="py-3 px-3 font-mono text-zinc-400">{k.prefix}…</td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        k.revokedAt
                          ? "bg-red-500/15 text-red-400"
                          : "bg-emerald-500/15 text-emerald-400"
                      }`}
                    >
                      {k.revokedAt ? "Revoked" : "Active"}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-zinc-400">
                    {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : "Never"}
                  </td>
                  {canRevoke && (
                    <td className="py-3 px-4 text-right">
                      {!k.revokedAt && (
                        <button
                          type="button"
                          onClick={() =>
                            askConfirm({
                              title: `Revoke key ${k.prefix}…?`,
                              body: `Immediately revokes ${k.name} belonging to ${k.userEmail}.`,
                              confirmLabel: "Revoke key",
                              destructive: true,
                              onConfirm: async () => {
                                await adminFetch(`/api/admin/api-keys/${k.id}/revoke`, {
                                  method: "POST",
                                });
                                notify(`Revoked key ${k.prefix}…`);
                                await load();
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1 text-[11px] text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <KeyRound className="h-3 w-3" /> Revoke
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── AUDIT LOG SECTION ─────────────────────────── */
export function AuditLogSection({ notify }: { notify: NotifyFn }) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    {
      id: string;
      actorEmail: string | null;
      actorRole: string | null;
      action: string;
      targetType: string | null;
      targetId: string | null;
      details: string;
      ipAddress: string | null;
      createdAt: string;
    }[]
  >([]);

  useEffect(() => {
    adminFetch<{ logs: typeof items }>("/api/admin/audit")
      .then((r) => setItems(r.logs))
      .catch((e) => notify(e instanceof Error ? e.message : "Failed to load audit log", "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div>
        <h1 className="text-xl font-semibold text-white">Audit Log</h1>
        <p className="text-xs text-zinc-400">
          Every privileged action and denied admin access attempt
        </p>
      </div>
      {loading ? (
        <SkeletonList rows={6} />
      ) : items.length === 0 ? (
        <EmptyState title="No audit events recorded yet" hint="Admin actions and access attempts will appear here." />
      ) : (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-white/[0.08] bg-[#111115]">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-white/[0.07] text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-3">Actor</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-3">Target</th>
                <th className="py-3 px-3">Details</th>
                <th className="py-3 px-4">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {items.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-zinc-200">
                    {l.actorEmail || "anonymous"}{" "}
                    <span className="text-[10px] text-zinc-500">({l.actorRole || "—"})</span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[#c4b5fd]">{l.action}</td>
                  <td className="py-3 px-3 font-mono text-zinc-400">
                    {l.targetType ? `${l.targetType}:${l.targetId}` : "—"}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-zinc-400 max-w-[260px] truncate">
                    {l.details}
                  </td>
                  <td className="py-3 px-4 font-mono text-zinc-500">{l.ipAddress || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── SETTINGS SECTION ─────────────────────────── */
export function SettingsSection({ notify }: { notify: NotifyFn }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    free_credits: "3",
    maintenance_banner: "",
    feature_text_rewriter: "true",
    feature_api_mcp: "true",
    plan_overrides: "{}",
  });

  useEffect(() => {
    adminFetch<{ settings: Record<string, string> }>("/api/admin/settings")
      .then((r) => setSettings((prev) => ({ ...prev, ...r.settings })))
      .catch((e) => notify(e instanceof Error ? e.message : "Failed to load settings", "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ settings }),
      });
      notify("Settings saved");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonList rows={4} />;

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="text-xs text-zinc-400">
          Global credits policy, maintenance banner, and feature toggles
        </p>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#111115] p-5 space-y-4">
        <div>
          <label className="text-xs font-medium text-zinc-300">Default Free Credits on Signup</label>
          <input
            type="number"
            min={0}
            value={settings.free_credits ?? "3"}
            onChange={(e) => setSettings((s) => ({ ...s, free_credits: e.target.value }))}
            className="mt-1.5 h-9 w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-300">Maintenance Banner (empty = hidden)</label>
          <input
            value={settings.maintenance_banner ?? ""}
            onChange={(e) => setSettings((s) => ({ ...s, maintenance_banner: e.target.value }))}
            placeholder="Optional notice shown to users..."
            className="mt-1.5 h-9 w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 text-sm text-white"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs text-zinc-200 cursor-pointer">
            <span>AI Text Rewriter enabled</span>
            <input
              type="checkbox"
              checked={settings.feature_text_rewriter !== "false"}
              onChange={(e) =>
                setSettings((s) => ({ ...s, feature_text_rewriter: e.target.checked ? "true" : "false" }))
              }
              className="accent-[#6c47ff]"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs text-zinc-200 cursor-pointer">
            <span>REST API &amp; MCP enabled</span>
            <input
              type="checkbox"
              checked={settings.feature_api_mcp !== "false"}
              onChange={(e) =>
                setSettings((s) => ({ ...s, feature_api_mcp: e.target.checked ? "true" : "false" }))
              }
              className="accent-[#6c47ff]"
            />
          </label>
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-300">Plan Overrides (JSON)</label>
          <textarea
            rows={3}
            value={settings.plan_overrides ?? "{}"}
            onChange={(e) => setSettings((s) => ({ ...s, plan_overrides: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 font-mono text-xs text-zinc-200"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#6c47ff] px-4 text-xs font-semibold text-white hover:bg-[#5a36e6] disabled:opacity-60 cursor-pointer"
        >
          <Check className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save settings"}
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────── CONFIRM DIALOG ─────────────────────────── */
export function AdminConfirmDialog({
  request,
  onClose,
  notify,
}: {
  request: ConfirmRequest | null;
  onClose: () => void;
  notify: NotifyFn;
}) {
  const [busy, setBusy] = useState(false);
  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              request.destructive ? "bg-red-500/15 text-red-400" : "bg-[#6c47ff]/20 text-[#c4b5fd]"
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">{request.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">{request.body}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await request.onConfirm();
                onClose();
              } catch (e) {
                notify(e instanceof Error ? e.message : "Action failed", "error");
              } finally {
                setBusy(false);
              }
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 ${
              request.destructive
                ? "bg-red-600 hover:bg-red-500"
                : "bg-[#6c47ff] hover:bg-[#5a36e6]"
            }`}
          >
            {busy ? "Working..." : request.confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
