import React, { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";

const ringSizes = [260, 330, 410, 500, 600, 710, 830];

/**
 * Right-hand animated brand portal panel for /login, /signup, and /forgot-password.
 * Uses the Floo concentric rings & glow with pointer parallax (disabled under prefers-reduced-motion).
 */
export function AuthBrandPanel() {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    let targetX = 0;
    let targetY = 0;

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = () => {
      px += (targetX - px) * 0.05;
      py += (targetY - py) * 0.05;
      el.style.setProperty("--tx", `${px * -12}px`);
      el.style.setProperty("--ty", `${py * -9}px`);
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove);
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={panelRef}
      aria-hidden="false"
      className="floo-signin relative flex h-full min-h-[260px] lg:min-h-screen w-full items-center justify-center overflow-hidden rounded-2xl lg:rounded-none border border-white/10 lg:border-0 lg:border-l lg:border-white/10 bg-[#050814] p-8 sm:p-10"
    >
      <div className="glow" />
      <svg className="rings" viewBox="0 0 2000 2000" aria-hidden="true">
        <defs>
          <linearGradient
            id="floo-arc-gradient"
            gradientUnits="userSpaceOnUse"
            x1="300"
            y1="300"
            x2="1700"
            y2="1700"
          >
            <stop stopColor="#38BDF8" />
            <stop offset=".55" stopColor="#3B82F6" />
            <stop offset="1" stopColor="#6C47FF" />
          </linearGradient>
        </defs>
        <circle className="wave" cx="1000" cy="1000" r="260" />
        <circle className="wave wave-b" cx="1000" cy="1000" r="260" />
        {ringSizes.map((radius, index) => {
          const length = 9 + (index % 3) * 5;
          return (
            <React.Fragment key={radius}>
              <circle className="base" cx="1000" cy="1000" r={radius} />
              <circle
                className={`arc ${index % 2 ? "reverse" : ""}`}
                cx="1000"
                cy="1000"
                r={radius}
                pathLength={100}
                strokeDasharray={`${length} ${100 - length}`}
                style={
                  {
                    "--duration": `${38 + index * 12}s`,
                    animationDelay: `${-index * 7.3}s`,
                  } as React.CSSProperties
                }
              />
            </React.Fragment>
          );
        })}
      </svg>

      <div className="relative z-10 max-w-sm space-y-5 text-left">
        <img
          src="/logo-128.png"
          srcSet="/logo-128.png 1x, /logo-256.png 2x"
          width={52}
          height={52}
          alt="BeverlyFlow"
          className="rounded-xl shadow-lg shadow-blue-500/30"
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
            <CheckCircle2 className="h-4 w-4 text-[#38bdf8] shrink-0" />
            <span>3 free credits on signup — no card required</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#38bdf8] shrink-0" />
            <span>PNG output preserved for PNG &amp; WebP uploads</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#38bdf8] shrink-0" />
            <span>Scoped API keys &amp; remote MCP for Claude and Cursor</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
