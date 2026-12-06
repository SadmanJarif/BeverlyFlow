import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, Eye, ShieldCheck } from "lucide-react";

const STAT_CHIPS = [
  { icon: ShieldCheck, label: "C2PA stripped", color: "text-[#c4b5fd]" },
  { icon: Eye, label: "EXIF removed", color: "text-[#38bdf8]" },
  { icon: CheckCircle2, label: "Lossless PNG out", color: "text-emerald-300" },
] as const;

export function WeSeeHiddenSection() {
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 54,
    y: 28,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  return (
    <section
      aria-label="Invisible watermark detection showcase"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="relative isolate w-full overflow-hidden bg-transparent min-h-[760px] sm:min-h-[540px] md:min-h-[560px] md:max-h-[680px] flex flex-col justify-end md:justify-center"
    >
      {/* Full-bleed 4:3 statues + moon + torn-sky eye artwork (no zoom/scale crop, fades smoothly into page background) */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 10%, black 88%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 10%, black 88%, transparent 100%)",
        }}
      >
        <picture className="block h-full w-full">
          <source
            type="image/avif"
            srcSet="/art/statues-eye-768.avif 768w, /art/statues-eye-1152.avif 1152w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/art/statues-eye-768.webp 768w, /art/statues-eye-1152.webp 1152w"
            sizes="100vw"
          />
          <img
            src="/art/statues-eye-original.jpg"
            width={1152}
            height={864}
            loading="lazy"
            decoding="async"
            alt="Classical marble statues on sunlit clouds handing over a miniature moon beneath a torn opening in the blue sky revealing a painted eye and fingers peering through"
            className="h-full w-full object-cover object-[62%_12%] sm:object-[center_40%]"
          />
        </picture>

        {/* Desktop cursor radial spotlight over torn-sky eye (desktop hover only, respects prefers-reduced-motion) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden md:block transition-opacity duration-300 motion-reduce:hidden"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(340px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.22) 0%, rgba(186,230,253,0.08) 42%, transparent 72%)`,
          }}
        />

        {/* Soft readability scrim behind left/bottom text only — leaves full-colour artwork vibrant */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(10,8,20,0.72) 0%, rgba(10,8,20,0.42) 34%, rgba(10,8,20,0.06) 56%, rgba(10,8,20,0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(10,8,20,0.84) 0%, rgba(10,8,20,0.45) 48%, rgba(10,8,20,0.08) 78%, rgba(10,8,20,0) 100%)",
          }}
        />
      </div>

      {/* Foreground Copy + CTA + 3 Glass Stat Chips */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-[340px] pb-12 sm:py-16 md:py-24">
        <div className="max-w-xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0e0b22]/70 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-sky-200 backdrop-blur-md">
            <Eye className="h-3.5 w-3.5 text-[#38bdf8]" />
            We see what&apos;s hidden
          </span>

          <h2
            className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.025em] leading-[1.06] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Every AI image hides a watermark you can&apos;t see.
          </h2>

          <p className="text-base sm:text-lg leading-relaxed text-slate-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
            Google SynthID, C2PA manifests, EXIF traces. We find them and remove them, without
            touching your pixels.
          </p>

          <div className="pt-1">
            <a
              href="#tool"
              className="btn-gradient !rounded-full inline-flex min-h-[46px] items-center gap-2 px-6 text-sm sm:text-[15px] font-semibold text-white"
            >
              Scan an image free
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* 3 Dark-Glass Stat Chips */}
        <div className="mt-8 md:mt-12 flex flex-wrap items-center gap-3">
          {STAT_CHIPS.map((chip) => (
            <div
              key={chip.label}
              className="bf-card inline-flex items-center gap-2.5 !rounded-full px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-white"
            >
              <chip.icon className={`h-4 w-4 shrink-0 ${chip.color}`} />
              <span>{chip.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
