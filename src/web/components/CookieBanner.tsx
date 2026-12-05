import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";

const COOKIE_CONSENT_KEY = "bf_cookie_consent_v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;

  const dismiss = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed bottom-20 md:bottom-24 right-4 z-40 max-w-sm rounded-2xl border border-white/15 bg-[#120e24]/92 p-4 text-xs text-slate-200 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-start gap-2.5">
        <Cookie className="h-4 w-4 text-[#c4b5fd] shrink-0 mt-0.5" />
        <div className="space-y-2.5">
          <p className="leading-relaxed">
            BeverlyFlow uses essential session cookies for authentication and preferences. Read our{" "}
            <Link to="/cookie-policy" className="text-[#c4b5fd] underline hover:text-white">
              Cookie Policy
            </Link>
            .
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dismiss("accepted")}
              className="btn-gradient rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => dismiss("essential")}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              Essential only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
