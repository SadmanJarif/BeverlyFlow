import { useCallback, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  IconActivity,
  IconCreditCard,
  IconFileText,
  IconInbox,
  IconKey,
  IconLayoutDashboard,
  IconLogout,
  IconMenu2,
  IconRepeat,
  IconSettings,
  IconTag,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { hasPermission, type AdminPermission } from "../../../shared/rbac";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarNav,
  SidebarSection,
  SidebarToggle,
  useSidebar,
} from "../../components/ui/sidebar";
import { useAuth } from "../../lib/auth-context";
import type { AdminMePayload } from "../AdminPage";
import { AdminBento } from "./AdminBento";
import {
  AdminConfirmDialog,
  ApiKeysSection,
  AuditLogSection,
  CouponsSection,
  JobsSection,
  MessagesSection,
  PaymentsSection,
  SettingsSection,
  SubscriptionsSection,
  UsersSection,
  type ConfirmRequest,
} from "./AdminSections";

interface NavDef {
  id: string;
  path: string;
  label: string;
  perm: AdminPermission;
  icon: React.ReactNode;
  badgeKey?: "unreadMessages";
}

const NAV_ITEMS: NavDef[] = [
  { id: "overview", path: "/admin", label: "Overview", perm: "overview:read", icon: <IconLayoutDashboard size={17} /> },
  { id: "users", path: "/admin/users", label: "Users", perm: "users:read", icon: <IconUsers size={17} /> },
  { id: "payments", path: "/admin/payments", label: "Payments", perm: "payments:read", icon: <IconCreditCard size={17} /> },
  { id: "subscriptions", path: "/admin/subscriptions", label: "Subscriptions", perm: "subscriptions:read", icon: <IconRepeat size={17} /> },
  { id: "coupons", path: "/admin/coupons", label: "Coupons", perm: "coupons:read", icon: <IconTag size={17} /> },
  { id: "messages", path: "/admin/messages", label: "Messages", perm: "messages:read", icon: <IconInbox size={17} />, badgeKey: "unreadMessages" },
  { id: "jobs", path: "/admin/jobs", label: "Jobs", perm: "jobs:read", icon: <IconActivity size={17} /> },
  { id: "api-keys", path: "/admin/api-keys", label: "API Keys", perm: "apikeys:read", icon: <IconKey size={17} /> },
  { id: "audit", path: "/admin/audit", label: "Audit Log", perm: "audit:read", icon: <IconFileText size={17} /> },
  { id: "settings", path: "/admin/settings", label: "Settings", perm: "settings:read", icon: <IconSettings size={17} /> },
];

function BeverlyBrandMark() {
  const { collapsed } = useSidebar();
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5">
      <img
        src="/logo-128.png"
        srcSet="/logo-64.png 1x, /logo-128.png 2x"
        width={28}
        height={28}
        alt="BeverlyFlow"
        className="size-7 shrink-0 rounded-xl object-contain"
      />
      {!collapsed && (
        <span className="truncate text-[14px] font-semibold tracking-tight text-white">
          BeverlyFlow
        </span>
      )}
    </Link>
  );
}

function AdminUserFooter({
  user,
  onLogout,
}: {
  user: AdminMePayload["user"];
  onLogout: () => void;
}) {
  const { collapsed } = useSidebar();
  const initial = (user.name || user.email).charAt(0).toUpperCase();
  return (
    <div className={`flex w-full ${collapsed ? "flex-col items-center gap-2" : "items-center gap-2.5 min-w-0"}`}>
      {user.image ? (
        <img src={user.image} alt="" className="size-7 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#6c47ff]/25 text-xs font-semibold text-[#c4b5fd]">
          {initial}
        </span>
      )}
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[12.5px] font-medium text-white">
              {user.name || "Admin"}
            </span>
            <span className="rounded bg-[#6c47ff]/25 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase text-[#c4b5fd]">
              {user.role}
            </span>
          </div>
          <div className="truncate text-[11px] text-zinc-400">{user.email}</div>
        </div>
      )}
      <button
        type="button"
        title="Log out"
        aria-label="Log out"
        onClick={onLogout}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-rose-300 transition-colors cursor-pointer"
      >
        <IconLogout size={16} />
      </button>
    </div>
  );
}

export default function AdminApp({ initialMe }: { initialMe: AdminMePayload }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(initialMe.badges.unreadMessages);
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const handleLogout = useCallback(async () => {
    await signOut();
    navigate("/login", { replace: true });
  }, [signOut, navigate]);

  const notify = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 3400);
  }, []);

  const allowedNav = useMemo(
    () => NAV_ITEMS.filter((item) => hasPermission(initialMe.user.role, item.perm)),
    [initialMe.user.role]
  );

  const activeNav =
    allowedNav.find((item) =>
      item.path === "/admin"
        ? location.pathname === "/admin" || location.pathname === "/admin/"
        : location.pathname.startsWith(item.path)
    ) ?? allowedNav[0];

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const renderSection = () => {
    const role = initialMe.user.role;
    switch (activeNav?.id) {
      case "users":
        return <UsersSection actorRole={role} notify={notify} askConfirm={setConfirmReq} />;
      case "payments":
        return <PaymentsSection actorRole={role} notify={notify} askConfirm={setConfirmReq} />;
      case "subscriptions":
        return <SubscriptionsSection notify={notify} />;
      case "coupons":
        return <CouponsSection notify={notify} askConfirm={setConfirmReq} />;
      case "messages":
        return (
          <MessagesSection
            actorRole={role}
            notify={notify}
            askConfirm={setConfirmReq}
            onBadgeSync={setUnreadMessages}
          />
        );
      case "jobs":
        return <JobsSection actorRole={role} notify={notify} askConfirm={setConfirmReq} />;
      case "api-keys":
        return <ApiKeysSection actorRole={role} notify={notify} askConfirm={setConfirmReq} />;
      case "audit":
        return <AuditLogSection notify={notify} />;
      case "settings":
        return <SettingsSection notify={notify} />;
      default:
        return <AdminBento onBadgeSync={setUnreadMessages} />;
    }
  };

  return (
    <div
      className="dark relative min-h-screen w-full bg-transparent text-zinc-100 flex flex-col lg:flex-row"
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
      {/* Mobile / Tablet Top Bar (< 1024px) */}
      <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.1] bg-white/5 backdrop-blur-xl px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 cursor-pointer"
          >
            <IconMenu2 size={18} />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo-128.png" width={24} height={24} alt="BeverlyFlow" className="size-6 rounded-lg object-contain" />
            <span className="text-sm font-semibold text-white">BeverlyFlow Admin</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#6c47ff]/25 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#e9d5ff]">
            {initialMe.user.role}
          </span>
          <button
            type="button"
            title="Log out"
            aria-label="Log out"
            onClick={() => void handleLogout()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:text-rose-300 cursor-pointer"
          >
            <IconLogout size={16} />
          </button>
        </div>
      </header>

      {/* Mobile Off-Canvas Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-white/10 bg-white/[0.07] backdrop-blur-2xl p-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <img src="/logo-128.png" width={28} height={28} alt="BeverlyFlow" className="size-7 rounded-xl object-contain" />
                <span className="text-sm font-semibold text-white">BeverlyFlow</span>
              </div>
              <button
                type="button"
                aria-label="Close admin menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <IconX size={18} />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {allowedNav.map((item) => {
                const active = activeNav?.id === item.id;
                const badge = item.badgeKey === "unreadMessages" ? unreadMessages : 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.path)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[#6c47ff]/25 text-white border border-[#a78bfa]/40"
                        : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {item.label}
                    </span>
                    {badge > 0 && (
                      <span className="rounded-md bg-[#6c47ff] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-white/[0.08] pt-3 space-y-2.5">
              <div>
                <div className="text-xs font-medium text-white truncate">{initialMe.user.name}</div>
                <div className="text-[11px] text-zinc-400 truncate">{initialMe.user.email}</div>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <IconLogout size={15} />
                Log out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Sidebar (sidebar.tsx variant="collapsible") */}
      <div className="hidden lg:flex shrink-0 border-r border-white/[0.1] bg-white/[0.03] backdrop-blur-xl">
        <Sidebar variant="collapsible" className="h-screen sticky top-0 bg-transparent">
          <SidebarHeader>
            <BeverlyBrandMark />
            <SidebarToggle />
          </SidebarHeader>
          <SidebarNav>
            <SidebarSection label="Admin">
              {allowedNav.map((item) => {
                const badge = item.badgeKey === "unreadMessages" ? unreadMessages : 0;
                return (
                  <SidebarItem
                    key={item.id}
                    icon={item.icon}
                    active={activeNav?.id === item.id}
                    onClick={() => handleNavClick(item.path)}
                    badge={
                      badge > 0 ? (
                        <span className="rounded-md bg-[#6c47ff] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white tabular-nums">
                          {badge}
                        </span>
                      ) : undefined
                    }
                  >
                    {item.label}
                  </SidebarItem>
                );
              })}
            </SidebarSection>
          </SidebarNav>
          <SidebarFooter>
            <AdminUserFooter user={initialMe.user} onLogout={() => void handleLogout()} />
          </SidebarFooter>
        </Sidebar>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] mx-auto w-full">
        {renderSection()}
      </main>

      {/* Confirm Dialog */}
      <AdminConfirmDialog
        request={confirmReq}
        onClose={() => setConfirmReq(null)}
        notify={notify}
      />

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xl ${
            toast.type === "error"
              ? "border-red-500/40 bg-[#221114] text-red-200"
              : "border-emerald-500/40 bg-[#0f2118] text-emerald-200"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
