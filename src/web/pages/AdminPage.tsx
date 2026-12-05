import { lazy, Suspense, useEffect, useState } from "react";
import type { AdminPermission, UserRole } from "../../shared/rbac";
import { NotFoundPage } from "./NotFoundPage";

export interface AdminMePayload {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
  };
  permissions: AdminPermission[];
  badges: {
    unreadMessages: number;
  };
}

/**
 * Separate lazy chunk — NEVER fetched by the browser unless GET /api/admin/me confirms 200.
 */
const LazyAdminApp = lazy(() => import("./admin/AdminApp"));

export function AdminPage() {
  const [state, setState] = useState<"checking" | "allowed" | "denied">("checking");
  const [adminMe, setAdminMe] = useState<AdminMePayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { credentials: "include" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setState("denied");
          return;
        }
        const json = (await res.json()) as AdminMePayload;
        setAdminMe(json);
        setState("allowed");
      })
      .catch(() => {
        if (active) setState("denied");
      });
    return () => {
      active = false;
    };
  }, []);

  if (state === "denied") {
    return <NotFoundPage />;
  }

  if (state === "checking" || !adminMe) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#6c47ff] border-t-transparent" />
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-transparent flex items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#6c47ff] border-t-transparent" />
        </div>
      }
    >
      <LazyAdminApp initialMe={adminMe} />
    </Suspense>
  );
}
