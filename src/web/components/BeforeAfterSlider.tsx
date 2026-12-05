import React, { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "../lib/utils";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Cleaned",
  className,
}: BeforeAfterSliderProps) {
  const [percent, setPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(2, Math.min(98, next)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 select-none touch-none cursor-ew-resize",
        className
      )}
    >
      {/* Base: After (Cleaned) full image */}
      <img
        src={afterSrc}
        alt={afterLabel}
        draggable={false}
        className="block w-full h-auto max-h-[520px] object-contain mx-auto"
      />

      {/* Clipped overlay: Before (Original) on the right/left split */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          draggable={false}
          className="block w-full h-full object-contain mx-auto"
        />
      </div>

      {/* Labels */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/75 backdrop-blur px-2.5 py-1 text-xs font-medium text-zinc-200 border border-white/10">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute right-3 top-3 rounded-lg bg-blue-600/90 backdrop-blur px-2.5 py-1 text-xs font-medium text-white border border-blue-400/40">
        {afterLabel}
      </div>

      {/* Divider line & handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.9)]"
        style={{ left: `${percent}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB] text-white border-2 border-white shadow-lg">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
