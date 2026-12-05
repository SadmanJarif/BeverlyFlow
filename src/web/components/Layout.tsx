import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Coins, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { BRAND } from "../../shared/config";
import { useAuth } from "../lib/auth-context";
import { Button } from "./ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const { me, signOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: "/#tools", label: "Tools" },
    { to: "/pricing", label: "Pricing" },
    { to: "/#learn", label: "Learn" },
    { to: "/developers", label: "Developers" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0A] text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0A0A0A]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src="/favicon.svg"
              alt={BRAND.name}
              className="h-8 w-8 rounded-lg transition-transform group-hover:scale-105"
            />
            <span className="text-base font-bold tracking-tight text-white">
              Beverly<span className="text-[#3B82F6]">Flow</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return item.to.startsWith("/#") ? (
                <a
                  key={item.to}
                  href={item.to}
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="hidden md:flex items-center gap-2.5">
            {me?.authenticated && me.user ? (
              <>
                <Link
                  to="/dashboard/billing"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 transition-colors"
                >
                  <Coins className="h-3.5 w-3.5" />
                  {me.credits} credits
                </Link>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Link>
                </Button>
                {me.isAdmin && (
                  <Button variant="secondary" size="sm" asChild>
                    <Link to="/admin">
                      <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                      Admin
                    </Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  title="Sign out"
                  onClick={() => void signOut()}
                >
                  <LogOut className="h-4 w-4 text-zinc-400" />
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/login?mode=signup">Try free</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label="Toggle menu"
            className="md:hidden rounded-lg p-2 text-zinc-300 hover:bg-white/10"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0A0A0A] px-4 py-4 space-y-2">
            {navLinks.map((item) =>
              item.to.startsWith("/#") ? (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
                >
                  {item.label}
                </Link>
              )
            )}
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              {me?.authenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-lg bg-zinc-900 px-3 py-2.5 text-sm font-medium text-white"
                  >
                    <span>Dashboard</span>
                    <span className="text-blue-400 font-semibold">{me.credits} credits</span>
                  </Link>
                  {me.isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-zinc-900 px-3 py-2.5 text-sm font-medium text-blue-300"
                    >
                      Admin Console
                    </Link>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMobileOpen(false);
                      void signOut();
                    }}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
                    <Link to="/login">Sign in</Link>
                  </Button>
                  <Button asChild onClick={() => setMobileOpen(false)}>
                    <Link to="/login?mode=signup">Try free — 3 credits</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.07] bg-[#08080A] mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <img src="/favicon.svg" alt={BRAND.name} className="h-7 w-7 rounded-md" />
                <span className="text-base font-bold text-white">
                  Beverly<span className="text-[#3B82F6]">Flow</span>
                </span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-400">
                Scan AI images free, strip C2PA/EXIF/XMP metadata in your browser, erase visible
                corner logos, and run low-strength regeneration passes on Cloudflare.
              </p>
              <p className="text-[11px] text-zinc-500">{BRAND.honestDisclaimer}</p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">
                Tools
              </h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link to="/gemini-watermark-remover" className="hover:text-white transition-colors">
                    Gemini Watermark Remover
                  </Link>
                </li>
                <li>
                  <Link
                    to="/nano-banana-watermark-remover"
                    className="hover:text-white transition-colors"
                  >
                    Nano Banana Watermark Remover
                  </Link>
                </li>
                <li>
                  <Link to="/c2pa-metadata-remover" className="hover:text-white transition-colors">
                    C2PA Metadata Remover
                  </Link>
                </li>
                <li>
                  <Link
                    to="/ai-image-metadata-remover"
                    className="hover:text-white transition-colors"
                  >
                    AI Image Metadata Remover
                  </Link>
                </li>
                <li>
                  <Link to="/chatgpt-image-metadata" className="hover:text-white transition-colors">
                    ChatGPT Image Metadata
                  </Link>
                </li>
                <li>
                  <Link to="/ai-text-rewriter" className="hover:text-white transition-colors">
                    AI Text Rewriter
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">
                Product &amp; Developers
              </h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link to="/pricing" className="hover:text-white transition-colors">
                    Pricing &amp; Crypto Packs
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-white transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/developers" className="hover:text-white transition-colors">
                    Developers &amp; API (Coming Soon)
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact ({BRAND.supportEmail})
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">
                Legal
              </h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link to="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/refund" className="hover:text-white transition-colors">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link to="/acceptable-use" className="hover:text-white transition-colors">
                    Acceptable Use Policy
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
            <p>
              © {new Date().getFullYear()} {BRAND.name} ({BRAND.domain}) · Not affiliated with
              Google or OpenAI.
            </p>
            <p>Use only on content you own or have rights to process. Files auto-delete in 24h.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
