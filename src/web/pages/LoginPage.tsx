import React, { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { BrandLogo } from "../components/BrandLogo";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";

export function LoginPage() {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get("redirect_uri") || "/dashboard";
  const safeRedirect = rawRedirect.startsWith("/") ? rawRedirect : `/${rawRedirect}`;

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (me?.authenticated) {
    return <Navigate to={safeRedirect} replace />;
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError("Please accept the terms & conditions to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.sendEmailOtp(email.trim(), turnstileToken || undefined);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification code.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.verifyEmailOtp(email.trim(), otp.trim());
      await refresh();
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired 6-digit code.");
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.sendEmailOtp(email.trim(), turnstileToken || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    if (!acceptedTerms) {
      setError("Please accept the terms & conditions to continue.");
      return;
    }
    setError(null);
    try {
      await api.signInWithGoogle(safeRedirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in unavailable.");
    }
  };

  return (
    <div className="bg-white py-14 sm:py-24">
      <SeoHead
        title="Sign in | BeverlyFlow"
        description="Sign in to BeverlyFlow with a 6-digit email verification code. Every new account receives 3 free credits."
        path="/login"
      />

      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left column: purple H1 + 3 checklist items (NO fake avatars) */}
        <div className="lg:col-span-6 space-y-6">
          <h1 className="text-[38px] sm:text-[48px] font-bold leading-[1.06] tracking-[-1.2px] text-[#6c47ff]">
            Clean AI watermarks &amp; metadata
          </h1>
          <p className="text-[16px] leading-relaxed text-[#6b6b73] max-w-md">
            Strip C2PA Content Credentials in your browser and run diffusion regeneration to
            disrupt SynthID-class watermarks.
          </p>

          <ul className="space-y-4 pt-2">
            <li className="flex items-start gap-3">
              <Check className="h-4 w-4 text-[#6c47ff] shrink-0 mt-1" />
              <div>
                <p className="text-[15px] font-semibold text-[#0f0a2e]">
                  3 free credits on signup
                </p>
                <p className="text-[13px] text-[#6b6b73]">
                  Start immediately with 3 free credits—no credit card required. Browser C2PA
                  stripping stays free.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="h-4 w-4 text-[#6c47ff] shrink-0 mt-1" />
              <div>
                <p className="text-[15px] font-semibold text-[#0f0a2e]">
                  Web, REST API &amp; MCP included
                </p>
                <p className="text-[13px] text-[#6b6b73]">
                  Clean up to 10 images in a batch or create bf_ API keys for Claude Code, Codex,
                  and Cursor.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="h-4 w-4 text-[#6c47ff] shrink-0 mt-1" />
              <div>
                <p className="text-[15px] font-semibold text-[#0f0a2e]">
                  Review before you save
                </p>
                <p className="text-[13px] text-[#6b6b73]">
                  Compare before/after with 2x zoom and preserve PNG output for PNG inputs.
                </p>
              </div>
            </li>
          </ul>
        </div>

        {/* Right column: white auth card matching shots/login_* and ui/login-otp.png */}
        <div className="lg:col-span-6">
          <div className="mx-auto max-w-[440px] rounded-2xl border border-[#ebebeb] bg-white p-7 sm:p-8 shadow-card-raised">
            <div className="flex justify-center mb-6">
              <BrandLogo size="md" />
            </div>

            {step === "email" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-semibold text-[#0f0a2e] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Type your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-[10px] border border-[#ebebeb] bg-white px-3.5 text-[14px] text-[#0d0d0d] placeholder:text-[#8a8a93] focus:border-[#6c47ff] focus:outline-none focus:ring-2 focus:ring-[#6c47ff]/15"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-[13px] text-[#0f0a2e] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="h-4 w-4 rounded border-[#ebebeb] accent-[#6c47ff]"
                  />
                  <span>
                    I accept the{" "}
                    <Link
                      to="/terms"
                      className="font-medium text-[#6c47ff] hover:underline"
                    >
                      terms &amp; conditions
                    </Link>
                  </span>
                </label>

                {me?.turnstileSiteKey && (
                  <div className="flex justify-center">
                    <TurnstileWidget siteKey={me.turnstileSiteKey} onToken={setTurnstileToken} />
                  </div>
                )}

                {error && (
                  <div className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy || !acceptedTerms}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] text-[14px] font-semibold text-white hover:bg-[#5a36e6] disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Continue with Email
                </button>

                {me?.googleAuthEnabled && (
                  <>
                    <div className="flex items-center gap-3 text-[12px] text-[#8a8a93]">
                      <div className="h-px flex-1 bg-[#ebebeb]" />
                      <span>or</span>
                      <div className="h-px flex-1 bg-[#ebebeb]" />
                    </div>
                    <button
                      type="button"
                      disabled={!acceptedTerms}
                      onClick={() => void handleGoogle()}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-[#ebebeb] bg-white text-[14px] font-semibold text-[#0d0d0d] hover:bg-[#faf9ff] disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                    >
                      Continue with Google
                    </button>
                  </>
                )}
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="rounded-[10px] border border-[#bbf7d0] bg-[#ecfdf3] px-3.5 py-3 text-[13px] text-[#15803d]">
                  We sent a 6-digit code to <strong>{email}</strong>. Enter it below to continue.
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#0f0a2e] mb-1.5">
                    Verification code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="h-11 w-full rounded-[10px] border border-[#6c47ff] bg-white px-3.5 font-mono text-[15px] tracking-widest text-[#0d0d0d] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#8a8a93] focus:outline-none focus:ring-2 focus:ring-[#6c47ff]/20"
                  />
                </div>

                {error && (
                  <div className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy || otp.length < 6}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] text-[14px] font-semibold text-white hover:bg-[#5a36e6] disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Verify and continue
                </button>

                <div className="flex items-center justify-between pt-1 text-[12px] font-medium text-[#6b6b73]">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleResend()}
                    className="hover:text-[#0d0d0d] cursor-pointer"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setOtp("");
                      setError(null);
                    }}
                    className="hover:text-[#0d0d0d] cursor-pointer"
                  >
                    Use another email
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
