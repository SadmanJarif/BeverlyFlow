import { CheckCircle2 } from "lucide-react";

/**
 * Right-hand brand panel for /login, /signup, and /forgot-password.
 * Smooth layered static black-to-purple gradient (no shaking SVG rings or pointer transforms),
 * with an ultra-slow 24s opacity-only ambient breathe disabled under prefers-reduced-motion.
 */
export function AuthBrandPanel() {
  return (
    <div
      aria-hidden="false"
      className="relative flex h-full min-h-[260px] lg:min-h-screen w-full items-center justify-center overflow-hidden rounded-2xl lg:rounded-none border border-white/10 lg:border-0 lg:border-l lg:border-white/10 p-8 sm:p-10"
      style={{
        background:
          "radial-gradient(120% 90% at 80% 10%, rgba(102,51,238,0.55) 0%, rgba(102,51,238,0) 55%), radial-gradient(100% 80% at 10% 100%, rgba(22,120,255,0.35) 0%, rgba(22,120,255,0) 60%), linear-gradient(160deg, #0b0820 0%, #07060f 60%, #000000 100%)",
      }}
    >
      {/* Ultra-slow opacity-only ambient glow layer (zero transforms, respects prefers-reduced-motion) */}
      <div
        aria-hidden="true"
        className="bf-auth-breathe pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(95% 70% at 72% 18%, rgba(139,92,246,0.22) 0%, rgba(139,92,246,0) 58%)",
        }}
      />

      <div className="relative z-10 max-w-sm space-y-5 text-left">
        <img
          src="/logo-128.png"
          srcSet="/logo-128.png 1x, /logo-256.png 2x"
          width={52}
          height={52}
          alt="BeverlyFlow"
          className="rounded-xl shadow-lg shadow-[#6633ee]/35"
        />
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Clean AI traces without guesswork.
        </h2>
        <p className="text-sm leading-relaxed text-slate-300">
          Strip C2PA, XMP, and EXIF headers locally in your browser, clean visible corner sparkles,
          and run controlled diffusion passes via web, REST API, or MCP.
        </p>
        <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-slate-200">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#a78bfa] shrink-0" />
            <span>3 free credits on signup — no card required</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#a78bfa] shrink-0" />
            <span>PNG output preserved for PNG &amp; WebP uploads</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#a78bfa] shrink-0" />
            <span>Scoped API keys &amp; remote MCP for Claude and Cursor</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
