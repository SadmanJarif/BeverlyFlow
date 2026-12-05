import React, { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";

export function LoginPage() {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<"signin" | "signup" | "magic">(
    searchParams.get("mode") === "signup" ? "signup" : "signin"
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (me?.authenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "signup") {
        await api.signUpEmail(
          name.trim() || email.split("@")[0] || "Creator",
          email.trim(),
          password,
          turnstileToken || undefined
        );
        await refresh();
        navigate("/dashboard", { replace: true });
      } else if (mode === "signin") {
        await api.signInEmail(email.trim(), password);
        await refresh();
        navigate("/dashboard", { replace: true });
      } else {
        await api.sendMagicLink(email.trim(), turnstileToken || undefined);
        setMagicSent(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    try {
      await api.signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in unavailable.");
    }
  };

  return (
    <div className="bf-hero-radial mx-auto max-w-md px-4 py-14">
      <SeoHead
        title="Sign In — BeverlyFlow"
        description="Sign in or create a free BeverlyFlow account for 3 starter credits — no credit card required."
        path="/login"
      />

      <Card className="p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            {mode === "signup" ? "Create your free account" : "Sign in to BeverlyFlow"}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-zinc-400">
            Start with <strong className="text-white">3 free credits</strong> — no credit card
            needed.
          </p>
        </div>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-950 p-1 border border-white/8 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setMagicSent(false);
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "signin" ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
              setMagicSent(false);
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "signup" ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            Create Account
          </button>
        </div>

        {me?.googleAuthEnabled && (
          <>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => void handleGoogle()}
            >
              Continue with Google
            </Button>
            <div className="my-4 flex items-center gap-3 text-xs text-zinc-500">
              <div className="h-px flex-1 bg-white/10" />
              <span>or email</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>
          </>
        )}

        {magicSent ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center space-y-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto" />
            <p className="text-sm font-semibold text-white">Check your inbox</p>
            <p className="text-xs text-zinc-300">
              We sent a one-click sign-in link to <strong>{email}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Name</label>
                <Input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Email address</label>
              <Input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== "magic" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Password {mode === "signup" ? "(min 8 characters)" : ""}
                </label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            {me?.turnstileSiteKey && (
              <div className="flex justify-center">
                <TurnstileWidget siteKey={me.turnstileSiteKey} onToken={setTurnstileToken} />
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "magic" ? (
                <Mail className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {mode === "signup"
                ? "Create Account (3 Free Credits)"
                : mode === "magic"
                  ? "Send Magic Link"
                  : "Sign In"}
            </Button>

            {me?.resendEnabled && (
              <button
                type="button"
                onClick={() => setMode(mode === "magic" ? "signin" : "magic")}
                className="w-full text-center text-xs text-blue-400 hover:underline cursor-pointer"
              >
                {mode === "magic" ? "Use email & password instead" : "Sign in with email magic link"}
              </button>
            )}
          </form>
        )}

        <p className="mt-6 text-center text-[11px] text-zinc-500">
          By continuing you agree to our Terms, Privacy, Refund, and Acceptable Use policies.
        </p>
      </Card>
    </div>
  );
}
