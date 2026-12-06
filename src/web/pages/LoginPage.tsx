import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { BRAND } from "../../shared/config";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { sanitizeRedirect } from "../lib/safe-redirect";

export interface LoginPageProps {
  variant?: "login" | "signup" | "forgot" | "reset";
}

function getPasswordStrength(pw: string): { label: string; color: string; width: string } {
  if (!pw) return { label: "", color: "bg-white/10", width: "w-0" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Weak — use 8+ characters", color: "bg-rose-400", width: "w-1/4" };
  if (score === 2) return { label: "Fair", color: "bg-amber-400", width: "w-2/4" };
  if (score === 3) return { label: "Good", color: "bg-sky-400", width: "w-3/4" };
  return { label: "Strong", color: "bg-emerald-400", width: "w-full" };
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function LoginPage({ variant = "login" }: LoginPageProps) {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const nextPath = sanitizeRedirect(params.get("next"));
  const resetSuccess = params.get("reset") === "success";
  const resetToken = params.get("token") || "";
  const resetErrorParam = params.get("error") || "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    resetSuccess ? "Password updated. Sign in with your new password." : null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (me?.authenticated && variant !== "reset") {
      navigate(nextPath, { replace: true });
    }
  }, [me?.authenticated, navigate, nextPath, variant]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const googleEnabled = Boolean(me?.googleAuthEnabled);
  const resendEnabled = Boolean(me?.resendEnabled);
  const turnstileSiteKey = me?.turnstileSiteKey || "";

  const handleGoogle = async () => {
    setError(null);
    if (!googleEnabled) {
      setToast("Google sign-in is not configured yet");
      return;
    }
    setBusy(true);
    try {
      await api.signInWithGoogle(`${window.location.origin}${nextPath}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in.");
      setBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      await api.signInWithPassword(email.trim(), password);
      await refresh();
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.trim() || password.length < 8) {
      setError("Use a valid email and a password of at least 8 characters.");
      return;
    }
    if (!agreeTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }
    setBusy(true);
    try {
      await api.signUpWithPassword(
        name.trim() || email.trim().split("@")[0] || "User",
        email.trim(),
        password,
        turnstileToken || undefined
      );
      await refresh();
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError("Enter your account email.");
      return;
    }
    setBusy(true);
    try {
      await api.requestPasswordReset(email.trim(), turnstileToken || undefined);
      setCooldown(30);
      setNotice(
        "If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset link.");
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!resetToken) {
      setError("Reset token is missing or invalid. Request a new reset link.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await api.resetPassword(password, resetToken);
      navigate("/login?reset=success", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "This reset link is invalid or expired. Please request a new one."
      );
    } finally {
      setBusy(false);
    }
  };

  const metaTitle =
    variant === "signup"
      ? `Create account | ${BRAND.name}`
      : variant === "forgot"
        ? `Reset password | ${BRAND.name}`
        : variant === "reset"
          ? `Set new password | ${BRAND.name}`
          : `Sign in | ${BRAND.name}`;

  const strength = getPasswordStrength(password);

  return (
    <div className="flex min-h-[calc(100dvh-140px)] flex-col items-center justify-center px-4 py-6 sm:py-10">
      <SeoHead
        title={metaTitle}
        description={`Sign in or manage your ${BRAND.name} account.`}
        path={location.pathname}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-violet-400/35 bg-[#120d29]/95 px-4 py-3 text-xs font-medium text-violet-100 shadow-2xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}

      <div className="w-full max-w-[430px] rounded-[24px] border border-white/15 bg-[#0e0b22]/80 p-6 sm:p-8 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl">
        {/* Heading */}
        <div className="text-center space-y-1.5 mb-6">
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white">
            {variant === "signup"
              ? "Create your account"
              : variant === "forgot"
                ? "Forgot password?"
                : variant === "reset"
                  ? "Set a new password"
                  : "Welcome back"}
          </h1>
          <p className="text-xs sm:text-[13.5px] text-slate-300">
            {variant === "signup"
              ? "Start with 3 free credits — no credit card required."
              : variant === "forgot"
                ? "Enter your email and we'll send you a reset link."
                : variant === "reset"
                  ? "Choose a strong new password for your account."
                  : `Sign in to your ${BRAND.name} workspace.`}
          </p>
        </div>

        {/* Banners */}
        {notice && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-950/60 px-3.5 py-3 text-xs text-emerald-100"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {(error || resetErrorParam) && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-950/60 px-3.5 py-3 text-xs text-rose-100"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>
              {error || "This reset link is invalid or has expired. Please request a new one."}
            </span>
          </div>
        )}

        {/* LOGIN & SIGNUP: Google first + divider */}
        {(variant === "login" || variant === "signup") && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogle()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.11] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-white/12" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                or
              </span>
              <span className="h-px flex-1 bg-white/12" />
            </div>
          </>
        )}

        {/* LOGIN FORM */}
        {variant === "login" && (
          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-200">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-xs font-medium text-slate-200">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#c4b5fd] hover:text-white"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-11 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(168,85,247,0.75)] hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sign in
            </button>

            <p className="pt-1 text-center text-xs text-slate-300">
              Don&apos;t have an account?{" "}
              <Link
                to={`/signup${location.search}`}
                className="font-semibold text-[#c4b5fd] hover:text-white"
              >
                Create one
              </Link>
            </p>
          </form>
        )}

        {/* SIGNUP FORM */}
        {variant === "signup" && (
          <form onSubmit={(e) => void handleSignup(e)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="block text-xs font-medium text-slate-200">
                Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-200">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-xs font-medium text-slate-200">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-11 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password && (
                <div className="space-y-1 pt-1">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full transition-all ${strength.color} ${strength.width}`} />
                  </div>
                  <p className="text-[11px] text-slate-300">{strength.label}</p>
                </div>
              )}
            </div>

            <label className="flex min-h-[44px] items-center gap-3 cursor-pointer text-xs text-slate-300">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="h-5 w-5 rounded border-white/20 bg-white/10 accent-[#6c47ff]"
              />
              <span>
                I agree to the{" "}
                <Link to="/terms" className="text-[#c4b5fd] underline hover:text-white">
                  Terms
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-[#c4b5fd] underline hover:text-white">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            {turnstileSiteKey && (
              <TurnstileWidget siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(168,85,247,0.75)] hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create account
            </button>

            <p className="pt-1 text-center text-xs text-slate-300">
              Already have an account?{" "}
              <Link
                to={`/login${location.search}`}
                className="font-semibold text-[#c4b5fd] hover:text-white"
              >
                Sign in
              </Link>
            </p>
          </form>
        )}

        {/* FORGOT PASSWORD FORM */}
        {variant === "forgot" && (
          <div className="space-y-4">
            {resendEnabled ? (
              <form onSubmit={(e) => void handleForgot(e)} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="forgot-email" className="block text-xs font-medium text-slate-200">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                    />
                  </div>
                </div>

                {turnstileSiteKey && (
                  <TurnstileWidget siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
                )}

                <button
                  type="submit"
                  disabled={busy || cooldown > 0}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(168,85,247,0.75)] hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Send reset link"}
                </button>
              </form>
            ) : (
              <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 text-center space-y-3">
                <p className="text-xs text-slate-200 leading-relaxed">
                  Automated password reset emails are currently unavailable. Contact our support
                  team and we&apos;ll help you regain access quickly.
                </p>
                <a
                  href={`mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(
                    `${BRAND.name} password reset request`
                  )}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                >
                  <Mail className="h-4 w-4" />
                  Email {BRAND.supportEmail}
                </a>
              </div>
            )}

            <p className="pt-1 text-center text-xs text-slate-300">
              Remembered your password?{" "}
              <Link to="/login" className="font-semibold text-[#c4b5fd] hover:text-white">
                Back to sign in
              </Link>
            </p>
          </div>
        )}

        {/* RESET PASSWORD FORM */}
        {variant === "reset" && (
          <div className="space-y-4">
            {!resetToken ? (
              <div className="rounded-xl border border-rose-400/35 bg-rose-950/50 p-4 text-center space-y-3">
                <p className="text-xs text-rose-100">
                  This password reset link is missing or invalid. Please request a fresh reset link.
                </p>
                <Link
                  to="/forgot-password"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Request a new reset link
                </Link>
              </div>
            ) : (
              <form onSubmit={(e) => void handleReset(e)} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="reset-pw" className="block text-xs font-medium text-slate-200">
                    New password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reset-pw"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-11 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="space-y-1 pt-1">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full transition-all ${strength.color} ${strength.width}`}
                        />
                      </div>
                      <p className="text-[11px] text-slate-300">{strength.label}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-confirm"
                    className="block text-xs font-medium text-slate-200"
                  >
                    Confirm new password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reset-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(168,85,247,0.75)] hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Update password
                </button>

                <p className="pt-1 text-center text-xs text-slate-300">
                  Link expired?{" "}
                  <Link
                    to="/forgot-password"
                    className="font-semibold text-[#c4b5fd] hover:text-white"
                  >
                    Request a new one
                  </Link>
                </p>
              </form>
            )}
          </div>
        )}

        {/* Footer legal links (min 44px touch target) */}
        <div className="mt-6 flex items-center justify-center gap-4 border-t border-white/10 pt-3 text-xs text-slate-400">
          <Link
            to="/terms"
            className="inline-flex min-h-[44px] items-center px-2 hover:text-white transition-colors"
          >
            Terms
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/privacy"
            className="inline-flex min-h-[44px] items-center px-2 hover:text-white transition-colors"
          >
            Privacy
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] items-center px-2 hover:text-white transition-colors"
          >
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
