import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { CheckCircle2, Loader2, Mail, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";

export function LoginPage() {
  const { me } = useAuth();
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (me?.authenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.sendMagicLink(email.trim(), turnstileToken || undefined);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send magic link.");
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
    <div className="bf-hero-radial mx-auto max-w-md px-4 py-16">
      <SeoHead
        title="Sign In — BeverlyFlow"
        description="Sign in to BeverlyFlow with Google or a passwordless email magic link. New accounts receive 5 free credits plus 1 free daily refill."
        path="/login"
      />

      <Card className="p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/15 border border-blue-500/30 text-blue-400">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">Sign in to BeverlyFlow</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-zinc-400">
            New accounts get <strong className="text-white">5 free credits</strong> +{" "}
            <strong className="text-white">1 free credit daily</strong>.
          </p>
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
            <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
              <div className="h-px flex-1 bg-white/10" />
              <span>or magic link</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>
          </>
        )}

        {sent ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center space-y-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto" />
            <p className="text-sm font-semibold text-white">Check your inbox</p>
            <p className="text-xs text-zinc-300">
              We sent a one-click sign-in link to <strong>{email}</strong>.
              {!me?.resendEnabled &&
                " (Local dev mode: check your Wrangler terminal output for the magic link URL.)"}
            </p>
          </div>
        ) : (
          <form onSubmit={handleMagicLink} className="space-y-4">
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
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              Send Magic Link
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-[11px] text-zinc-500">
          By signing in you agree to our Terms, Privacy Policy, and Acceptable Use Policy.
        </p>
      </Card>
    </div>
  );
}
