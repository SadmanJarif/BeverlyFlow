import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  Gem,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BRAND } from "../../shared/config";
import { TOOLS_REGISTRY } from "../../shared/tools";
import { useAuth } from "../lib/auth-context";
import { BrandLogo } from "./BrandLogo";

export function Layout({ children }: { children: React.ReactNode }) {
  const { me, signOut } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const toolsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    setToolsOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const isStandalone =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  if (isStandalone) {
    return <>{children}</>;
  }

  const initial = (me?.user?.name || me?.user?.email || "U").charAt(0).toUpperCase();
  const zeroCredits = Boolean(me?.authenticated && me.credits <= 0);
  const isDarkPage =
    location.pathname === "/" ||
    location.pathname === "/tools" ||
    location.pathname.startsWith("/tools/") ||
    location.pathname === "/api";

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDarkPage ? "bg-[#050814] text-slate-100" : "bg-white text-[#0d0d0d]"
      }`}
    >
      {/* Floating Glass Pill Navbar */}
      <div className="sticky top-3 sm:top-4 z-40 px-3 sm:px-5 pointer-events-none">
        <header
          className={`pointer-events-auto mx-auto flex items-center justify-between rounded-full border transition-all duration-200 ${
            scrolled
              ? "max-w-4xl h-13 px-4 bg-[#070b18]/90 border-white/15 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.75)] backdrop-blur-xl"
              : "max-w-5xl h-14 px-5 bg-[#0a1024]/78 border-white/12 shadow-[0_10px_32px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          }`}
        >
          <Link
            to="/"
            aria-label="BeverlyFlow Home"
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e7aff]"
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 text-[13.5px] font-medium text-slate-300"
          >
            {/* Tools dropdown */}
            <div className="relative" ref={toolsRef}>
              <button
                type="button"
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                onClick={() => setToolsOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e7aff]"
              >
                Tools
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${toolsOpen ? "rotate-180" : ""}`}
                />
              </button>

              {toolsOpen && (
                <div
                  role="menu"
                  className="animate-cxl-pop absolute left-0 mt-3 w-[520px] rounded-2xl border border-white/12 bg-[#0a0f22]/98 p-3 shadow-2xl backdrop-blur-2xl"
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    {TOOLS_REGISTRY.map((t) => (
                      <Link
                        key={t.slug}
                        to={t.path}
                        role="menuitem"
                        className="flex flex-col rounded-xl p-2.5 hover:bg-white/[0.07] transition-colors"
                      >
                        <span className="flex items-center justify-between gap-2 text-[13px] font-semibold text-white">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Sparkles className="h-3.5 w-3.5 text-[#9e7aff] shrink-0" />
                            {t.name}
                          </span>
                          {t.status === "coming_soon" && (
                            <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-200">
                              Soon
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 text-[11.5px] text-slate-400 line-clamp-1">
                          {t.creditLabel}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between px-2">
                    <span className="text-[11px] text-slate-400">
                      PNG, JPG &amp; WebP up to 15 MB
                    </span>
                    <Link
                      to="/tools"
                      className="text-[12px] font-semibold text-[#a5b4fc] hover:text-white"
                    >
                      View all tools →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/pricing"
              className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition-colors"
            >
              Pricing
            </Link>
            <Link
              to="/api"
              className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition-colors"
            >
              API
            </Link>
            <Link
              to="/mcp"
              className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition-colors"
            >
              MCP
            </Link>
            <a
              href="/docs"
              className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition-colors"
            >
              Docs
            </a>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {me?.authenticated && me.user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard#subscription"
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition-colors ${
                    zeroCredits
                      ? "bg-red-500/20 text-red-200 border border-red-400/30"
                      : "bg-[#6c47ff]/25 text-[#c4b5fd] border border-[#9e7aff]/35"
                  }`}
                >
                  <Gem className="h-3.5 w-3.5" />
                  <span>{zeroCredits ? "0 credits" : `${me.credits} cr`}</span>
                </Link>

                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    aria-label="Account menu"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[12px] font-semibold text-white hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    {initial}
                  </button>

                  {menuOpen && (
                    <div className="animate-cxl-pop absolute right-0 mt-2.5 w-48 rounded-2xl border border-white/12 bg-[#0a0f22] p-1.5 shadow-2xl z-50 text-slate-200">
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium hover:bg-white/10"
                      >
                        <User className="h-4 w-4 text-slate-400" />
                        Dashboard &amp; API Keys
                      </Link>
                      {me.isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#c4b5fd] hover:bg-white/10"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Panel
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-red-300 hover:bg-red-500/15 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-slate-200 hover:text-white transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex h-9 items-center rounded-full bg-gradient-to-r from-[#6c47ff] to-[#3b82f6] px-4 text-[13px] font-semibold text-white shadow-md shadow-[#6c47ff]/30 hover:opacity-95 transition-opacity"
                >
                  Get started
                </Link>
              </div>
            )}

            {/* Mobile sheet trigger */}
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Sheet Menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col border-l border-white/10 bg-[#080d1d] p-5 text-slate-100 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <BrandLogo size="sm" />
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-1">
              <Link to="/tools" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                All Tools
              </Link>
              <Link to="/pricing" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10">
                Pricing
              </Link>
              <Link to="/api" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10">
                API
              </Link>
              <Link to="/mcp" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10">
                MCP Server
              </Link>
              <a href="/docs" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10">
                API Docs
              </a>
              <Link to="/blog" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10">
                Blog
              </Link>
              <Link to="/contact" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10">
                Contact
              </Link>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Image Tools
              </p>
              {TOOLS_REGISTRY.map((t) => (
                <Link
                  key={t.slug}
                  to={t.path}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-white/10"
                >
                  <span>{t.name}</span>
                  {t.status === "coming_soon" && (
                    <span className="text-[10px] text-amber-300">Soon</span>
                  )}
                </Link>
              ))}
            </div>

            {!me?.authenticated && (
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-2">
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 text-sm font-medium text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#6c47ff] text-sm font-semibold text-white"
                >
                  Get started free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Rich Multi-Column Dark Navy Footer */}
      <footer className="border-t border-white/10 bg-[#050814] text-slate-300">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-3 lg:col-span-2 space-y-3">
              <Link to="/" className="inline-block">
                <BrandLogo size="sm" />
              </Link>
              <p className="max-w-xs text-[13px] leading-relaxed text-slate-400">
                Inspect AI provenance, strip C2PA &amp; EXIF metadata, clean visible corner marks,
                and run diffusion passes on Cloudflare Workers AI.
              </p>
              <p className="text-[12px] text-slate-400">
                Support:{" "}
                <a
                  href={`mailto:${BRAND.supportEmail}`}
                  className="text-[#a5b4fc] hover:underline"
                >
                  {BRAND.supportEmail}
                </a>
              </p>
            </div>

            {/* Tools */}
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white">
                Tools
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
                <li><Link to="/tools/metadata-remover" className="hover:text-white">Metadata Remover</Link></li>
                <li><Link to="/tools/metadata-inspector" className="hover:text-white">Metadata Inspector</Link></li>
                <li><Link to="/tools/gemini-logo-remover" className="hover:text-white">Gemini Sparkle Remover</Link></li>
                <li><Link to="/tools/synthid-remover" className="hover:text-white">SynthID Remover</Link></li>
                <li><Link to="/tools/quality-report" className="hover:text-white">Quality Report (PSNR/SSIM)</Link></li>
              </ul>
            </div>

            {/* Product */}
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white">
                Product
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
                <li><Link to="/tools" className="hover:text-white">All Tools</Link></li>
                <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
                <li><Link to="/ai-text-rewriter" className="hover:text-white">AI Text Rewriter</Link></li>
                <li><Link to="/tools/batch" className="hover:text-white">Batch Cleaner (ZIP)</Link></li>
              </ul>
            </div>

            {/* Developers */}
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white">
                Developers
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
                <li><Link to="/api" className="hover:text-white">REST API</Link></li>
                <li><Link to="/mcp" className="hover:text-white">MCP Server</Link></li>
                <li><a href="/docs" className="hover:text-white">OpenAPI Docs</a></li>
                <li><Link to="/dashboard#api-keys" className="hover:text-white">API Keys</Link></li>
              </ul>
            </div>

            {/* Company & Legal */}
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white">
                Company &amp; Legal
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-slate-400">
                <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-white">Privacy</Link></li>
                <li><Link to="/refund-policy" className="hover:text-white">Refund</Link></li>
                <li><Link to="/cancellation-policy" className="hover:text-white">Cancellation</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-slate-500">
            <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
            <p>Not affiliated with Google or DeepMind.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
