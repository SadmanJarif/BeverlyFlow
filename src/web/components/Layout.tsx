import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronUp,
  Gem,
  LogOut,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { BRAND, SOCIALS } from "../../shared/config";
import { TOOLS_REGISTRY } from "../../shared/tools";
import { useAuth } from "../lib/auth-context";
import { BrandLogo } from "./BrandLogo";
import ShaderBackground from "./ShaderBackground";

const DOCK_LINKS = [
  { to: "/pricing", label: "Pricing" },
  { to: "/developers", label: "API" },
  { to: "/mcp", label: "MCP" },
  { to: "/docs", label: "Docs", external: true },
  { to: "/blog", label: "Blog" },
] as const;

const MOBILE_LINKS = [
  { to: "/tools", label: "Tools" },
  { to: "/pricing", label: "Pricing" },
  { to: "/developers", label: "API" },
  { to: "/mcp", label: "MCP" },
  { to: "/docs", label: "Docs", external: true },
  { to: "/blog", label: "Blog" },
] as const;

const FOOTER_COLS = [
  {
    h: "Product",
    links: [
      { label: "Tools", to: "/tools" },
      { label: "Pricing", to: "/pricing" },
      { label: "Dashboard", to: "/dashboard" },
    ],
  },
  {
    h: "Developers",
    links: [
      { label: "REST API", to: "/developers" },
      { label: "MCP", to: "/mcp" },
      { label: "Docs", to: "/docs", external: true },
      { label: "API keys", to: "/dashboard#api-keys" },
      { label: "Blog", to: "/blog" },
    ],
  },
  {
    h: "Legal",
    links: [
      { label: "Terms", to: "/terms" },
      { label: "Privacy", to: "/privacy-policy" },
      { label: "Refunds", to: "/refund-policy" },
      { label: "Cancellation", to: "/cancellation-policy" },
      { label: "Contact", to: "/contact" },
    ],
  },
] as const;

const footerLinkCls =
  "group inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] text-[13.5px] text-[#a9b7d0] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded";

export function Layout({ children }: { children: React.ReactNode }) {
  const { me, signOut } = useAuth();
  const location = useLocation();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const mobileBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileSheetRef = useRef<HTMLDivElement | null>(null);

  // Close menus on outside click
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (toolsRef.current && !toolsRef.current.contains(target)) {
        setToolsOpen(false);
      }
      if (
        mobileOpen &&
        mobileSheetRef.current &&
        !mobileSheetRef.current.contains(target) &&
        mobileBtnRef.current &&
        !mobileBtnRef.current.contains(target)
      ) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [mobileOpen]);

  // Close menus on route change
  useEffect(() => {
    setToolsOpen(false);
    setMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  // Keyboard trap + Escape for upward mobile sheet
  useEffect(() => {
    if (!mobileOpen) return;
    const sheet = mobileSheetRef.current;
    if (!sheet) return;
    const getFocusables = () =>
      Array.from(sheet.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    getFocusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        mobileBtnRef.current?.focus();
        return;
      }
      if (e.key === "Tab") {
        const list = [...getFocusables(), ...(mobileBtnRef.current ? [mobileBtnRef.current] : [])];
        if (!list.length) return;
        const idx = list.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && idx <= 0) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && idx === list.length - 1) {
          e.preventDefault();
          list[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Escape closes desktop dropdowns
  useEffect(() => {
    if (!toolsOpen && !menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolsOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toolsOpen, menuOpen]);

  const isStandalone =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  if (isStandalone) {
    return <>{children}</>;
  }

  const initial = (me?.user?.name || me?.user?.email || "U").charAt(0).toUpperCase();
  const isLightInnerPage =
    location.pathname === "/pricing" ||
    location.pathname === "/mcp" ||
    location.pathname === "/blog" ||
    location.pathname.startsWith("/blog/") ||
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/dashboard/");

  return (
    <div
      className={`relative min-h-screen flex flex-col bg-[#0a0d14] ${
        isLightInnerPage ? "text-[#0d0d0d]" : "text-[#edf0f5]"
      }`}
    >
      {/* Skip link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0c1018] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:ring-2 focus:ring-[#38bdf8]"
      >
        Skip to content
      </a>

      {/* Site-wide fixed HeyDots CSS void (#000 -> #0523cc -> #0c38ff) */}
      <ShaderBackground variant="void" mode="fixed" />

      {/* Non-sticky centred top bar (HeyDots .aph-topbar) */}
      <header
        className="relative z-20 mx-auto flex w-full max-w-[1200px] items-center justify-center px-4"
        style={{ paddingTop: "clamp(1rem, 2.4vh, 1.85rem)", paddingBottom: "0.75rem" }}
      >
        <Link
          to="/"
          aria-label="BeverlyFlow home"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
        >
          <BrandLogo size="sm" />
        </Link>
      </header>

      {/* Main Content */}
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>

      {/* HeyDots-style Single Rounded Glass Card Footer (pb-24 md:pb-28 clears the bottom dock) */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 pb-24 pt-6 sm:px-5 md:pb-28">
        <footer
          id="footer"
          className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.18] bg-[#0b0d14] text-[#edf0f5] shadow-[0_30px_90px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.16)] sm:rounded-[28px]"
        >
          {/* 1px top highlight hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 35%, rgba(186,230,253,0.65) 50%, rgba(255,255,255,0.55) 65%, rgba(255,255,255,0) 100%)",
            }}
          />

          {/* Layered radial backgrounds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(75% 45% at 50% 0%, rgba(255,255,255,0.067), transparent 65%), radial-gradient(50% 42% at 88% 100%, rgba(167,139,250,0.09), transparent 62%), radial-gradient(50% 42% at 12% 100%, rgba(56,189,248,0.08), transparent 62%), linear-gradient(#131622 0%, #0c0e16 52%, #08090e 100%)",
            }}
          />

          {/* Faint dot grid at bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-52 opacity-15"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)",
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)",
            }}
          />

          {/* Main footer grid */}
          <div className="relative z-10 grid grid-cols-1 items-start gap-9 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
            {/* Brand column */}
            <div className="flex flex-col items-start lg:col-span-5">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/"
                  aria-label="BeverlyFlow home"
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                >
                  <BrandLogo size="md" />
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#e2e8f0]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399]" />
                  All systems operational
                </span>
              </div>

              <p className="mt-3.5 max-w-[380px] text-[14.5px] leading-[1.65] text-[#a1aab8]">
                {BRAND.tagline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  to={me?.authenticated ? "/dashboard" : "/signup"}
                  className="btn-gradient inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-[13px] font-semibold text-white"
                >
                  {me?.authenticated ? "Open dashboard" : "Try free"}
                </Link>
                <a
                  href={`mailto:${BRAND.supportEmail}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.07] px-4 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:border-white/[0.28] hover:bg-white/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] motion-reduce:hover:translate-y-0"
                >
                  Email support
                </a>
              </div>

              {SOCIALS.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {SOCIALS.map((s) => (
                    <a
                      key={s.href}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className={footerLinkCls}
                    >
                      <span>{s.label}</span>
                      <span aria-hidden="true" className="text-[#38bdf8] text-xs">
                        ↗
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Link columns */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-7">
              {FOOTER_COLS.map((c, i) => (
                <nav
                  key={c.h}
                  aria-label={`Footer ${c.h}`}
                  className={i ? "sm:border-l sm:border-white/[0.07] sm:pl-6" : ""}
                >
                  <h3 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#94a3b8]">
                    {c.h}
                  </h3>
                  <ul className="flex flex-col gap-1">
                    {c.links.map((item) => (
                      <li key={item.to}>
                        {"external" in item && item.external ? (
                          <a href={item.to} className={footerLinkCls}>
                            <span className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0">
                              {item.label}
                            </span>
                            <span aria-hidden="true" className="text-[#38bdf8] text-xs">
                              ↗
                            </span>
                          </a>
                        ) : (
                          <Link to={item.to} className={footerLinkCls}>
                            <span className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0">
                              {item.label}
                            </span>
                          </Link>
                        )}
                      </li>
                    ))}
                    {c.h === "Legal" && me?.isAdmin && (
                      <li>
                        <Link to="/admin" className={footerLinkCls}>
                          <span className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0">
                            Admin
                          </span>
                        </Link>
                      </li>
                    )}
                  </ul>
                </nav>
              ))}
            </div>
          </div>

          {/* Ghost BeverlyFlow wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-[2] flex select-none justify-center overflow-hidden px-4 pb-1 pt-2 sm:pt-4"
          >
            <p
              className="whitespace-nowrap font-semibold leading-[1.08] tracking-tight"
              style={{
                fontSize: "clamp(3.2rem, 13.5vw, 8.25rem)",
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.22) 0%, rgba(226,232,240,0.11) 56%, rgba(255,255,255,0.02) 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              BeverlyFlow
            </p>
          </div>

          {/* Bottom bar */}
          <div className="relative z-10 mx-6 flex flex-col items-center justify-between gap-3 border-t border-white/[0.09] py-4 text-[12px] sm:mx-10 sm:flex-row sm:py-5 lg:mx-12">
            <p className="font-medium text-[#cbd5e1] text-center sm:text-left">
              © {new Date().getFullYear()} {BRAND.name}. Not affiliated with Google or DeepMind.
            </p>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-[#94a3b8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
                BEVERLYFLOW.XYZ
              </span>
              <button
                type="button"
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                      ? "auto"
                      : "smooth",
                  })
                }
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-white/[0.14] bg-white/[0.05] px-2.5 py-1 text-[11.5px] font-medium text-[#e2e8f0] hover:bg-white/[0.12] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                Top <span aria-hidden="true">↑</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating Bottom Dock Pill + Upward Mobile Sheet */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center px-4 sm:bottom-5">
        {/* Upward Mobile Sheet */}
        {mobileOpen && (
          <div
            ref={mobileSheetRef}
            id="mobile-navigation-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="pointer-events-auto mb-2.5 w-full max-w-[440px] overflow-hidden rounded-[24px] border border-white/10 bg-[#0c1018]/92 text-[#edf0f5] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl md:hidden"
          >
            <div className="flex items-center justify-between px-4 pb-1 pt-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8d95a6]">
                Menu
              </p>
              <BrandLogo size="sm" />
            </div>

            <ul className="flex flex-col gap-0.5 px-1.5 pb-1.5">
              {MOBILE_LINKS.map((l, i) => (
                <li key={l.to}>
                  {"external" in l && l.external ? (
                    <a
                      href={l.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[52px] items-center gap-3 rounded-[16px] px-3 text-[#c5ccd8] transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.05] font-mono text-[11px] text-[#9aa3b4]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[16px] tracking-[-0.01em]">{l.label}</span>
                    </a>
                  ) : (
                    <Link
                      to={l.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[52px] items-center gap-3 rounded-[16px] px-3 text-[#c5ccd8] transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.05] font-mono text-[11px] text-[#9aa3b4]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[16px] tracking-[-0.01em]">{l.label}</span>
                    </Link>
                  )}
                </li>
              ))}
              {me?.isAdmin && (
                <li>
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[52px] items-center gap-3 rounded-[16px] px-3 text-[#c4b5fd] transition-colors hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#6c47ff]/20 font-mono text-[11px] text-[#c4b5fd]">
                      AD
                    </span>
                    <span className="text-[16px] tracking-[-0.01em]">Admin Panel</span>
                  </Link>
                </li>
              )}
            </ul>

            <div className="border-t border-white/[0.06] p-2 flex flex-col gap-1.5">
              {me?.authenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-gradient flex min-h-[44px] w-full items-center justify-center rounded-xl text-sm font-semibold text-white"
                  >
                    Dashboard · {me.credits} cr
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void signOut();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="btn-gradient flex min-h-[44px] w-full items-center justify-center rounded-xl text-sm font-semibold text-white"
                  >
                    Try free
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-xl text-sm font-medium text-[#aeb6c4] hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        )}

        {/* Floating Dock Pill */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto relative flex w-full max-w-[440px] items-center justify-between gap-2 rounded-full border border-white/10 bg-[#0c1018]/80 py-1.5 pl-4 pr-1.5 text-[#edf0f5] shadow-[0_18px_50px_-22px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl md:w-auto md:max-w-none md:gap-1 md:pl-2"
        >
          {/* Violet top hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#a78bfa]/80 to-transparent"
          />

          {/* Moon logo */}
          <Link
            to="/"
            aria-label="BeverlyFlow home"
            className="rounded-full shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Desktop Links */}
          <div className="mx-1 hidden items-center md:flex">
            {/* Tools upward dropdown */}
            <div className="relative" ref={toolsRef}>
              <button
                type="button"
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                onClick={() => setToolsOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-[13px] text-[#aeb6c4] transition-colors hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                Tools
                <ChevronUp
                  className={`h-3.5 w-3.5 transition-transform ${toolsOpen ? "rotate-180" : ""}`}
                />
              </button>

              {toolsOpen && (
                <div
                  role="menu"
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-[560px] rounded-2xl border border-white/15 bg-[#0a0f1f]/96 p-3 shadow-2xl backdrop-blur-2xl"
                >
                  <div className="mb-2 flex items-center justify-between px-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                      BeverlyFlow Tool Suite
                    </span>
                    <Link
                      to="/tools"
                      onClick={() => setToolsOpen(false)}
                      className="text-[11px] font-semibold text-[#a5b4fc] hover:underline"
                    >
                      All 10 tools →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TOOLS_REGISTRY.map((t) => (
                      <Link
                        key={t.slug}
                        to={t.path}
                        role="menuitem"
                        onClick={() => setToolsOpen(false)}
                        className="flex items-start justify-between gap-2 rounded-xl px-3 py-2 hover:bg-white/[0.07] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                      >
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-white truncate">
                            {t.name}
                          </div>
                          <div className="text-[11px] text-slate-400 line-clamp-1">
                            {t.shortDesc}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            t.status === "coming_soon"
                              ? "bg-amber-500/15 text-amber-300"
                              : t.credits === 0
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-[#6c47ff]/25 text-[#c4b5fd]"
                          }`}
                        >
                          {t.creditLabel}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {DOCK_LINKS.map((l) =>
              "external" in l && l.external ? (
                <a
                  key={l.to}
                  href={l.to}
                  className="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] text-[#aeb6c4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  key={l.to}
                  to={l.to}
                  className="inline-flex h-9 items-center rounded-full px-3.5 text-[13px] text-[#aeb6c4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                >
                  {l.label}
                </Link>
              ),
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {me?.authenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="btn-gradient !min-h-9 !py-1.5 !px-3.5 !text-[13px] inline-flex items-center gap-1.5 rounded-full font-semibold text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Dashboard · {me.credits} cr</span>
                  <span className="sm:hidden">{me.credits} cr</span>
                </Link>

                {/* Desktop account menu (opens upward) */}
                <div className="relative hidden md:block" ref={menuRef}>
                  <button
                    type="button"
                    aria-label="Account menu"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[12px] font-semibold text-white hover:bg-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                  >
                    {initial}
                  </button>
                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute bottom-full right-0 mb-3 w-56 rounded-2xl border border-white/15 bg-[#0a0f1f]/96 p-1.5 shadow-2xl backdrop-blur-2xl"
                    >
                      <div className="px-3 py-2 border-b border-white/10">
                        <div className="text-[12.5px] font-semibold text-white truncate">
                          {me.user?.name || "Account"}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{me.user?.email}</div>
                      </div>
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-slate-200 hover:bg-white/10"
                      >
                        <User className="h-3.5 w-3.5 text-slate-400" /> Dashboard
                      </Link>
                      <Link
                        to="/pricing"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-slate-200 hover:bg-white/10"
                      >
                        <Gem className="h-3.5 w-3.5 text-slate-400" /> Plans &amp; Credits
                      </Link>
                      {me.isAdmin && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#c4b5fd] hover:bg-[#6c47ff]/20"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Admin Panel
                        </Link>
                      )}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden md:inline-flex h-9 items-center rounded-full px-3 text-[13px] font-medium text-[#aeb6c4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="btn-gradient !min-h-9 !py-1.5 !px-3.5 !text-[13px] inline-flex items-center rounded-full font-semibold text-white"
                >
                  Try free
                </Link>
              </>
            )}

            {/* Mobile 40px round hamburger */}
            <button
              ref={mobileBtnRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-dialog"
              aria-haspopup="dialog"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#edf0f5] hover:bg-white/[0.06] md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d={mobileOpen ? "M4 4L14 14M14 4L4 14" : "M3.5 5.75H14.5M3.5 12.25H14.5"}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
