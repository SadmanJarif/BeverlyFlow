// REFERENCE ONLY. Adapt into Layout.tsx. Link columns are real BeverlyFlow routes. Admin link only if me.isAdmin (never in the public footer).
import { Link } from "react-router-dom";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "../../shared/config";

const COLS = [
  { h: "Product", links: [["Tools", "/tools"], ["Pricing", "/pricing"], ["Dashboard", "/dashboard"]] },
  { h: "Developers", links: [["REST API", "/api"], ["MCP Server", "/mcp"], ["Docs", "/docs"], ["Blog", "/blog"]] },
  { h: "Legal", links: [["Terms", "/terms"], ["Privacy", "/privacy-policy"], ["Refunds", "/refund-policy"], ["Cancellation", "/cancellation-policy"], ["Contact", "/contact"]] },
];
const linkCls = "group inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[32px] text-[13.5px] text-[#a9b7d0] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded";

export function BeverlyFooter({ isAdmin = false }: { isAdmin?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-4 sm:px-5 md:pb-28">
      <footer id="footer" className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.18] bg-[#0b0d14] shadow-[0_30px_90px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.16)] sm:rounded-[28px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px" style={{ background: "linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.55) 35%,rgba(186,230,253,.65) 50%,rgba(255,255,255,.55) 65%,rgba(255,255,255,0) 100%)" }} />
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ background: "radial-gradient(75% 45% at 50% 0%,rgba(255,255,255,.067),transparent 65%),radial-gradient(50% 42% at 88% 100%,rgba(167,139,250,.09),transparent 62%),radial-gradient(50% 42% at 12% 100%,rgba(56,189,248,.08),transparent 62%),linear-gradient(#131622 0%,#0c0e16 52%,#08090e 100%)" }} />
        {/* Optional: <RidgelineDitherFooter/> art here, absolute inset-x-0 bottom-0 h-56 opacity-40 with a top fade mask, z-[1] */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-52 opacity-15" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.45) 1px,transparent 1px)", backgroundSize: "22px 22px", maskImage: "linear-gradient(to top,rgba(0,0,0,.85),transparent)" }} />
        <div className="relative z-10 grid grid-cols-1 items-start gap-9 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
          <div className="flex flex-col items-start lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/" aria-label="BeverlyFlow home"><BrandLogo size="md" /></Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#e2e8f0]"><span className="h-1.5 w-1.5 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399]" />All systems operational</span>
            </div>
            <p className="mt-3.5 max-w-[380px] text-[14.5px] leading-[1.65] text-[#a1aab8]">{BRAND.tagline}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link to="/signup" className="btn-gradient">Try free</Link>
              <a href={`mailto:${BRAND.supportEmail}`} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.07] px-4 text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:border-white/[0.28] hover:bg-white/[0.13]">Email support</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-7">
            {COLS.map((c, i) => (
              <nav key={c.h} aria-label={`Footer ${c.h}`} className={i ? "sm:border-l sm:border-white/[0.07] sm:pl-6" : ""}>
                <h3 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#94a3b8]">{c.h}</h3>
                <ul className="flex flex-col gap-1">
                  {c.links.map(([label, to]) => (<li key={to}><Link to={to} className={linkCls}><span className="transition-transform duration-200 group-hover:translate-x-0.5">{label}</span></Link></li>))}
                  {c.h === "Legal" && isAdmin && <li><Link to="/admin" className={linkCls}>Admin</Link></li>}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div aria-hidden className="pointer-events-none relative z-[2] flex select-none justify-center overflow-hidden px-4 pb-1 pt-2 sm:pt-4">
          <p className="whitespace-nowrap font-semibold leading-[1.08] tracking-tight" style={{ fontSize: "clamp(3.2rem,13.5vw,8.25rem)", backgroundImage: "linear-gradient(rgba(255,255,255,.22) 0%,rgba(226,232,240,.11) 56%,rgba(255,255,255,.02) 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}>BeverlyFlow</p>
        </div>
        <div className="relative z-10 mx-6 flex flex-col items-center justify-between gap-3 border-t border-white/[0.09] py-4 text-[12px] sm:mx-10 sm:flex-row sm:py-5 lg:mx-12">
          <p className="font-medium text-[#cbd5e1]">© {new Date().getFullYear()} {BRAND.name}. Not affiliated with Google or DeepMind.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-[#94a3b8]"><span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />BEVERLYFLOW.XYZ</span>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="inline-flex items-center gap-1 rounded-md border border-white/[0.14] bg-white/[0.05] px-2.5 py-1 text-[11.5px] font-medium text-[#e2e8f0] hover:bg-white/[0.12] hover:text-white">Top <span aria-hidden>↑</span></button>
          </div>
        </div>
      </footer>
    </div>
  );
}
// Socials: add only real ones via a SOCIALS const in shared/config.ts; none exist in the repo today, so omit the row until the owner supplies handles (no placeholder links).
