import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Brush, Eraser, RotateCcw } from "lucide-react";
import { LIMITS } from "../../shared/config";
import { Button } from "./ui/button";
import { Slider } from "./ui/controls";

export interface MaskEditorHandle {
  exportMaskBlob: (maxEdge?: number) => Promise<Blob>;
  hasCustomStrokes: () => boolean;
}

interface MaskEditorProps {
  image: HTMLImageElement;
  maskPercent: number;
  onMaskPercentChange: (pct: number) => void;
}

export const MaskEditor = React.forwardRef<MaskEditorHandle, MaskEditorProps>(
  ({ image, maskPercent, onMaskPercentChange }, ref) => {
    const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const [tool, setTool] = useState<"paint" | "erase">("paint");
    const [brushSize, setBrushSize] = useState(26);
    const [customPainted, setCustomPainted] = useState(false);
    const drawingRef = useRef(false);

    // Internal mask resolution capped at 512 on longest edge for crisp fast painting
    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
    const maskW = Math.max(64, Math.round((image.naturalWidth * scale) / 8) * 8);
    const maskH = Math.max(64, Math.round((image.naturalHeight * scale) / 8) * 8);

    const redrawDisplay = () => {
      const display = displayCanvasRef.current;
      const mask = maskCanvasRef.current;
      if (!display || !mask) return;

      const ctx = display.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, display.width, display.height);
      ctx.drawImage(image, 0, 0, display.width, display.height);

      // Tint white mask pixels in translucent electric blue on top of the preview
      const temp = document.createElement("canvas");
      temp.width = mask.width;
      temp.height = mask.height;
      const tctx = temp.getContext("2d");
      if (!tctx) return;
      tctx.drawImage(mask, 0, 0);
      const imgData = tctx.getImageData(0, 0, mask.width, mask.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 128) {
          d[i] = 59; // R
          d[i + 1] = 130; // G
          d[i + 2] = 246; // B
          d[i + 3] = 165; // A
        } else {
          d[i + 3] = 0;
        }
      }
      tctx.putImageData(imgData, 0, 0);
      ctx.drawImage(temp, 0, 0, display.width, display.height);
    };

    const resetAutoCornerMask = (pct: number) => {
      const mask = maskCanvasRef.current;
      if (!mask) return;
      mask.width = maskW;
      mask.height = maskH;
      const mctx = mask.getContext("2d");
      if (!mctx) return;

      mctx.fillStyle = "#000000";
      mctx.fillRect(0, 0, maskW, maskH);

      const boxSize = Math.round(Math.min(maskW, maskH) * (pct / 100));
      const pad = Math.max(4, Math.round(boxSize * 0.12));
      mctx.fillStyle = "#FFFFFF";
      mctx.fillRect(maskW - boxSize - pad, maskH - boxSize - pad, boxSize + pad, boxSize + pad);

      setCustomPainted(false);
      redrawDisplay();
    };

    useEffect(() => {
      if (!maskCanvasRef.current) {
        maskCanvasRef.current = document.createElement("canvas");
      }
      resetAutoCornerMask(maskPercent);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [image, maskPercent]);

    useImperativeHandle(ref, () => ({
      hasCustomStrokes: () => customPainted,
      exportMaskBlob: () =>
        new Promise<Blob>((resolve, reject) => {
          const mask = maskCanvasRef.current;
          if (!mask) {
            reject(new Error("Mask canvas not initialized"));
            return;
          }
          mask.toBlob((blob) => {
            if (!blob) reject(new Error("Could not export mask PNG"));
            else resolve(blob);
          }, "image/png");
        }),
    }));

    const paintAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const display = displayCanvasRef.current;
      const mask = maskCanvasRef.current;
      if (!display || !mask) return;
      const rect = display.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * mask.width;
      const y = ((e.clientY - rect.top) / rect.height) * mask.height;

      const mctx = mask.getContext("2d");
      if (!mctx) return;

      mctx.fillStyle = tool === "paint" ? "#FFFFFF" : "#000000";
      mctx.beginPath();
      mctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      mctx.fill();

      setCustomPainted(true);
      redrawDisplay();
    };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/10 p-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={tool === "paint" ? "default" : "outline"}
              onClick={() => setTool("paint")}
            >
              <Brush className="h-3.5 w-3.5" />
              Paint Mask
            </Button>
            <Button
              type="button"
              size="sm"
              variant={tool === "erase" ? "default" : "outline"}
              onClick={() => setTool("erase")}
            >
              <Eraser className="h-3.5 w-3.5" />
              Erase
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => resetAutoCornerMask(maskPercent)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Corner
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
            <div className="flex items-center gap-2.5 min-w-[165px]">
              <span className="text-zinc-400 whitespace-nowrap">Corner: {maskPercent}%</span>
              <Slider
                value={[maskPercent]}
                min={LIMITS.minMaskPercent}
                max={LIMITS.maxMaskPercent}
                step={1}
                onValueChange={([v]) => onMaskPercentChange(v)}
                className="w-24"
              />
            </div>
            <div className="flex items-center gap-2.5 min-w-[155px]">
              <span className="text-zinc-400 whitespace-nowrap">Brush: {brushSize}px</span>
              <Slider
                value={[brushSize]}
                min={8}
                max={64}
                step={2}
                onValueChange={([v]) => setBrushSize(v)}
                className="w-24"
              />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black flex items-center justify-center">
          <canvas
            ref={displayCanvasRef}
            width={maskW}
            height={maskH}
            onPointerDown={(e) => {
              drawingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              paintAt(e);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) paintAt(e);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
            className="max-h-[420px] w-auto max-w-full cursor-crosshair touch-none"
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] text-blue-200 border border-blue-500/30">
            Blue highlight = area to remove &amp; inpaint
          </div>
        </div>
      </div>
    );
  }
);
MaskEditor.displayName = "MaskEditor";
