import { useEffect, useRef } from "react";

/**
 * Lightweight dark-navy canvas starfield (small twinkle only).
 * Automatically pauses when scrolled off-screen and disables under prefers-reduced-motion.
 */
export function Starfield({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    interface Star {
      x: number;
      y: number;
      r: number;
      baseAlpha: number;
      phase: number;
      speed: number;
    }

    let stars: Star[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(95, Math.max(36, Math.floor((width * height) / 14000)));
      stars = Array.from({ length: count }, (_, i) => ({
        x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * width,
        y: ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1 * height,
        r: 0.6 + (i % 3) * 0.45,
        baseAlpha: 0.25 + (i % 5) * 0.12,
        phase: i * 1.17,
        speed: 0.5 + (i % 4) * 0.35,
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        const twinkle = reduced ? 1 : 0.65 + 0.35 * Math.sin(t * 0.0012 * s.speed + s.phase);
        ctx.fillStyle = `rgba(219, 234, 254, ${(s.baseAlpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    draw(0);

    if (reduced) {
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    let raf = 0;
    let visible = true;

    const loop = (t: number) => {
      if (!visible) return;
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(loop);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
