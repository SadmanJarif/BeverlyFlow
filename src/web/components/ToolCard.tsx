import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Archive,
  Check,
  Copy,
  Download,
  Eraser,
  Image as ImageIcon,
  Link2,
  Loader2,
  Lock,
  Minus,
  Music,
  Paintbrush,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Undo2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { BRAND, CREDIT_COSTS, LIMITS } from "../../shared/config";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import {
  compositeCornerLogoFix,
  inspectFileInBrowser,
  type LocalScanResult,
} from "../lib/browser-scan";
import {
  createAutoCornerMaskBlob,
  createModelInputBlob,
  detectBottomRightSparkle,
  loadImageFromFile,
  stripMetadataInBrowser,
  triggerBlobDownload,
  upscaleToOriginalResolution,
  type LoadedImageInfo,
} from "../lib/image-processing";
import { formatBytes } from "../lib/utils";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

export type MediaTab = "image" | "video" | "audio";

export type ToolPhase = "idle" | "scanning" | "scanned" | "removing" | "done" | "locked";

interface ToolCardProps {
  mediaTabs?: MediaTab[];
  c2paFirst?: boolean;
  bareDropzone?: boolean;
  compactHero?: boolean;
  onPhaseChange?: (phase: ToolPhase) => void;
}

interface BrushStroke {
  points: { x: number; y: number }[];
  size: number;
}

interface ScannedItem {
  id: string;
  file: File;
  loaded?: LoadedImageInfo;
  localScan?: LocalScanResult;
  sparkleDetected?: boolean;
  status: "scanned" | "processing" | "done" | "locked" | "error";
  pngUrl?: string;
  jpgUrl?: string;
  pngBlob?: Blob;
  jpgBlob?: Blob;
  error?: string;
}

const PENDING_SESSION_KEY = "bf_pending_upload_meta";
const TOUR_SEEN_KEY = "bf_onboarding_tour_v1";

function PlatformMiniStrip() {
  return (
    <span className="inline-flex items-center -space-x-1.5 shrink-0">
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-[9px] font-bold text-white ring-2 ring-[#0c1018]">
        IG
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#010101] text-[9px] font-bold text-white ring-2 ring-[#0c1018]">
        TT
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1877f2] text-[9px] font-bold text-white ring-2 ring-[#0c1018]">
        f
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ff0000] text-[8px] font-bold text-white ring-2 ring-[#0c1018]">
        ▶
      </span>
    </span>
  );
}

/** Build a 512x512 white-on-black mask combining manual brush strokes + optional auto corner mask */
async function buildCombinedMaskBlob(
  strokes: BrushStroke[],
  includeAutoCorner: boolean,
  imgW: number,
  imgH: number
): Promise<Blob | null> {
  if (strokes.length === 0 && !includeAutoCorner) return null;
  if (strokes.length === 0 && includeAutoCorner) {
    return createAutoCornerMaskBlob(imgW, imgH, LIMITS.defaultMaskPercent, 512);
  }

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, 512, 512);

  if (includeAutoCorner) {
    const pct = LIMITS.defaultMaskPercent / 100;
    const mw = Math.round(512 * pct);
    const mh = Math.round(512 * pct);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(512 - mw, 512 - mh, mw, mh);
  }

  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const s of strokes) {
    if (s.points.length === 0) continue;
    ctx.lineWidth = Math.max(8, s.size * 512);
    ctx.beginPath();
    ctx.moveTo(s.points[0].x * 512, s.points[0].y * 512);
    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i].x * 512, s.points[i].y * 512);
    }
    ctx.stroke();
    if (s.points.length === 1) {
      ctx.beginPath();
      ctx.arc(s.points[0].x * 512, s.points[0].y * 512, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
}

/** Convert an image blob to WebP on demand in the browser */
async function convertBlobToWebp(blob: Blob): Promise<Blob | null> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("Could not decode image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.92));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ToolCard({
  mediaTabs = ["image", "video", "audio"],
  c2paFirst = false,
  bareDropzone = false,
  compactHero = false,
  onPhaseChange,
}: ToolCardProps) {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();

  const [mediaTab, setMediaTab] = useState<MediaTab>(mediaTabs[0] || "image");
  const [phase, setPhase] = useState<ToolPhase>("idle");
  const [scanStepText, setScanStepText] = useState("Loading files…");
  const [items, setItems] = useState<ScannedItem[]>([]);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0 });
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [removeCornerLogo, setRemoveCornerLogo] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  // URL import state
  const [imageUrl, setImageUrl] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  // Manual brush mask state
  const [brushMode, setBrushMode] = useState(false);
  const [brushSize, setBrushSize] = useState(28);
  const [strokes, setStrokes] = useState<BrushStroke[]>([]);
  const brushCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  // First-run onboarding tour
  const [showTour, setShowTour] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_SEEN_KEY)) {
        setShowTour(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const dismissTour = () => {
    setShowTour(false);
    try {
      localStorage.setItem(TOUR_SEEN_KEY, "1");
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(PENDING_SESSION_KEY);
      if (saved && me?.authenticated) {
        const parsed = JSON.parse(saved) as { fileName?: string; ts?: number };
        if (parsed.fileName && parsed.ts && Date.now() - parsed.ts < 3600_000) {
          setPendingNotice(
            `Welcome back — re-drop "${parsed.fileName}" below to continue with your ${me.credits} credits.`
          );
        }
        sessionStorage.removeItem(PENDING_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [me?.authenticated, me?.credits]);

  useEffect(() => {
    if (phase !== "removing") {
      setElapsedSec(0);
      return;
    }
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Repaint brush overlay whenever strokes change
  useEffect(() => {
    const canvas = brushCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(239, 68, 68, 0.72)";
    ctx.fillStyle = "rgba(239, 68, 68, 0.72)";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of strokes) {
      if (s.points.length === 0) continue;
      ctx.lineWidth = s.size * canvas.width;
      ctx.beginPath();
      ctx.moveTo(s.points[0].x * canvas.width, s.points[0].y * canvas.height);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x * canvas.width, s.points[i].y * canvas.height);
      }
      ctx.stroke();
      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(
          s.points[0].x * canvas.width,
          s.points[0].y * canvas.height,
          (s.size * canvas.width) / 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }, [strokes, brushMode]);

  const resetAll = () => {
    for (const item of items) {
      if (item.loaded?.objectUrl) URL.revokeObjectURL(item.loaded.objectUrl);
      if (item.pngUrl?.startsWith("blob:")) URL.revokeObjectURL(item.pngUrl);
      if (item.jpgUrl?.startsWith("blob:")) URL.revokeObjectURL(item.jpgUrl);
    }
    setItems([]);
    setStrokes([]);
    setBrushMode(false);
    setPhase("idle");
    setError(null);
    setPendingNotice(null);
    setBatchProgress({ current: 0, total: 0 });
  };

  const acceptAttr =
    mediaTab === "image"
      ? "image/jpeg,image/png,image/webp"
      : mediaTab === "video"
        ? "video/mp4,video/quicktime"
        : "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a";

  const handleFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;
    setError(null);
    setPendingNotice(null);
    setStrokes([]);
    setBrushMode(false);

    if (mediaTab !== "image") {
      const f = incoming[0];
      const maxBytes = mediaTab === "video" ? LIMITS.maxVideoBytes : LIMITS.maxAudioBytes;
      if (f.size > maxBytes) {
        setError(
          `File exceeds the ${Math.round(maxBytes / 1024 / 1024)} MB limit for ${mediaTab}.`
        );
        return;
      }
      setError(
        `${mediaTab === "video" ? "Video" : "Audio"} cleaning runs via our REST API (/api/v1) and MCP server. Drop a JPEG, PNG, or WebP image here for instant browser scanning & cleaning.`
      );
      return;
    }

    if (incoming.length > LIMITS.maxBatchPaid) {
      setError(`You can process up to ${LIMITS.maxBatchPaid} images per batch.`);
      return;
    }

    const totalBytes = incoming.reduce((acc, f) => acc + f.size, 0);
    if (totalBytes > LIMITS.maxBatchBytes) {
      setError("Batch exceeds the 200 MB total limit.");
      return;
    }

    setPhase("scanning");
    setScanStepText("Loading files…");

    const scanned: ScannedItem[] = [];
    for (const f of incoming) {
      if (!LIMITS.allowedImageTypes.includes(f.type)) {
        setError(`Unsupported format (${f.name}). Upload JPEG, PNG, or WebP.`);
        setPhase("idle");
        return;
      }
      if (f.size > LIMITS.maxImageBytes) {
        setError(`${f.name} exceeds the 50 MB image limit.`);
        setPhase("idle");
        return;
      }

      setScanStepText("Reading C2PA & XMP credentials locally…");
      const localScan = await inspectFileInBrowser(f);
      if (localScan.isAnimated) {
        setError(
          `${f.name} is an animated ${f.type.includes("png") ? "PNG" : "WebP"}. Animated files are rejected because cleaning would flatten animation.`
        );
        setPhase("idle");
        return;
      }

      setScanStepText("Scanning for SynthID & corner marks…");
      const loaded = await loadImageFromFile(f);
      const sparkle = detectBottomRightSparkle(loaded.image);
      if (sparkle.likelyDetected) setRemoveCornerLogo(true);

      scanned.push({
        id: crypto.randomUUID(),
        file: f,
        loaded,
        localScan,
        sparkleDetected: sparkle.likelyDetected,
        status: "scanned",
      });
    }

    setItems(scanned);
    setPhase("scanned");
  };

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    setFetchingUrl(true);
    setError(null);
    try {
      const file = await api.fetchImageFromUrl(trimmed);
      setImageUrl("");
      await handleFiles([file]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not import image from URL.");
    } finally {
      setFetchingUrl(false);
    }
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    setError(null);
    try {
      const res = await fetch("/demo-before.jpg");
      if (!res.ok) throw new Error("Sample asset unavailable.");
      const blob = await res.blob();
      const file = new File([blob], "sample-ai-export.jpg", { type: "image/jpeg" });
      await handleFiles([file]);
      dismissTour();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load sample image.");
    } finally {
      setLoadingSample(false);
    }
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (phase !== "idle") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const list = e.clipboardData?.items;
      if (!list) return;
      const files: File[] = [];
      for (const it of Array.from(list)) {
        if (it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        flashToast("Screenshot pasted from clipboard");
        void handleFiles(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mediaTab]);

  /** Free in-browser C2PA/EXIF/XMP metadata strip (PNG preserved for PNG input) */
  const runBrowserC2paStrip = async () => {
    if (items.length === 0) return;
    setPhase("removing");
    setError(null);
    setBatchProgress({ current: 0, total: items.length });

    try {
      await api.consumeMetadataStripQuota({
        fileName: items[0].file.name,
        width: items[0].loaded?.width,
        height: items[0].loaded?.height,
      });

      const updated: ScannedItem[] = [];
      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        setBatchProgress({ current: idx + 1, total: items.length });
        if (!item.loaded) continue;
        const stripped = await stripMetadataInBrowser(item.loaded.image);
        updated.push({
          ...item,
          status: "done",
          pngUrl: stripped.pngUrl,
          jpgUrl: stripped.jpgUrl,
          pngBlob: stripped.pngBlob,
          jpgBlob: stripped.jpgBlob,
        });
      }
      setItems(updated);
      setPhase("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not strip credentials.");
      setPhase("scanned");
    }
  };

  /** Full removal pass (runs for selected items or retries failed items) */
  const runFullRemoval = async (onlyFailed = false) => {
    if (items.length === 0) return;
    setPhase("removing");
    setError(null);
    setBrushMode(false);

    if (!me?.authenticated) {
      try {
        sessionStorage.setItem(
          PENDING_SESSION_KEY,
          JSON.stringify({ fileName: items[0].file.name, ts: Date.now() })
        );
      } catch {
        // ignore
      }
      await new Promise((r) => setTimeout(r, 900));
      setItems((prev) => prev.map((it) => ({ ...it, status: "locked" })));
      setPhase("locked");
      return;
    }

    const targets = onlyFailed ? items.filter((i) => i.status === "error") : items;
    setBatchProgress({ current: 0, total: targets.length });
    const nextMap = new Map<string, ScannedItem>(items.map((it) => [it.id, it]));
    let anyLocked = false;
    let processedCount = 0;

    for (const item of targets) {
      if (!item.loaded) continue;
      processedCount += 1;
      setBatchProgress({ current: processedCount, total: targets.length });
      nextMap.set(item.id, { ...item, status: "processing", error: undefined });
      setItems(Array.from(nextMap.values()));

      try {
        const modelBlob = await createModelInputBlob(item.loaded.image, 512);
        const hasManualMask = strokes.length > 0 && item.id === items[0].id;
        const maskBlob =
          hasManualMask || removeCornerLogo
            ? await buildCombinedMaskBlob(
                hasManualMask ? strokes : [],
                removeCornerLogo,
                item.loaded.width,
                item.loaded.height
              )
            : null;

        const fd = new FormData();
        fd.append("type", hasManualMask ? "logo_remove" : "deep_clean");
        fd.append("strength", "low");
        fd.append("removeLogo", String(removeCornerLogo || hasManualMask));
        fd.append("allowLockedPreview", "true");
        fd.append("image", item.file, item.file.name);
        fd.append("modelImage", modelBlob, "model.png");
        if (maskBlob) fd.append("mask", maskBlob, "mask.png");
        fd.append("width", String(item.loaded.width));
        fd.append("height", String(item.loaded.height));

        const res = await api.createImageJob(fd);
        if (res.locked || res.job?.locked || !res.job?.signedOutputUrl) {
          anyLocked = true;
          nextMap.set(item.id, { ...item, status: "locked" });
          continue;
        }

        const fullRes =
          removeCornerLogo && !hasManualMask
            ? await compositeCornerLogoFix(
                item.loaded.image,
                res.job.signedOutputUrl,
                LIMITS.defaultMaskPercent
              )
            : await upscaleToOriginalResolution(
                res.job.signedOutputUrl,
                item.loaded.width,
                item.loaded.height
              );

        void api.uploadJobVariants(res.job.id, fullRes.pngBlob, fullRes.jpgBlob).catch(() => {});

        nextMap.set(item.id, {
          ...item,
          status: "done",
          pngUrl: fullRes.pngUrl,
          jpgUrl: fullRes.jpgUrl,
          pngBlob: fullRes.pngBlob,
          jpgBlob: fullRes.jpgBlob,
        });
      } catch (err) {
        nextMap.set(item.id, {
          ...item,
          status: "error",
          error: err instanceof Error ? err.message : "Processing failed",
        });
      }
      setItems(Array.from(nextMap.values()));
    }

    await refresh();
    setPhase(anyLocked ? "locked" : "done");
  };

  const downloadItem = async (item: ScannedItem, forceFormat?: "png" | "jpg" | "webp") => {
    const isPngInput = item.file.type === "image/png";
    const isWebpInput = item.file.type === "image/webp";
    const fmt = forceFormat ?? (isPngInput ? "png" : isWebpInput ? "webp" : "jpg");
    const base = item.file.name.replace(/\.[^.]+$/, "");

    if (fmt === "webp") {
      const sourceBlob = item.pngBlob || item.jpgBlob;
      if (!sourceBlob) return;
      const webpBlob = await convertBlobToWebp(sourceBlob);
      if (!webpBlob) return;
      const url = URL.createObjectURL(webpBlob);
      triggerBlobDownload(url, `${base}-clean.webp`);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return;
    }

    const url = fmt === "png" ? item.pngUrl : item.jpgUrl || item.pngUrl;
    if (!url) return;
    triggerBlobDownload(url, `${base}-clean.${fmt}`);
  };

  const copyCleanedToClipboard = async (item: ScannedItem) => {
    const blob = item.pngBlob || item.jpgBlob;
    if (!blob || typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
      flashToast("Clipboard image copy isn't supported in this browser");
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      flashToast("Cleaned image copied to clipboard");
    } catch {
      flashToast("Could not copy image to clipboard");
    }
  };

  const downloadAllZip = async () => {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const item of items) {
      if (item.status !== "done") continue;
      const isPng = item.file.type === "image/png";
      const blob = isPng ? item.pngBlob : item.jpgBlob || item.pngBlob;
      if (!blob) continue;
      const base = item.file.name.replace(/\.[^.]+$/, "");
      zip.file(`${base}-clean.${isPng ? "png" : "jpg"}`, blob);
    }
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    triggerBlobDownload(url, `beverlyflow-cleaned-${items.length}.zip`);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  // Manual brush pointer handlers
  const getCanvasNormPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const onBrushDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasNormPoint(e);
    const normSize = brushSize / Math.max(200, e.currentTarget.getBoundingClientRect().width);
    setStrokes((prev) => [...prev, { points: [pt], size: normSize }]);
  };

  const onBrushMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasNormPoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, points: [...last.points, pt] };
      return next;
    });
  };

  const onBrushUp = () => {
    drawingRef.current = false;
  };

  const primary = items[0];
  const isBatch = items.length > 1;
  const failedCount = items.filter((i) => i.status === "error").length;
  const doneCount = items.filter((i) => i.status === "done").length;

  // Honest structured detection confidence summary (lead magnet)
  const scanSignals = primary
    ? (() => {
        const hasC2pa = Boolean(primary.localScan?.hasC2pa);
        const hasAiMeta = Boolean(primary.localScan?.hasXmp || primary.localScan?.hasExif);
        const hasSparkle = Boolean(primary.sparkleDetected);
        const score = Math.min(
          98,
          (hasC2pa ? 52 : 12) + (hasAiMeta ? 28 : 0) + (hasSparkle ? 18 : 0)
        );
        const level =
          score >= 70 ? "High AI signal" : score >= 35 ? "Moderate AI signal" : "Metadata clean · check pixels";
        return { hasC2pa, hasAiMeta, hasSparkle, score, level };
      })()
    : null;

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const dropzoneCopy =
    mediaTab === "image"
      ? {
          title: "Drop up to 20 images",
          desc: "Free browser scan for C2PA, EXIF & visible marks — plus diffusion cleaning for invisible watermarks.",
          hint: "Click, drop up to 20 files, Ctrl+V a screenshot, or paste an image URL · PNG · JPG · WebP",
        }
      : mediaTab === "video"
        ? {
            title: "Drop video",
            desc: "Clean MP4 or MOV clips up to 30 seconds via our REST API & MCP workflow.",
            hint: "MP4 · MOV · up to 100 MB · 15 credits / second",
          }
        : {
            title: "Drop audio",
            desc: "Clean MP3, WAV, or M4A audio up to 5 minutes via our REST API & MCP workflow.",
            hint: "MP3 · WAV · M4A · up to 30 MB · 5 credits / minute",
          };

  const primaryFormatLabel =
    primary?.file.type === "image/png"
      ? "PNG"
      : primary?.file.type === "image/webp"
        ? "WebP"
        : "JPG";

  return (
    <div
      id="tool"
      className={
        bareDropzone
          ? "mx-auto w-full max-w-[560px]"
          : compactHero && phase === "idle"
            ? "w-full rounded-[20px] border border-white/15 bg-[#0b0918]/72 p-3.5 sm:p-4 text-[#edf0f5] shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            : "bf-card mx-auto w-full max-w-[780px] p-4 sm:p-5 text-[#edf0f5]"
      }
    >
      {/* Floating toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="mb-3 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/75 px-3.5 py-2 text-xs font-medium text-emerald-200 backdrop-blur-md"
        >
          <Check className="h-3.5 w-3.5 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      {/* First-run 3-step onboarding tooltip banner */}
      {showTour && phase === "idle" && !bareDropzone && !compactHero && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-[#a78bfa]/35 bg-[#6c47ff]/15 px-3.5 py-2.5 text-xs text-slate-200">
          <div className="flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-[#c4b5fd] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-white">Quick start:</span>{" "}
              1. Drop, paste (<kbd className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px]">Ctrl+V</kbd>), or try our sample · 2. Inspect C2PA &amp; SynthID confidence free · 3. Clean &amp; save in original PNG/JPG/WebP.
            </div>
          </div>
          <button
            type="button"
            onClick={dismissTour}
            aria-label="Dismiss quick start tip"
            className="text-slate-400 hover:text-white cursor-pointer p-0.5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Media tabs */}
      {phase === "idle" && mediaTabs.length > 1 && !bareDropzone && (
        <div className="mb-4 flex justify-center">
          <div
            role="tablist"
            aria-label="Media type"
            className="inline-flex items-center gap-1 rounded-[14px] border border-white/10 bg-black/50 p-[5px]"
          >
            {mediaTabs.map((tab) => {
              const active = mediaTab === tab;
              const Icon = tab === "image" ? ImageIcon : tab === "video" ? Video : Music;
              const label = tab === "image" ? "Image" : tab === "video" ? "Video" : "Audio";
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setMediaTab(tab);
                    setError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#6c47ff] text-white shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {pendingNotice && phase === "idle" && (
        <div className="mb-3 rounded-xl border border-[#a78bfa]/40 bg-[#6c47ff]/15 px-3.5 py-2.5 text-[13px] text-slate-100">
          {pendingNotice}
        </div>
      )}

      {/* PHASE: IDLE — DASHED DROPZONE + URL PASTE + SAMPLE */}
      {phase === "idle" && (
        <>
          <button
            type="button"
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files) void handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`group flex w-full flex-col items-center justify-center rounded-[14px] border border-dashed text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] ${
              compactHero
                ? "min-h-[136px] sm:min-h-[148px] px-4 py-5"
                : "min-h-[240px] sm:min-h-[260px] rounded-[16px] border-2 px-6 py-8"
            } ${
              dragActive
                ? "border-[#a78bfa] bg-[#6c47ff]/25"
                : "border-white/22 bg-white/[0.04] hover:border-[#a78bfa]/80 hover:bg-white/[0.07]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple={mediaTab === "image"}
              accept={acceptAttr}
              className="hidden"
              onChange={(e) => {
                if (e.target.files) void handleFiles(e.target.files);
              }}
            />
            <span
              className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#6c47ff] to-[#3b82f6] text-white shadow-lg shadow-[#6c47ff]/35 transition-transform group-hover:scale-105 ${
                compactHero ? "mb-2.5 h-9 w-9" : "mb-3.5 h-11 w-11"
              }`}
            >
              <Upload className={compactHero ? "h-4 w-4" : "h-5 w-5"} />
            </span>
            <span className={compactHero ? "text-[15px] font-semibold text-white" : "text-[18px] font-semibold text-white"}>
              {compactHero ? "Drop or click to upload" : dropzoneCopy.title}
            </span>
            {!compactHero && (
              <span className="mt-1.5 max-w-md text-[13px] text-slate-300">{dropzoneCopy.desc}</span>
            )}
            <span className={compactHero ? "mt-1 text-[11.5px] text-slate-300/90" : "mt-2 text-[11.5px] text-slate-400"}>
              {compactHero ? "PNG, JPG, WebP · up to 20 files · Ctrl+V" : dropzoneCopy.hint}
            </span>
          </button>

          {/* URL import + 1-click Sample Image */}
          {mediaTab === "image" && (
            <div className="mt-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <form onSubmit={handleImportUrl} className="flex flex-1 min-w-0 items-center gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <Link2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder={compactHero ? "Paste image URL…" : "Or paste an HTTPS image URL…"}
                    aria-label="Paste an HTTPS image URL"
                    className={`w-full rounded-xl border border-white/15 bg-white/[0.06] pl-8 pr-2.5 text-xs text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none ${
                      compactHero ? "h-9" : "h-10 sm:text-[13px]"
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={fetchingUrl || !imageUrl.trim()}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50 cursor-pointer ${
                    compactHero ? "h-9" : "h-10 px-3.5"
                  }`}
                >
                  {fetchingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Import"}
                </button>
              </form>
              <button
                type="button"
                disabled={loadingSample}
                onClick={() => void handleLoadSample()}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#a78bfa]/40 bg-[#6c47ff]/25 px-3 text-xs font-semibold text-[#e9d5ff] hover:bg-[#6c47ff]/35 cursor-pointer ${
                  compactHero ? "h-9" : "h-10 px-3.5"
                }`}
              >
                {loadingSample ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {compactHero ? "Sample" : "Try sample image"}
              </button>
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-slate-300/85">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3 w-3 text-emerald-400" />
              Local scan
            </span>
            <span>·</span>
            <span>Auto-deleted 24h</span>
            <span>·</span>
            <span>PNG preserved</span>
          </div>
        </>
      )}

      {/* PHASE: SCANNING IN BROWSER */}
      {phase === "scanning" && (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#a78bfa]" />
          <p className="text-[16px] font-semibold text-white">{scanStepText}</p>
          <p className="text-[13px] text-slate-300">
            Runs in your browser — file has not been uploaded yet.
          </p>
        </div>
      )}

      {/* PHASE: SCANNED / REMOVING / LOCKED / DONE */}
      {(phase === "scanned" || phase === "removing" || phase === "locked" || phase === "done") &&
        primary && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            {/* Left preview pane */}
            <div className="md:col-span-6 flex flex-col justify-center">
              {phase === "done" && primary.loaded && (primary.pngUrl || primary.jpgUrl) ? (
                <BeforeAfterSlider
                  beforeSrc={primary.loaded.objectUrl}
                  afterSrc={primary.pngUrl || primary.jpgUrl || ""}
                  beforeLabel="Original"
                  afterLabel="Cleaned"
                  checkerboard={Boolean(primary.localScan?.hasTransparency)}
                />
              ) : phase === "locked" ? (
                <div className="relative flex min-h-[290px] overflow-hidden flex-col items-center justify-center rounded-2xl border border-[#a78bfa]/40 p-6 text-center">
                  {primary.loaded && (
                    <img
                      src={primary.loaded.objectUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover blur-xl scale-105 opacity-55"
                    />
                  )}
                  <div className="absolute inset-0 bg-[#0d0a1f]/55 backdrop-blur-md" />
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3.5 py-1 text-[12px] font-semibold text-emerald-200 border border-emerald-400/40">
                      <span>SynthID</span>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    </div>
                    <p className="mt-3 text-[16px] font-bold text-white">Processing complete.</p>
                    <p className="mt-2 max-w-[240px] text-[12px] text-slate-200">
                      {me?.authenticated
                        ? "Unlock your cleaned download with the $1 trial, a credit top-up, or any plan."
                        : "Create a free account (3 free credits) to download your cleaned file."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    className={`relative overflow-hidden rounded-2xl border border-white/15 flex items-center justify-center min-h-[290px] ${
                      primary.localScan?.hasTransparency ? "bf-checker" : "bg-[#090b12]"
                    }`}
                  >
                    {primary.loaded && (
                      <img
                        src={primary.loaded.objectUrl}
                        alt={primary.file.name}
                        className="max-h-[320px] w-full object-contain select-none"
                      />
                    )}

                    {/* Manual watermark brush canvas overlay */}
                    {phase === "scanned" && brushMode && (
                      <canvas
                        ref={brushCanvasRef}
                        width={512}
                        height={512}
                        onPointerDown={onBrushDown}
                        onPointerMove={onBrushMove}
                        onPointerUp={onBrushUp}
                        onPointerCancel={onBrushUp}
                        className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
                      />
                    )}

                    {phase === "removing" && (
                      <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="animate-syn-scan h-1/2 w-full bg-gradient-to-b from-transparent via-[#a78bfa]/35 to-transparent border-b-2 border-[#a78bfa]" />
                      </div>
                    )}

                    {phase === "scanned" && !brushMode && (
                      <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-[#0c0a1d]/85 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                        <span className="text-emerald-300">
                          {primary.localScan?.hasC2pa ? "✓ C2PA" : "— C2PA"}
                        </span>
                        <span className="text-white/30">·</span>
                        <span className="text-rose-400">● SynthID</span>
                      </div>
                    )}
                  </div>

                  {/* Brush toolbar on scanned phase */}
                  {phase === "scanned" && !isBatch && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/45 px-3 py-2 text-xs">
                      <button
                        type="button"
                        aria-pressed={brushMode}
                        onClick={() => setBrushMode((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                          brushMode
                            ? "bg-rose-500/25 text-rose-200 border border-rose-400/50"
                            : "bg-white/5 text-slate-200 hover:bg-white/10 border border-white/10"
                        }`}
                      >
                        <Paintbrush className="h-3.5 w-3.5" />
                        {brushMode ? "Brushing mask…" : "Brush watermark area"}
                      </button>

                      {brushMode && (
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                            Size
                            <input
                              type="range"
                              min={12}
                              max={64}
                              value={brushSize}
                              onChange={(e) => setBrushSize(Number(e.target.value))}
                              className="w-16 accent-[#a78bfa]"
                            />
                          </label>
                          <button
                            type="button"
                            disabled={strokes.length === 0}
                            onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                            title="Undo last stroke"
                            className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-200 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                          >
                            <Undo2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={strokes.length === 0}
                            onClick={() => setStrokes([])}
                            title="Clear mask"
                            className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-200 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                          >
                            <Eraser className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      {!brushMode && strokes.length > 0 && (
                        <span className="text-[11px] text-rose-300 font-medium">
                          {strokes.length} custom stroke{strokes.length > 1 ? "s" : ""} armed
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Batch progress queue (up to 20 files) */}
              {isBatch && (
                <div className="mt-3 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-[12px]"
                    >
                      <span className="truncate max-w-[160px] font-medium text-slate-100">
                        {it.file.name}
                      </span>
                      <div className="flex items-center gap-2">
                        {it.status === "processing" && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#a78bfa]" />
                        )}
                        {it.status === "error" && (
                          <span className="text-[11px] font-medium text-rose-300">Failed</span>
                        )}
                        {it.status === "done" && (
                          <button
                            type="button"
                            onClick={() => void downloadItem(it)}
                            className="text-[#c4b5fd] font-semibold hover:text-white hover:underline cursor-pointer"
                          >
                            Save
                          </button>
                        )}
                        {phase === "scanned" && (
                          <button
                            type="button"
                            aria-label="Remove file"
                            onClick={() => {
                              const next = items.filter((x) => x.id !== it.id);
                              if (next.length === 0) resetAll();
                              else setItems(next);
                            }}
                            className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right status & action pane */}
            <div className="md:col-span-6 flex flex-col justify-between md:border-l md:border-white/10 md:pl-5 space-y-4">
              <div>
                <p className="text-[12px] text-slate-400 truncate">
                  <strong className="text-white font-semibold">
                    {isBatch ? `${items.length} images queued` : primary.file.name}
                  </strong>{" "}
                  · {formatBytes(primary.file.size)} · {primaryFormatLabel}
                </p>

                <h3 className="mt-2 text-[20px] font-bold tracking-tight text-white">
                  {phase === "removing"
                    ? isBatch
                      ? `Cleaning ${batchProgress.current} of ${batchProgress.total}…`
                      : "Cleaning watermarks"
                    : phase === "locked"
                      ? "Your clean file is ready"
                      : phase === "done"
                        ? "Cleaned & ready to download"
                        : primary.localScan?.hasC2pa
                          ? "C2PA credentials detected"
                          : "Free AI & Watermark Scan"}
                </h3>
                <p className="mt-0.5 text-[13px] text-slate-300">
                  {phase === "removing"
                    ? "Your cleaned output replaces the preview when ready."
                    : phase === "locked"
                      ? "Disruption pass completed. Unlock below to save the file."
                      : phase === "done"
                        ? "Compare with zoom/pan, copy to clipboard, or download."
                        : "Real local inspection of headers & corner markers before you spend a credit."}
                </p>

                {/* Free Detection Confidence Meter (Lead Magnet) */}
                {phase === "scanned" && scanSignals && (
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/50 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono uppercase tracking-wider text-[10px] text-slate-400">
                        AI Trace Risk Score
                      </span>
                      <span className="font-semibold text-[#c4b5fd]">
                        {scanSignals.score}% · {scanSignals.level}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#ec4899]"
                        style={{ width: `${scanSignals.score}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Status rows: C2PA + SynthID */}
                <div className="mt-3 divide-y divide-white/10 border-t border-b border-white/10">
                  {/* Row 1: C2PA */}
                  <div className="flex items-center justify-between py-2.5 gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          phase === "done"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : primary.localScan?.hasC2pa
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {phase === "done" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : primary.localScan?.hasC2pa ? (
                          "!"
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-white">C2PA / XMP</p>
                        <p className="text-[11.5px] text-slate-400 truncate">
                          {phase === "done"
                            ? "Stripped cleanly"
                            : primary.localScan?.hasC2pa
                              ? primary.localScan.c2paIssuer
                                ? `Signed by ${primary.localScan.c2paIssuer}`
                                : "Content Credentials present"
                              : "No C2PA header found"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-semibold shrink-0 ${
                        phase === "done"
                          ? "text-emerald-300"
                          : primary.localScan?.hasC2pa
                            ? "text-rose-300"
                            : "text-slate-400"
                      }`}
                    >
                      {phase === "done"
                        ? "Removed"
                        : primary.localScan?.hasC2pa
                          ? "Present"
                          : "None"}
                    </span>
                  </div>

                  {/* Row 2: SynthID */}
                  <div className="flex items-center justify-between py-2.5 gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          phase === "done" || phase === "locked"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : phase === "removing"
                              ? "bg-[#6c47ff]/25 text-[#c4b5fd]"
                              : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {phase === "done" || phase === "locked" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : phase === "removing" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "2"
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-white">SynthID</p>
                        <p className="text-[11.5px] text-slate-400 truncate">
                          {phase === "removing"
                            ? elapsedSec < 2
                              ? "Preparing your file…"
                              : elapsedSec < 5
                                ? "Analyzing pixels…"
                                : elapsedSec < 9
                                  ? "Removing watermark…"
                                  : "Finalizing…"
                            : phase === "locked"
                              ? "Clean file ready to unlock"
                              : phase === "done"
                                ? "Invisible watermark disrupted"
                                : "Invisible watermark from Google AI"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-semibold shrink-0 ${
                        phase === "done" || phase === "locked"
                          ? "text-emerald-300"
                          : phase === "removing"
                            ? "font-mono text-slate-300"
                            : "text-rose-300"
                      }`}
                    >
                      {phase === "removing"
                        ? formatTime(elapsedSec)
                        : phase === "locked"
                          ? "🔒 Ready"
                          : phase === "done"
                            ? "Removed"
                            : "Still in the pixels"}
                    </span>
                  </div>
                </div>

                {phase === "removing" && (
                  <div className="mt-3 space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="animate-step-sweep h-full w-1/3 rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300" />
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-slate-400">
                      <span>
                        {elapsedSec < 2
                          ? "Stage 1/4 · Preparing your file"
                          : elapsedSec < 5
                            ? "Stage 2/4 · Analyzing pixels"
                            : elapsedSec < 9
                              ? "Stage 3/4 · Removing watermark"
                              : "Stage 4/4 · Finalizing"}
                      </span>
                      <span className="font-mono">{formatTime(elapsedSec)}</span>
                    </div>
                  </div>
                )}

                {phase === "scanned" && (
                  <label className="mt-3 flex items-center justify-between rounded-[10px] border border-white/10 bg-white/[0.04] px-3 py-2 text-[12px] cursor-pointer">
                    <span className="text-slate-200 font-medium">
                      Also erase visible corner sparkle (mask-composited)
                    </span>
                    <input
                      type="checkbox"
                      checked={removeCornerLogo}
                      onChange={(e) => setRemoveCornerLogo(e.target.checked)}
                      className="h-4 w-4 accent-[#6c47ff]"
                    />
                  </label>
                )}

                <div
                  className={`mt-3 flex items-center gap-3 rounded-[12px] border px-3.5 py-2.5 text-[12px] ${
                    phase === "done" || phase === "locked"
                      ? "border-emerald-400/30 bg-emerald-950/35"
                      : phase === "removing"
                        ? "border-violet-400/35 bg-violet-500/12"
                        : "border-rose-400/25 bg-rose-500/[0.08]"
                  }`}
                >
                  <PlatformMiniStrip />
                  <div>
                    <p className="font-semibold text-white flex items-center gap-1.5">
                      {phase === "scanned" && (
                        <span className="inline-block h-2 w-2 rounded-full bg-rose-400 shrink-0" />
                      )}
                      {phase === "done" || phase === "locked"
                        ? "Clean file ready"
                        : phase === "removing"
                          ? "Removing SynthID"
                          : "SynthID stays embedded."}
                    </p>
                    <p className="text-slate-300 text-[11.5px]">
                      {phase === "done" || phase === "locked"
                        ? "C2PA stripped & pixel pass complete. Files auto-delete in 24h."
                        : phase === "removing"
                          ? "Your clean file replaces the preview once finalized."
                          : "X, Instagram and TikTok can still flag it as AI-generated."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="space-y-2 pt-1">
                {phase === "scanned" && (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="Start over"
                        onClick={resetAll}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-white/15 bg-white/5 text-white hover:bg-white/10 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void (c2paFirst ? runBrowserC2paStrip() : runFullRemoval(false))
                        }
                        className="btn-gradient inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold text-white cursor-pointer"
                      >
                        {c2paFirst
                          ? "Strip C2PA Free in Browser"
                          : me?.authenticated
                            ? `Remove SynthID${isBatch ? ` (${items.length})` : ""} · ${
                                (strokes.length > 0
                                  ? CREDIT_COSTS.logo_remove
                                  : CREDIT_COSTS.deep_clean) * items.length
                              } cr`
                            : "Remove SynthID"}
                      </button>
                    </div>
                    {!c2paFirst && (
                      <button
                        type="button"
                        onClick={() => void runBrowserC2paStrip()}
                        className="w-full text-center text-[12px] font-medium text-slate-300 underline underline-offset-2 hover:text-white cursor-pointer"
                      >
                        Download without C2PA (free, metadata-stripped)
                      </button>
                    )}
                  </>
                )}

                {phase === "removing" && (
                  <button
                    type="button"
                    disabled
                    aria-busy="true"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-white/15 bg-white/5 text-[14px] font-semibold text-slate-300"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Working on it…
                  </button>
                )}

                {phase === "locked" && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="Start over"
                        onClick={resetAll}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-white/15 bg-white/5 text-white hover:bg-white/10 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            me?.authenticated
                              ? "/dashboard/billing"
                              : "/signup?redirect_uri=/"
                          )
                        }
                        className="btn-gradient inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold text-white cursor-pointer"
                      >
                        {me?.authenticated
                          ? "Unlock clean file ($1 trial or top-up)"
                          : "Unlock clean file (3 free credits)"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void runBrowserC2paStrip()}
                      className="w-full text-center text-[12px] font-medium text-slate-300 underline underline-offset-2 hover:text-white cursor-pointer"
                    >
                      Download without C2PA (free)
                    </button>
                  </div>
                )}

                {phase === "done" && (
                  <div className="space-y-2">
                    {isBatch ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void downloadAllZip()}
                          disabled={doneCount === 0}
                          className="btn-gradient inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          <Archive className="h-4 w-4" />
                          Download {doneCount} (ZIP)
                        </button>
                        {failedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => void runFullRemoval(true)}
                            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-amber-400/40 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Retry {failedCount} failed
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            title="Clean another file"
                            onClick={resetAll}
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-white/15 bg-white/5 text-white hover:bg-white/10 cursor-pointer"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void downloadItem(primary)}
                            className="btn-gradient inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold text-white cursor-pointer"
                          >
                            <Download className="h-4 w-4" />
                            Download {primaryFormatLabel}
                          </button>
                          <button
                            type="button"
                            title="Copy cleaned image to clipboard"
                            onClick={() => void copyCleanedToClipboard(primary)}
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-white/15 bg-white/5 text-white hover:bg-white/10 cursor-pointer"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-[11.5px]">
                          <span className="text-slate-400">Also save as:</span>
                          {(["png", "jpg", "webp"] as const).map((fmt) => (
                            <button
                              key={fmt}
                              type="button"
                              onClick={() => void downloadItem(primary, fmt)}
                              className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono uppercase text-slate-200 hover:bg-white/15 hover:text-white cursor-pointer"
                            >
                              {fmt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400 text-center">
                      {BRAND.honestDisclaimer}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-4 flex items-start gap-2.5 rounded-[12px] border border-rose-400/35 bg-rose-950/60 px-3.5 py-3 text-[13px] text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">{error}</div>
        </div>
      )}

      {bareDropzone && phase === "idle" && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-emerald-300 font-medium">
          <ShieldCheck className="h-4 w-4" />
          <span>Checked locally in your browser · {BRAND.name}</span>
        </div>
      )}

      {!compactHero && !bareDropzone && (
        <div className="mt-5 border-t border-white/10 pt-4 text-center">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-slate-400 mb-2.5">
            CLEARS THE HIDDEN WATERMARK FROM
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["Google Gemini", "Nano Banana Pro", "Veo 3", "Imagen 4", "ChatGPT / DALL·E", "Adobe Firefly"].map(
              (gen) => (
                <span
                  key={gen}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-300"
                >
                  {gen}
                </span>
              )
            )}
          </div>
        </div>
      )}

      {phase === "idle" && mediaTab === "image" && !bareDropzone && (
        <div className="mt-3 text-center">
          <Link
            to="/ai-text-rewriter"
            className="text-[12px] text-slate-400 hover:text-[#c4b5fd] transition-colors"
          >
            Looking for our AI text rewriter? Open it here →
          </Link>
        </div>
      )}
    </div>
  );
}
