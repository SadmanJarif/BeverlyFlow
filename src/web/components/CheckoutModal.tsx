import { useEffect, useRef } from "react";
import { ExternalLink, Loader2, ShieldCheck, X } from "lucide-react";
import { api } from "../lib/api";

interface CheckoutModalProps {
  checkoutUrl: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutModal({ checkoutUrl, onClose, onSuccess }: CheckoutModalProps) {
  const initialCreditsRef = useRef<number | null>(null);

  useEffect(() => {
    if (!checkoutUrl) {
      initialCreditsRef.current = null;
      return;
    }

    let cancelled = false;

    const checkCredits = async () => {
      try {
        const res = await api.getMe();
        if (cancelled || !res.authenticated) return;
        const credits = res.credits ?? 0;
        if (initialCreditsRef.current === null) {
          initialCreditsRef.current = credits;
        } else if (credits > initialCreditsRef.current) {
          onSuccess();
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    void checkCredits();
    const timer = window.setInterval(() => {
      void checkCredits();
    }, 4000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [checkoutUrl, onSuccess]);

  if (!checkoutUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="NOWPayments Checkout"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="relative flex w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e0b22] shadow-[0_32px_90px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-semibold text-white">Complete payment</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
            >
              Open in new tab
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close checkout"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-3 bg-[#090716]">
          <iframe
            src={checkoutUrl}
            title="NOWPayments Invoice"
            allow="payment"
            className="h-[540px] w-full rounded-xl border border-white/10 bg-white"
          />
        </div>

        <div className="flex items-center justify-center gap-2 border-t border-white/10 px-4 py-2.5 text-xs text-slate-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#a78bfa]" />
          <span>Waiting for payment confirmation… Credits refresh automatically.</span>
        </div>
      </div>
    </div>
  );
}
