import { CheckCircle2 } from "lucide-react";

/**
 * Right-hand brand panel for /login, /signup, and /forgot-password.
 * Transparent frosted glass so the single global black-to-purple radial gradient shows through cleanly.
 */
export function AuthBrandPanel() {
  return (
    <div
      aria-hidden="false"
      className="relative flex h-full min-h-[260px] lg:min-h-screen w-full items-center justify-center overflow-hidden rounded-2xl lg:rounded-none border border-white/10 lg:border-0 lg:border-l lg:border-white/10 bg-white/[0.03] backdrop-blur-md p-8 sm:p-10"
    >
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
        <p className="text-sm leading-relaxed text-slate-200">
          Strip C2PA, XMP, and EXIF headers locally in your browser, clean visible corner sparkles,
          and run controlled diffusion passes via web, REST API, or MCP.
        </p>
        <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-slate-100">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#c4b5fd] shrink-0" />
            <span>3 free credits on signup — no card required</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#c4b5fd] shrink-0" />
            <span>PNG output preserved for PNG &amp; WebP uploads</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#c4b5fd] shrink-0" />
            <span>Scoped API keys &amp; remote MCP for Claude and Cursor</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
