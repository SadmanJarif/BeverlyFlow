import React, { useRef, useState } from "react";
import { Hand, MoveHorizontal, RotateCcw, ZoomIn } from "lucide-react";
import { cn } from "../lib/utils";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  checkerboard?: boolean;
  className?: string;
}

const ZOOM_LEVELS = [1, 1.5, 2, 3] as const;

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "Cleaned",
  checkerboard = false,
  className,
}: BeforeAfterSliderProps) {
  const [percent, setPercent] = useState(50);
  const [zoom, setZoom] = useState<(typeof ZOOM_LEVELS)[number]>(1);
  const [panMode, setPanMode] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<"split" | "pan" | null>(null);
  const panStartRef = useRef({ clientX: 0, clientY: 0, startX: 0, startY: 0 });

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(2, Math.min(98, next)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-zoom-controls]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (panMode && zoom > 1) {
      draggingRef.current = "pan";
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        startX: pan.x,
        startY: pan.y,
      };
    } else {
      draggingRef.current = "split";
      updateFromClientX(e.clientX);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (draggingRef.current === "pan") {
      const dx = e.clientX - panStartRef.current.clientX;
      const dy = e.clientY - panStartRef.current.clientY;
      const limit = (zoom - 1) * 180;
      setPan({
        x: Math.max(-limit, Math.min(limit, panStartRef.current.startX + dx)),
        y: Math.max(-limit, Math.min(limit, panStartRef.current.startY + dy)),
      });
    } else {
      updateFromClientX(e.clientX);
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const setZoomLevel = (lvl: (typeof ZOOM_LEVELS)[number]) => {
    setZoom(lvl);
    if (lvl === 1) {
      setPan({ x: 0, y: 0 });
      setPanMode(false);
    }
  };

  const transformStyle = {
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
  };

  const [touched, setTouched] = useState(false);

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Before and after image comparison slider"
      aria-valuemin={2}
      aria-valuemax={98}
      aria-valuenow={Math.round(percent)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setTouched(true);
          setPercent((p) => Math.max(2, p - 4));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setTouched(true);
          setPercent((p) => Math.min(98, p + 4));
        }
      }}
      onPointerDown={(e) => {
        setTouched(true);
        handlePointerDown(e);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "group/slider relative w-full overflow-hidden rounded-2xl border border-white/15 select-none touch-none shadow-[0_20px_60px_-25px_rgba(108,71,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]",
        panMode && zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-ew-resize",
        checkerboard ? "bf-checker" : "bg-[#090b12]",
        className
      )}
    >
      <div
        className="w-full transition-transform duration-150 ease-out origin-center"
        style={transformStyle}
      >
        <img
          src={afterSrc}
          alt={afterLabel}
          draggable={false}
          className="block w-full h-auto max-h-[460px] object-contain mx-auto"
        />
      </div>

      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
      >
        <div
          className="w-full h-full transition-transform duration-150 ease-out origin-center"
          style={transformStyle}
        >
          <img
            src={beforeSrc}
            alt={beforeLabel}
            draggable={false}
            className="block w-full h-full object-contain mx-auto"
          />
        </div>
      </div>

      {/* Soft top/bottom vignettes for label + control legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />

      {/* Labels */}
      <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-violet-300/40 bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(168,85,247,0.8)]">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
        {afterLabel}
      </div>

      {/* Zoom controls — bottom-left */}
      <div
        data-zoom-controls
        className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1 shadow-lg backdrop-blur-md"
      >
        <span className="ml-1.5 mr-0.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-300">
          <ZoomIn className="h-3.5 w-3.5 text-violet-300" />
          Zoom
        </span>
        {ZOOM_LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            aria-pressed={zoom === lvl}
            onClick={(e) => {
              e.stopPropagation();
              setZoomLevel(lvl);
            }}
            className={`rounded-full px-2 py-0.5 text-[11px] font-mono font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] ${
              zoom === lvl
                ? "bg-gradient-to-r from-[#6c47ff] to-fuchsia-500 text-white shadow-[0_4px_12px_-4px_rgba(168,85,247,0.8)]"
                : "text-slate-300 hover:text-white hover:bg-white/10"
            }`}
          >
            {lvl}x
          </button>
        ))}
        {zoom > 1 && (
          <>
            <span className="mx-0.5 h-4 w-px bg-white/15" />
            <button
              type="button"
              title={panMode ? "Switch to slider drag" : "Pan zoomed image"}
              aria-label={panMode ? "Switch to slider drag" : "Pan zoomed image"}
              aria-pressed={panMode}
              onClick={(e) => {
                e.stopPropagation();
                setPanMode((v) => !v);
              }}
              className={`rounded-full p-1 transition-colors cursor-pointer ${
                panMode ? "bg-[#a78bfa] text-black" : "text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
            </button>
            {(pan.x !== 0 || pan.y !== 0) && (
              <button
                type="button"
                title="Reset pan"
                aria-label="Reset pan"
                onClick={(e) => {
                  e.stopPropagation();
                  setPan({ x: 0, y: 0 });
                }}
                className="rounded-full p-1 text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Drag hint — bottom-right, fades after first interaction */}
      {!touched && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-10 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10.5px] font-medium text-slate-200 backdrop-blur-md motion-safe:animate-pulse">
          <MoveHorizontal className="h-3.5 w-3.5 text-violet-300" />
          Drag to compare
        </div>
      )}

      {/* Divider + handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-violet-300 via-fuchsia-300 to-cyan-300 shadow-[0_0_12px_rgba(196,181,253,0.9)]"
        style={{ left: `${percent}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#6c47ff] to-fuchsia-500 text-white shadow-[0_0_0_6px_rgba(139,92,246,0.25),0_8px_20px_rgba(0,0,0,0.5)] transition-transform duration-150 group-hover/slider:scale-110">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
