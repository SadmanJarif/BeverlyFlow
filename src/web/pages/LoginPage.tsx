import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { BRAND } from "../../shared/config";
import { BrandLogo } from "../components/BrandLogo";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { AuthBrandPanel } from "../components/ui/pro-sign-in-animation";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";

import { sanitizeRedirect } from "../lib/safe-redirect";

export function LoginPage({ variant = "login" }: { variant?: "login" | "signup" | "forgot" }) {
  const { me, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const safeRedirect = sanitizeRedirect(searchParams.get("redirect_uri"));

  const [authMode, setAuthMode] = useState<"password" | "otp" | "verify_otp">("password");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    terms?: string;
  }>({});
  const [info, setInfo] = useState<string | null>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  // Brief pending state while /api/auth/me is in flight so form does not flash before redirect
  if (loading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#38bdf8]" aria-label="Loading session" />
      </div>
    );
  }

  if (me?.authenticated) {
    return <Navigate to={safeRedirect} replace />;
  }

  const isSignup = variant === "signup";
  const isForgot = variant === "forgot";
  const resendEnabled = Boolean(me?.resendEnabled);
  const googleEnabled = Boolean(me?.googleAuthEnabled);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const passwordStrength =
    password.length === 0
      ? null
      : password.length < 8
        ? { label: "Too short (minimum 8 characters)", color: "text-red-400", bars: 1 }
        : password.length >= 12 && /[A-Z]/.test(password) && /\d/.test(password)
          ? { label: "Strong password", color: "text-emerald-400", bars: 3 }
          : { label: "Good password (8+ characters)", color: "text-[#38bdf8]", bars: 2 };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const nextErr: typeof fieldErrors = {};
    if (isSignup && !name.trim()) nextErr.name = "Please enter your name.";
    if (!email.trim() || !validateEmail(email)) nextErr.email = "Enter a valid email address.";
    if (password.length < 8) nextErr.password = "Password must be at least 8 characters.";
    if (isSignup && !acceptedTerms) nextErr.terms = "Please agree to the Terms and Privacy Policy.";

    setFieldErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setBusy(true);
    try {
      const endpoint = isSignup ? "/api/auth/sign-up/email" : "/api/auth/sign-in/email";
      const payload = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(
          json.message ||
            json.error ||
            (isSignup ? "Could not create account." : "Invalid email or password.")
        );
      }
      if (isSignup) {
        const refCode = searchParams.get("ref")?.trim() || sessionStorage.getItem("bf_ref_code") || "";
        if (refCode) {
          await api.claimReferral(refCode).catch(() => {});
          try {
            sessionStorage.removeItem("bf_ref_code");
          } catch {
            // ignore
          }
        }
      }
      await refresh();
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!resendEnabled) {
      setError("Email code sign-in is currently unavailable. Please sign in with your password.");
      return;
    }
    if (!email.trim() || !validateEmail(email)) {
      setFieldErrors({ email: "Enter a valid email address." });
      return;
    }
    setFieldErrors({});
    setBusy(true);
    try {
      await api.sendEmailOtp(email.trim(), turnstileToken || undefined);
      setAuthMode("verify_otp");
      setResendCooldown(30);
      setInfo(`We sent a 6-digit code to ${email.trim()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification code.");
    } finally {
      setBusy(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split("");
      const next = [...otpDigits];
      chars.forEach((ch, idx) => {
        if (idx < 6) next[idx] = ch;
      });
      setOtpDigits(next);
      otpRefs.current[Math.min(chars.length, 5)]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length < 6) {
      setError("Please enter all 6 digits.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.verifyEmailOtp(email.trim(), code);
      await refresh();
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired verification code.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    try {
      await api.signInWithGoogle(safeRedirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in unavailable.");
    }
  };

  const switchQuery = safeRedirect !== "/dashboard" ? `?redirect_uri=${encodeURIComponent(safeRedirect)}` : "";

  return (
    <div className="relative min-h-screen w-full overflow-y-auto bg-transparent text-slate-100 grid grid-cols-1 lg:grid-cols-12">
      <SeoHead
        title={
          isForgot
            ? "Reset Password | BeverlyFlow"
            : isSignup
              ? "Create Account | BeverlyFlow"
              : "Sign in | BeverlyFlow"
        }
        description={
          isForgot
            ? "Reset your BeverlyFlow account password or contact support."
            : isSignup
              ? "Create a free BeverlyFlow account and get 3 free credits with no credit card required."
              : "Sign in to BeverlyFlow with email and password. Every new account starts with 3 free credits."
        }
        path={isForgot ? "/forgot-password" : isSignup ? "/signup" : "/login"}
      />

      {/* Skip link for keyboard accessibility */}
      <a
        href="#auth-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#3b82f6] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to sign-in form
      </a>

      {/* LEFT COLUMN: Header + Form + Footer */}
      <div className="lg:col-span-6 flex flex-col justify-between min-h-screen px-5 sm:px-8 lg:px-12 py-6">
        {/* Compact, collision-free responsive header */}
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 w-full max-w-[440px] mx-auto">
          <Link
            to="/"
            aria-label="BeverlyFlow Home"
            className="rounded-xl shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <BrandLogo size="sm" />
          </Link>

          <Link
            to={isSignup ? `/login${switchQuery}` : `/signup${switchQuery}`}
            className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            {isSignup ? "Sign in →" : "Create account →"}
          </Link>
        </header>

        {/* Form Column */}
        <main id="auth-main" className="w-full max-w-[420px] mx-auto my-8 space-y-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {isForgot
                ? "Reset your password"
                : authMode === "verify_otp"
                  ? "Enter your 6-digit code"
                  : isSignup
                    ? "Create your account"
                    : "Welcome back"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              {isForgot
                ? "Recover access to your BeverlyFlow account."
                : authMode === "verify_otp"
                  ? `Enter the 6-digit code sent to ${email}.`
                  : isSignup
                    ? "Start with 3 free credits—no credit card required."
                    : "Sign in with your email and password."}
            </p>
          </div>

          {/* Live status / error alerts */}
          {info && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100"
            >
              {info}
            </div>
          )}
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-100"
            >
              {error}
            </div>
          )}

          {isForgot ? (
            <div className="space-y-4 rounded-2xl border border-white/12 bg-white/[0.06] backdrop-blur-md p-5">
              {!resendEnabled ? (
                <>
                  <p className="text-sm leading-relaxed text-slate-200">
                    Automated password reset emails are currently unavailable on this deployment.
                    Please contact{" "}
                    <a
                      href={`mailto:${BRAND.supportEmail}?subject=BeverlyFlow%20Password%20Reset`}
                      className="font-semibold text-[#7dd3fc] underline hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded"
                    >
                      {BRAND.supportEmail}
                    </a>{" "}
                    from your account email and we will help you regain access.
                  </p>
                  <Link to="/login" className="btn-gradient w-full !text-[14px]">
                    Back to Sign in
                  </Link>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSendOtp(e);
                  }}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <label htmlFor="forgot-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                      Email address
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-md px-3.5 text-base text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-300">{fieldErrors.email}</p>
                    )}
                  </div>
                  <button type="submit" disabled={busy} className="btn-gradient w-full !text-[15px]">
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Send verification code
                  </button>
                </form>
              )}
            </div>
          ) : authMode === "verify_otp" ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  6-digit code
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      maxLength={6}
                      aria-label={`Digit ${i + 1}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !digit && i > 0) {
                          otpRefs.current[i - 1]?.focus();
                        }
                      }}
                      className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-md text-center font-mono text-lg font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                    />
                  ))}
                </div>
              </div>
              <button type="submit" disabled={busy} className="btn-gradient w-full !text-[15px]">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify &amp; sign in
              </button>
              <div className="flex items-center justify-between text-xs text-slate-300">
                <button
                  type="button"
                  disabled={resendCooldown > 0 || busy}
                  onClick={() => void handleSendOtp()}
                  className="min-h-[44px] px-1 text-[#7dd3fc] hover:text-white disabled:opacity-50 cursor-pointer"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("password")}
                  className="min-h-[44px] px-1 text-slate-300 hover:text-white cursor-pointer"
                >
                  Use password instead
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
              {isSignup && (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      aria-invalid={Boolean(fieldErrors.name)}
                      className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-md pl-10 pr-3.5 text-base text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                    />
                  </div>
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-red-300">{fieldErrors.name}</p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-md pl-10 pr-3.5 text-base text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-300">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-sm font-medium text-slate-200">
                    Password
                  </label>
                  {!isSignup && (
                    <Link
                      to="/forgot-password"
                      className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#7dd3fc] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 -my-2"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    aria-invalid={Boolean(fieldErrors.password)}
                    className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-md pl-10 pr-12 text-base text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-300">{fieldErrors.password}</p>
                )}
                {isSignup && passwordStrength && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((b) => (
                        <div
                          key={b}
                          className={`h-1 rounded-full ${
                            passwordStrength.bars >= b
                              ? b === 1
                                ? "bg-red-400"
                                : b === 2
                                  ? "bg-[#38bdf8]"
                                  : "bg-emerald-400"
                              : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`text-xs ${passwordStrength.color}`}>{passwordStrength.label}</p>
                  </div>
                )}
              </div>

              {isSignup && (
                <div>
                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      aria-invalid={Boolean(fieldErrors.terms)}
                      className="mt-0.5 h-4 w-4 rounded border-white/25 bg-white/[0.06] backdrop-blur-md accent-[#3b82f6]"
                    />
                    <span>
                      I agree to the{" "}
                      <Link to="/terms" className="text-[#7dd3fc] underline hover:text-white">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy-policy" className="text-[#7dd3fc] underline hover:text-white">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {fieldErrors.terms && (
                    <p className="mt-1 text-xs text-red-300">{fieldErrors.terms}</p>
                  )}
                </div>
              )}

              {me?.turnstileSiteKey && (
                <TurnstileWidget siteKey={me.turnstileSiteKey} onToken={setTurnstileToken} />
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-gradient w-full !text-[15px]"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSignup ? "Create free account" : "Sign in"}
              </button>

              {/* Optional OTP button ONLY when Resend is enabled */}
              {!isSignup && resendEnabled && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSendOtp()}
                  className="btn-gradient-ghost w-full"
                >
                  Sign in with 6-digit email code
                </button>
              )}

              {/* Optional Google button ONLY when Google OAuth is enabled */}
              {googleEnabled && (
                <>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="h-px flex-1 bg-white/10" />
                    <span>or</span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleGoogle()}
                    className="btn-gradient-ghost w-full"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.5Z" />
                      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2.1 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.1v2.7A10 10 0 0 0 12 22Z" />
                      <path fill="#FBBC05" d="M6.5 13.9a6 6 0 0 1 0-3.8V7.4H3.1a10 10 0 0 0 0 9.2l3.4-2.7Z" />
                      <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9A9.8 9.8 0 0 0 3.1 7.4l3.4 2.7A5.9 5.9 0 0 1 12 6Z" />
                    </svg>
                    Continue with Google
                  </button>
                </>
              )}
            </form>
          )}
        </main>

        {/* High-contrast AA footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 w-full max-w-[440px] mx-auto pt-4 border-t border-white/10 text-xs text-slate-300">
          <span>© {new Date().getFullYear()} {BRAND.name}</span>
          <nav aria-label="Legal" className="flex items-center gap-4">
            <Link to="/terms" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded">
              Terms
            </Link>
            <Link to="/privacy-policy" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded">
              Privacy
            </Link>
            <Link to="/contact" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded">
              Contact
            </Link>
          </nav>
        </footer>
      </div>

      {/* RIGHT COLUMN: Animated BeverlyFlow Brand Panel */}
      <div className="lg:col-span-6 p-4 pt-0 lg:p-0">
        <AuthBrandPanel />
      </div>
    </div>
  );
}
