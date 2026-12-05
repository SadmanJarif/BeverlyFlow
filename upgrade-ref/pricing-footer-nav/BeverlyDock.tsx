// REFERENCE ONLY. Adapt into src/web/components/Layout.tsx (keep existing auth/tools/admin logic).
// HeyDots-style bottom dock + upward mobile sheet. Brand = BeverlyFlow moon logo + name. CTA buttons use the owner's .btn-donate / .btn-gradient style.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BrandLogo } from "./BrandLogo";

const LINKS = [
  { to: "/tools", label: "Tools" },
  { to: "/pricing", label: "Pricing" },
  { to: "/api", label: "API" },
  { to: "/mcp", label: "MCP" },
  { to: "/docs", label: "Docs", external: true },
  { to: "/blog", label: "Blog" },
];

export function BeverlyDock({ signedIn, credits }: { signedIn: boolean; credits?: number }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current!;
    const focusables = () => Array.from(sheet.querySelectorAll<HTMLElement>("a,button"));
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); }
      if (e.key === "Tab") { // trap focus inside sheet + toggle button
        const f = [...focusables(), btnRef.current!];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center px-4 sm:bottom-5">
      {open && (
        <div ref={sheetRef} id="mobile-navigation-dialog" role="dialog" aria-modal="true" aria-label="Mobile navigation menu"
          className="pointer-events-auto mb-2.5 w-full max-w-[440px] overflow-hidden rounded-[24px] border border-white/10 bg-[#0c1018]/92 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl md:hidden">
          <div className="flex items-center justify-between px-4 pb-1 pt-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8d95a6]">Menu</p>
            <BrandLogo size="sm" />
          </div>
          <ul className="flex flex-col gap-0.5 px-1.5 pb-1.5">
            {LINKS.map((l, i) => (
              <li key={l.to}>
                <Link to={l.to} className="flex min-h-[52px] items-center gap-3 rounded-[16px] px-3 text-[#c5ccd8] transition-colors hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.05] font-mono text-[11px] text-[#9aa3b4]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[16px] tracking-[-0.01em]">{l.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-white/[0.06] p-2">
            <Link to={signedIn ? "/dashboard" : "/signup"} className="btn-gradient flex min-h-11 w-full items-center justify-center">
              {signedIn ? `Dashboard · ${credits ?? 0} cr` : "Try free"}
            </Link>
          </div>
        </div>
      )}
      <nav aria-label="Primary navigation"
        className="pointer-events-auto relative flex w-full max-w-[440px] items-center justify-between gap-2 rounded-full border border-white/10 bg-[#0c1018]/80 py-1.5 pl-4 pr-1.5 shadow-[0_18px_50px_-22px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl md:w-auto md:max-w-none md:gap-1 md:pl-2">
        <span aria-hidden className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#a78bfa]/80 to-transparent" />
        <Link to="/" aria-label="BeverlyFlow home" className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"><BrandLogo size="sm" /></Link>
        <div className="mx-1 hidden items-center md:flex">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] text-[#aeb6c4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]">{l.label}</Link>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Link to={signedIn ? "/dashboard" : "/signup"} className="btn-gradient !min-h-9 !py-1.5 !px-3.5 !text-[13px]">{signedIn ? "Dashboard" : "Try free"}</Link>
          <button ref={btnRef} type="button" aria-expanded={open} aria-controls="mobile-navigation-dialog" aria-haspopup="dialog" aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setOpen((v) => !v)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#edf0f5] hover:bg-white/[0.06] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden><path d={open ? "M4 4L14 14M14 4L4 14" : "M3.5 5.75H14.5M3.5 12.25H14.5"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
// Also: render a non-sticky top bar with the centred BrandLogo (HeyDots .aph-topbar). Desktop Sign in = text link before Try free; Tools = dropdown that opens UPWARD (bottom-full mb-3).
