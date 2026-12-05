import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Gem, LogOut, ShieldCheck, User } from "lucide-react";
import { BRAND } from "../../shared/config";
import { useAuth } from "../lib/auth-context";
import { BrandLogo } from "./BrandLogo";

/** Three tiny circular tool marks for the "MCP & API" header pill (Claude / Codex / Cursor style) */
function McpMiniIcons() {
  return (
    <span className="inline-flex items-center -space-x-1">
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#d97757] text-[9px] font-bold text-white ring-1 ring-white">
        ✦
      </span>
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#111111] text-[8px] font-bold text-white ring-1 ring-white">
        ◎
      </span>
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#2b2b30] text-[8px] font-bold text-white ring-1 ring-white">
        ▸
      </span>
    </span>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { me, signOut } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const initial = (me?.user?.name || me?.user?.email || "U").charAt(0).toUpperCase();
  const zeroCredits = Boolean(me?.authenticated && me.credits <= 0);

  if (location.pathname === "/login" || location.pathname === "/admin" || location.pathname.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0d0d0d]">
      {/* Exact 56/64px light header, bottom border #ebebeb, not sticky-blurred */}
      <header className="w-full h-14 sm:h-16 bg-white border-b border-[#ebebeb]">
        <div className="mx-auto flex h-full max-w-[1152px] items-center justify-between px-4 sm:px-6">
          <Link to="/" className="ui-focus rounded-lg">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-5">
            <nav className="hidden sm:flex items-center gap-5 text-[14px] font-medium text-[#6b6b73]">
              <Link
                to="/blog"
                className={`hover:text-[#0d0d0d] transition-colors ${
                  location.pathname.startsWith("/blog") ? "text-[#0d0d0d]" : ""
                }`}
              >
                Blog
              </Link>
              <Link
                to="/pricing"
                className={`hover:text-[#0d0d0d] transition-colors ${
                  location.pathname === "/pricing" ? "text-[#0d0d0d]" : ""
                }`}
              >
                Pricing
              </Link>
              <Link
                to="/mcp"
                className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[#ebebeb] bg-[#faf9ff] pl-2 pr-3 text-[13px] font-semibold text-[#6c47ff] transition-colors hover:border-[#e7e1ff] hover:bg-[#f2efff]"
              >
                <McpMiniIcons />
                <span>MCP &amp; API</span>
              </Link>
            </nav>

            {me?.authenticated && me.user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/dashboard#subscription"
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition-colors ${
                    zeroCredits
                      ? "bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]"
                      : "bg-[#f2efff] text-[#6c47ff] border border-[#e7e1ff]"
                  }`}
                >
                  <Gem className="h-3.5 w-3.5" />
                  <span>{zeroCredits ? "No credits" : `${me.credits} credits`}</span>
                </Link>

                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    aria-label="Account menu"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ebebeb] text-[13px] font-semibold text-[#0d0d0d] hover:bg-[#e2e2e6] transition-colors cursor-pointer ui-focus"
                  >
                    {initial}
                  </button>

                  {menuOpen && (
                    <div className="animate-cxl-pop absolute right-0 mt-2 w-44 rounded-xl border border-[#ebebeb] bg-white p-1.5 shadow-lg z-50">
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#0d0d0d] hover:bg-[#faf9ff]"
                      >
                        <User className="h-4 w-4 text-[#6b6b73]" />
                        Account
                      </Link>
                      {me.isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#6c47ff] hover:bg-[#faf9ff]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#0d0d0d] hover:bg-[#faf9ff] cursor-pointer"
                      >
                        <LogOut className="h-4 w-4 text-[#6b6b73]" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-9 items-center justify-center rounded-[10px] bg-[#6c47ff] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#5a36e6] ui-focus"
              >
                Sign up
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* 4-column footer + brand block */}
      <footer className="border-t border-[#ebebeb] bg-white">
        <div className="mx-auto max-w-[1152px] px-4 sm:px-6 py-14">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-8">
            <div className="col-span-2 sm:col-span-1 space-y-3">
              <Link to="/">
                <BrandLogo size="sm" />
              </Link>
              <p className="text-[13px] leading-relaxed text-[#6b6b73]">
                Strip C2PA Content Credentials and disrupt invisible AI watermarks cleanly.
                Browser-first scanning, REST API &amp; MCP.
              </p>
            </div>

            <div>
              <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#8a8a93] mb-3.5">
                Tools
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#6b6b73]">
                <li>
                  <Link to="/#tool" className="hover:text-[#0d0d0d] transition-colors">
                    Watermark remover
                  </Link>
                </li>
                <li>
                  <Link to="/humanize-ai-image" className="hover:text-[#0d0d0d] transition-colors">
                    AI Image Humanizer
                  </Link>
                </li>
                <li>
                  <Link
                    to="/remove-ai-info-from-instagram-post"
                    className="hover:text-[#0d0d0d] transition-colors"
                  >
                    Remove AI Info from Instagram Post
                  </Link>
                </li>
                <li>
                  <Link
                    to="/remove-ai-info-from-instagram-story"
                    className="hover:text-[#0d0d0d] transition-colors"
                  >
                    Remove AI Info from Instagram Story
                  </Link>
                </li>
                <li>
                  <Link
                    to="/remove-ai-info-from-instagram-reels"
                    className="hover:text-[#0d0d0d] transition-colors"
                  >
                    Remove AI Info from Instagram Reels
                  </Link>
                </li>
                <li>
                  <Link
                    to="/remove-ai-generated-content-from-tiktok"
                    className="hover:text-[#0d0d0d] transition-colors"
                  >
                    Remove AI Generated Content from TikTok
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#8a8a93] mb-3.5">
                Learn
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#6b6b73]">
                <li>
                  <Link to="/blog" className="hover:text-[#0d0d0d] transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <a href="/#what" className="hover:text-[#0d0d0d] transition-colors">
                    What is SynthID
                  </a>
                </li>
                <li>
                  <a href="/#how" className="hover:text-[#0d0d0d] transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <Link to="/pricing" className="hover:text-[#0d0d0d] transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-[#0d0d0d] transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#8a8a93] mb-3.5">
                Developers
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#6b6b73]">
                <li>
                  <Link to="/mcp" className="hover:text-[#0d0d0d] transition-colors">
                    MCP server
                  </Link>
                </li>
                <li>
                  <Link to="/mcp#rest-api" className="hover:text-[#0d0d0d] transition-colors">
                    REST API
                  </Link>
                </li>
                <li>
                  <a href="/docs" className="hover:text-[#0d0d0d] transition-colors">
                    API docs
                  </a>
                </li>
                <li>
                  <Link to="/dashboard#api-keys" className="hover:text-[#0d0d0d] transition-colors">
                    API keys
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#8a8a93] mb-3.5">
                Company
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#6b6b73]">
                <li>
                  <Link to="/privacy-policy" className="hover:text-[#0d0d0d] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#0d0d0d] transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/refund-policy" className="hover:text-[#0d0d0d] transition-colors">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link to="/cancellation-policy" className="hover:text-[#0d0d0d] transition-colors">
                    Cancellation Policy
                  </Link>
                </li>
                <li>
                  <Link to="/fulfillment-policy" className="hover:text-[#0d0d0d] transition-colors">
                    Fulfillment Policy
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${BRAND.supportEmail}`}
                    className="hover:text-[#0d0d0d] transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#ebebeb] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#8a8a93]">
            <p>© 2026 BeverlyFlow · Not affiliated with Google.</p>
            <p>Use on content you own or have the rights to.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
