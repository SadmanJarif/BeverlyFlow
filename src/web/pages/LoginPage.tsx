import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { BrandLogo } from "../components/BrandLogo";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";

const ringSizes = [300, 372, 452, 542, 644, 758, 884, 1000];

export function LoginPage({ variant = "login" }: { variant?: "login" | "signup" }) {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get("redirect_uri") || "/dashboard";
  const safeRedirect = rawRedirect.startsWith("/") ? rawRedirect : `/${rawRedirect}`;

  const portalRef = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);

  const [mode, setMode] = useState<"password" | "otp" | "verify_otp">("password");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const portal = portalRef.current;
    if (!portal) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    let targetX = 0;
    let targetY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const animate = () => {
      px += (targetX - px) * 0.05;
      py += (targetY - py) * 0.05;
      portal.style.setProperty("--tx", `${px * -14}px`);
      portal.style.setProperty("--ty", `${py * -10}px`);
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handlePointerMove);
    frame = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (me?.authenticated) {
    return <Navigate to={safeRedirect} replace />;
  }

  const isSignup = variant === "signup";

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const endpoint = isSignup ? "/api/auth/sign-up/email" : "/api/auth/sign-in/email";
      const payload = isSignup
        ? { name: name.trim() || email.split("@")[0], email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(json.message || json.error || (isSignup ? "Could not create account." : "Invalid email or password."));
      }
      await refresh();
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.sendEmailOtp(email.trim(), turnstileToken || undefined);
      setMode("verify_otp");
      setInfo(`We sent a 6-digit verification code to ${email.trim()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code.");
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
      setError(err instanceof Error ? err.message : "Invalid or expired code.");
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

  return (
    <div ref={portalRef} className={`floo-signin ${hovering ? "is-hovering" : ""}`}>
      <SeoHead
        title={isSignup ? "Create account | BeverlyFlow" : "Sign in | BeverlyFlow"}
        description="Sign in or create a free BeverlyFlow account with 3 free credits—no credit card required."
        path={isSignup ? "/signup" : "/login"}
      />

      {/* Portal Glow + Concentric Rings */}
      <div className="glow" />
      <svg className="rings" viewBox="0 0 2000 2000" aria-hidden="true">
        <defs>
          <linearGradient
            id="floo-arc-gradient"
            gradientUnits="userSpaceOnUse"
            x1="300"
            y1="300"
            x2="1700"
            y2="1700"
          >
            <stop stopColor="#02EEFF" />
            <stop offset=".55" stopColor="#6C47FF" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>

        <circle className="wave" cx="1000" cy="1000" r="300" />
        <circle className="wave wave-b" cx="1000" cy="1000" r="300" />

        {ringSizes.map((radius, index) => {
          const length = 9 + (index % 3) * 5;
          return (
            <React.Fragment key={radius}>
              <circle className="base" cx="1000" cy="1000" r={radius} />
              <circle
                className={`arc ${index % 2 ? "reverse" : ""}`}
                cx="1000"
                cy="1000"
                r={radius}
                pathLength={100}
                strokeDasharray={`${length} ${100 - length}`}
                style={
                  {
                    "--duration": `${38 + index * 12}s`,
                    animationDelay: `${-index * 7.3}s`,
                  } as React.CSSProperties
                }
              />
            </React.Fragment>
          );
        })}
      </svg>

      {/* Top Header */}
      <header className="top">
        <Link to="/" aria-label="BeverlyFlow Home">
          <BrandLogo size="sm" />
        </Link>
        <div className="join">
          <span>{isSignup ? "Already have an account?" : "New to BeverlyFlow?"}</span>
          <Link to={isSignup ? `/login?redirect_uri=${encodeURIComponent(safeRedirect)}` : `/signup?redirect_uri=${encodeURIComponent(safeRedirect)}`}>
            {isSignup ? "Sign in →" : "Create account →"}
          </Link>
        </div>
      </header>

      {/* Center Column */}
      <main className="col">
        <img
          src="/logo-128.png"
          srcSet="/logo-128.png 1x, /logo-256.png 2x"
          width={48}
          height={48}
          alt="BeverlyFlow"
          className="mark rise"
        />

        <h1 className="rise">
          {mode === "verify_otp"
            ? "Check your inbox."
            : mode === "otp"
              ? "Sign in with a code."
              : isSignup
                ? "Create your account."
                : "Welcome back."}
        </h1>
        <p className="sub rise">
          {isSignup
            ? "Start with 3 free credits—no credit card required."
            : "Clean AI metadata, corner marks, and invisible watermarks."}
        </p>

        {info && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200">
            {info}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        {mode === "password" ? (
          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3">
            {isSignup && (
              <label className="field rise">
                <User className="ic" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  autoComplete="name"
                />
              </label>
            )}

            <label className="field rise">
              <Mail className="ic" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                autoComplete="email"
              />
            </label>

            <label className="field rise">
              <Lock className="ic" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 8 characters)"
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="eye"
              >
                {showPassword ? <EyeOff className="ic" /> : <Eye className="ic" />}
              </button>
            </label>

            {!isSignup && (
              <button
                type="button"
                onClick={() => {
                  setMode("otp");
                  setError(null);
                }}
                className="forgot rise"
              >
                Forgot password? Use 6-digit email code
              </button>
            )}

            <button
              className="primary rise"
              type="submit"
              disabled={busy}
              onPointerEnter={() => setHovering(true)}
              onPointerLeave={() => setHovering(false)}
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSignup ? "Create free account" : "Sign in"}
            </button>
          </form>
        ) : mode === "otp" ? (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-3">
            <label className="field rise">
              <Mail className="ic" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                autoComplete="email"
              />
            </label>
            {me?.turnstileSiteKey && (
              <TurnstileWidget siteKey={me.turnstileSiteKey} onToken={setTurnstileToken} />
            )}
            <button className="primary rise" type="submit" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Send 6-digit code
            </button>
            <button
              type="button"
              onClick={() => setMode("password")}
              className="forgot"
            >
              Back to password sign-in
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-3">
            <label className="field field-active rise">
              <Lock className="ic" />
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit verification code"
              />
            </label>
            <button className="primary rise" type="submit" disabled={busy || otp.length < 6}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Verify &amp; continue
            </button>
            <button
              type="button"
              onClick={() => setMode("otp")}
              className="forgot"
            >
              Use a different email
            </button>
          </form>
        )}

        {me?.googleAuthEnabled && (
          <>
            <div className="or rise">
              <i />
              or
              <i />
            </div>
            <button className="soc rise" type="button" onClick={() => void handleGoogle()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.5Z" />
                <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2.1 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.1v2.7A10 10 0 0 0 12 22Z" />
                <path fill="#FBBC05" d="M6.5 13.9a6 6 0 0 1 0-3.8V7.4H3.1a10 10 0 0 0 0 9.2l3.4-2.7Z" />
                <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9A9.8 9.8 0 0 0 3.1 7.4l3.4 2.7A5.9 5.9 0 0 1 12 6Z" />
              </svg>
              Continue with Google
            </button>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="foot">
        <span>BeverlyFlow · Clean AI traces from your images</span>
        <nav>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </footer>
    </div>
  );
}
