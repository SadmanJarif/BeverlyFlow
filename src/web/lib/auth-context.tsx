import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AuthMeResponse } from "../../shared/types";
import { api } from "./api";

interface AuthContextValue {
  me: AuthMeResponse | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  me: null,
  loading: true,
  refresh: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getMe();
      setMe(data);
    } catch {
      setMe({
        authenticated: false,
        user: null,
        plan: {
          id: "free",
          name: "Free",
          billingInterval: "monthly",
          status: "active",
          trialEndsAt: null,
        },
        credits: 0,
        dailyRefillGrantedToday: false,
        isPaidUser: false,
        isAdmin: false,
        paymentsEnabled: true,
        creemEnabled: false,
        nowPaymentsEnabled: true,
        turnstileSiteKey: "",
        googleAuthEnabled: false,
        resendEnabled: false,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await api.signOut();
    await refresh();
  }, [refresh]);

  return (
    <AuthContext.Provider value={{ me, loading, refresh, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
