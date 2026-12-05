import { siGooglegemini, siMeta, siX } from "simple-icons";

interface GeneratorLogo {
  name: string;
  brandColor: string;
  svgPath?: string;
}

const ROW_ONE: GeneratorLogo[] = [
  { name: "Google Gemini", brandColor: "#8E75B2", svgPath: siGooglegemini.path },
  { name: "ChatGPT / OpenAI", brandColor: "#10A37F" },
  { name: "Midjourney", brandColor: "#E2E8F0" },
  { name: "Grok (xAI)", brandColor: "#FFFFFF", svgPath: siX.path },
  { name: "Adobe Firefly", brandColor: "#FF4F4F" },
  { name: "Stable Diffusion", brandColor: "#A855F7" },
];

const ROW_TWO: GeneratorLogo[] = [
  { name: "Flux (Black Forest Labs)", brandColor: "#38BDF8" },
  { name: "Ideogram", brandColor: "#F472B6" },
  { name: "Leonardo.ai", brandColor: "#C084FC" },
  { name: "Meta AI", brandColor: "#0082FB", svgPath: siMeta.path },
  { name: "Microsoft Copilot", brandColor: "#60A5FA" },
  { name: "Canva AI", brandColor: "#00C4CC" },
];

const ALL_GENERATORS = [...ROW_ONE, ...ROW_TWO];

function LogoChip({ item }: { item: GeneratorLogo }) {
  return (
    <div
      title={item.name}
      aria-label={item.name}
      style={{ "--brand-clr": item.brandColor } as React.CSSProperties}
      className="group/chip inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-white/60 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08] hover:text-[var(--brand-clr)]"
    >
      {item.svgPath && (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 fill-current shrink-0"
          aria-hidden="true"
        >
          <path d={item.svgPath} />
        </svg>
      )}
      <span className="text-[13px] font-semibold tracking-tight whitespace-nowrap">
        {item.name}
      </span>
    </div>
  );
}

export function AiLogoMarquee() {
  return (
    <div className="mt-12 space-y-4">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        Cleans images from every major AI generator
      </p>

      {/* Reduced-motion static wrapped grid */}
      <div className="hidden motion-reduce:flex flex-wrap items-center justify-center gap-2.5">
        {ALL_GENERATORS.map((item) => (
          <LogoChip key={item.name} item={item} />
        ))}
      </div>

      {/* Desktop: 2 opposing rows */}
      <div className="hidden md:block motion-reduce:hidden space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="flex w-max gap-3 bf-marquee-left hover:[animation-play-state:paused]">
          {[...ROW_ONE, ...ROW_ONE, ...ROW_ONE].map((item, idx) => (
            <LogoChip key={`r1-${idx}`} item={item} />
          ))}
        </div>
        <div className="flex w-max gap-3 bf-marquee-right hover:[animation-play-state:paused]">
          {[...ROW_TWO, ...ROW_TWO, ...ROW_TWO].map((item, idx) => (
            <LogoChip key={`r2-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Mobile: 1 row */}
      <div className="md:hidden motion-reduce:hidden overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="flex w-max gap-2.5 bf-marquee-left hover:[animation-play-state:paused]">
          {[...ALL_GENERATORS, ...ALL_GENERATORS].map((item, idx) => (
            <LogoChip key={`m-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
