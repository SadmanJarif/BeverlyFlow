import JSZip from "jszip";
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Archive,
  Check,
  Download,
  Image as ImageIcon,
  Loader2,
  Lock,
  Minus,
  Music,
  RotateCcw,
  ShieldCheck,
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

interface ToolCardProps {
  mediaTabs?: MediaTab[];
  c2paFirst?: boolean;
  bareDropzone?: boolean;
}

type ToolPhase = "idle" | "scanning" | "scanned" | "removing" | "done" | "locked";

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

function PlatformMiniStrip() {
  return (
    <span className="inline-flex items-center -space-x-1.5 shrink-0">
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-[9px] font-bold text-white ring-2 ring-white">
        IG
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#010101] text-[9px] font-bold text-white ring-2 ring-white">
        TT
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1877f2] text-[9px] font-bold text-white ring-2 ring-white">
        f
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ff0000] text-[8px] font-bold text-white ring-2 ring-white">
        ▶
      </span>
    </span>
  );
}

export function ToolCard({
  mediaTabs = ["image", "video", "audio"],
  c2paFirst = false,
  bareDropzone = false,
}: ToolCardProps) {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();

  const [mediaTab, setMediaTab] = useState<MediaTab>(mediaTabs[0] || "image");
  const [phase, setPhase] = useState<ToolPhase>("idle");
  const [scanStepText, setScanStepText] = useState("Loading files…");
  const [items, setItems] = useState<ScannedItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removeCornerLogo, setRemoveCornerLogo] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const resetAll = () => {
    for (const item of items) {
      if (item.loaded?.objectUrl) URL.revokeObjectURL(item.loaded.objectUrl);
      if (item.pngUrl?.startsWith("blob:")) URL.revokeObjectURL(item.pngUrl);
      if (item.jpgUrl?.startsWith("blob:")) URL.revokeObjectURL(item.jpgUrl);
    }
    setItems([]);
    setPhase("idle");
    setError(null);
    setPendingNotice(null);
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

      setScanStepText("Reading credentials (stays in your browser)…");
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

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (phase !== "idle") return;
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

    try {
      await api.consumeMetadataStripQuota({
        fileName: items[0].file.name,
        width: items[0].loaded?.width,
        height: items[0].loaded?.height,
      });

      const updated: ScannedItem[] = [];
      for (const item of items) {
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

  /** Full removal pass (runs even at 0 credits — locks download behind trial/signup paywall) */
  const runFullRemoval = async () => {
    if (items.length === 0) return;
    setPhase("removing");
    setError(null);

    // Anonymous users: run browser strip + show locked preview prompting Sign up (3 free credits)
    if (!me?.authenticated) {
      try {
        sessionStorage.setItem(
          PENDING_SESSION_KEY,
          JSON.stringify({ fileName: items[0].file.name, ts: Date.now() })
        );
      } catch {
        // ignore
      }
      await new Promise((r) => setTimeout(r, 1100));
      setItems((prev) => prev.map((it) => ({ ...it, status: "locked" })));
      setPhase("locked");
      return;
    }

    const updated: ScannedItem[] = [];
    let anyLocked = false;

    for (const item of items) {
      if (!item.loaded) continue;
      try {
        const modelBlob = await createModelInputBlob(item.loaded.image, 512);
        const maskBlob = removeCornerLogo
          ? await createAutoCornerMaskBlob(
              item.loaded.width,
              item.loaded.height,
              LIMITS.defaultMaskPercent,
              512
            )
          : null;

        const fd = new FormData();
        fd.append("type", "deep_clean");
        fd.append("strength", "low");
        fd.append("removeLogo", String(removeCornerLogo));
        fd.append("allowLockedPreview", "true");
        fd.append("image", item.file, item.file.name);
        fd.append("modelImage", modelBlob, "model.png");
        if (maskBlob) fd.append("mask", maskBlob, "mask.png");
        fd.append("width", String(item.loaded.width));
        fd.append("height", String(item.loaded.height));

        const res = await api.createImageJob(fd);
        if (res.locked || res.job?.locked || !res.job?.signedOutputUrl) {
          anyLocked = true;
          updated.push({ ...item, status: "locked" });
          continue;
        }

        // If removeCornerLogo was requested and we want mask-respecting fidelity on the corner,
        // composite cleanly or upscale full-res output while preserving PNG for PNG inputs.
        const fullRes = removeCornerLogo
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

        updated.push({
          ...item,
          status: "done",
          pngUrl: fullRes.pngUrl,
          jpgUrl: fullRes.jpgUrl,
          pngBlob: fullRes.pngBlob,
          jpgBlob: fullRes.jpgBlob,
        });
      } catch (err) {
        updated.push({
          ...item,
          status: "error",
          error: err instanceof Error ? err.message : "Processing failed",
        });
      }
    }

    setItems(updated);
    await refresh();
    setPhase(anyLocked ? "locked" : "done");
  };

  const downloadItem = (item: ScannedItem, forceFormat?: "png" | "jpg") => {
    const isPngInput = item.file.type === "image/png";
    const fmt = forceFormat ?? (isPngInput ? "png" : "jpg");
    const url = fmt === "png" ? item.pngUrl : item.jpgUrl || item.pngUrl;
    if (!url) return;
    const base = item.file.name.replace(/\.[^.]+$/, "");
    triggerBlobDownload(url, `${base}-clean.${fmt}`);
  };

  const downloadAllZip = async () => {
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

  const primary = items[0];
  const isBatch = items.length > 1;
  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const dropzoneCopy =
    mediaTab === "image"
      ? {
          title: "Drop images",
          desc: "Inspect C2PA in your browser and run diffusion regeneration to disrupt invisible watermarks.",
          hint: "click to choose up to 10 or paste one · PNG · JPG · WebP · up to 50 MB",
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

  return (
    <div
      id="tool"
      className={
        bareDropzone
          ? "mx-auto w-full max-w-[540px]"
          : "mx-auto w-full max-w-[760px] rounded-[16px] border border-[#ebebeb] bg-white p-[18px] shadow-card-raised"
      }
    >
      {/* Media tabs (only on idle and when >1 tab configured) */}
      {phase === "idle" && mediaTabs.length > 1 && !bareDropzone && (
        <div className="mb-4 flex justify-center">
          <div
            role="tablist"
            aria-label="Media type"
            className="inline-flex items-center gap-1 rounded-[14px] border border-[#ebebeb] bg-white p-[5px]"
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
                      ? "bg-[#f2efff] text-[#6c47ff] ring-1 ring-[#e7e1ff]"
                      : "text-[#6b6b73] hover:text-[#0d0d0d]"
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
        <div className="mb-3 rounded-xl border border-[#e7e1ff] bg-[#faf9ff] px-3.5 py-2.5 text-[13px] text-[#0d0d0d]">
          {pendingNotice}
        </div>
      )}

      {/* PHASE: IDLE — DASHED DROPZONE */}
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
            className={`group flex w-full min-h-[260px] sm:min-h-[290px] flex-col items-center justify-center rounded-[16px] border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer ui-focus ${
              dragActive
                ? "border-[#6c47ff] bg-[#f2efff]/60"
                : "border-[#d9d4ee] bg-gradient-to-b from-[#faf9ff] to-white hover:border-[#6c47ff]"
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
            <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#6c47ff] text-white shadow-sm transition-transform group-hover:scale-105">
              <Upload className="h-5 w-5" />
            </span>
            <span className="text-[18px] font-semibold text-[#0d0d0d]">
              {dropzoneCopy.title}
            </span>
            <span className="mt-1.5 max-w-md text-[13px] text-[#6b6b73]">
              {dropzoneCopy.desc}
            </span>
            <span className="mt-2 text-[12px] text-[#8a8a93]">{dropzoneCopy.hint}</span>
          </button>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-[#8a8a93]">
            <Lock className="h-3.5 w-3.5" />
            <span>Credentials checked locally in your browser · PNG output preserved for PNGs</span>
          </div>
        </>
      )}

      {/* PHASE: SCANNING IN BROWSER */}
      {phase === "scanning" && (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#6c47ff]" />
          <p className="text-[16px] font-semibold text-[#0d0d0d]">{scanStepText}</p>
          <p className="text-[13px] text-[#6b6b73]">
            Runs in your browser — file has not been uploaded yet.
          </p>
        </div>
      )}

      {/* PHASE: SCANNED / REMOVING / LOCKED / DONE — TWO-COLUMN CARD (matches ui/home-*.png) */}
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
                <div className="relative flex min-h-[290px] flex-col items-center justify-center rounded-[14px] bg-[#f2efff] border border-[#e7e1ff] p-6 text-center">
                  <p className="text-[14px] font-semibold text-[#6c47ff]">Processing complete.</p>
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0d0d0d] border border-[#e7e1ff] shadow-hairline">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#6c47ff]" />
                    <span>Watermarks disrupted</span>
                    <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                  </div>
                  <p className="mt-4 max-w-[230px] text-[12px] text-[#6b6b73]">
                    {me?.authenticated
                      ? "Unlock your cleaned download with the $1 trial or any plan."
                      : "Create a free account (3 free credits) to download your cleaned file."}
                  </p>
                </div>
              ) : (
                <div
                  className={`relative overflow-hidden rounded-[14px] border border-[#ebebeb] flex items-center justify-center min-h-[290px] ${
                    primary.localScan?.hasTransparency ? "bf-checker" : "bg-[#faf9ff]"
                  }`}
                >
                  {primary.loaded && (
                    <img
                      src={primary.loaded.objectUrl}
                      alt={primary.file.name}
                      className="max-h-[320px] w-full object-contain"
                    />
                  )}

                  {/* Vertical purple scan sweep while removing */}
                  {phase === "removing" && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                      <div className="animate-syn-scan h-1/2 w-full bg-gradient-to-b from-transparent via-[#6c47ff]/25 to-transparent border-b-2 border-[#6c47ff]" />
                    </div>
                  )}

                  {/* Bottom-left pill */}
                  {phase === "scanned" && (
                    <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white/95 border border-[#ebebeb] px-3 py-1 text-[11px] font-semibold text-[#0d0d0d] shadow-hairline">
                      <span>{primary.localScan?.hasC2pa ? "● C2PA" : "— C2PA"}</span>
                      <span className="text-[#6c47ff]">● SynthID</span>
                    </div>
                  )}
                </div>
              )}

              {/* Batch strip if multiple files */}
              {isBatch && (
                <div className="mt-3 space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between rounded-lg border border-[#ebebeb] bg-[#faf9ff] px-2.5 py-1.5 text-[12px]"
                    >
                      <span className="truncate max-w-[170px] font-medium text-[#0d0d0d]">
                        {it.file.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {it.status === "done" && (
                          <button
                            type="button"
                            onClick={() => downloadItem(it)}
                            className="text-[#6c47ff] font-semibold hover:underline cursor-pointer"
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
                            className="text-[#8a8a93] hover:text-[#dc2626] cursor-pointer"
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
            <div className="md:col-span-6 flex flex-col justify-between md:border-l md:border-[#ebebeb] md:pl-5 space-y-4">
              <div>
                <p className="text-[12px] text-[#8a8a93] truncate">
                  <strong className="text-[#0d0d0d] font-semibold">
                    {isBatch ? `${items.length} images selected` : primary.file.name}
                  </strong>{" "}
                  · {formatBytes(primary.file.size)} ·{" "}
                  {primary.file.type.replace("image/", "").toUpperCase()}
                </p>

                <h3 className="mt-2 text-[20px] font-bold tracking-tight text-[#0d0d0d]">
                  {phase === "removing"
                    ? "Cleaning watermarks"
                    : phase === "locked"
                      ? "Your clean file is ready"
                      : phase === "done"
                        ? "Cleaned & ready to download"
                        : primary.localScan?.hasC2pa
                          ? "C2PA credentials found"
                          : "No C2PA found"}
                </h3>
                <p className="mt-0.5 text-[13px] text-[#6b6b73]">
                  {phase === "removing"
                    ? "Your cleaned output replaces the preview when ready."
                    : phase === "locked"
                      ? "Disruption pass completed. Unlock below to save the file."
                      : phase === "done"
                        ? "Compare with the slider and save your cleaned copy."
                        : "Invisible SynthID-class signals can still exist in the pixels."}
                </p>

                {/* Status rows: C2PA + SynthID */}
                <div className="mt-4 divide-y divide-[#ebebeb] border-t border-b border-[#ebebeb]">
                  {/* Row 1: C2PA */}
                  <div className="flex items-center justify-between py-3 gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          phase === "done"
                            ? "bg-[#ecfdf3] text-[#16a34a]"
                            : primary.localScan?.hasC2pa
                              ? "bg-[#fef2f2] text-[#dc2626]"
                              : "bg-[#f4f4f6] text-[#8a8a93]"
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
                        <p className="text-[13px] font-semibold text-[#0d0d0d]">C2PA</p>
                        <p className="text-[12px] text-[#8a8a93] truncate">
                          {phase === "done"
                            ? "Stripped cleanly"
                            : primary.localScan?.hasC2pa
                              ? primary.localScan.c2paIssuer
                                ? `Signed by ${primary.localScan.c2paIssuer}`
                                : "Content Credentials present"
                              : "No Content Credentials in this file"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-semibold shrink-0 ${
                        phase === "done"
                          ? "text-[#16a34a]"
                          : primary.localScan?.hasC2pa
                            ? "text-[#dc2626]"
                            : "text-[#8a8a93]"
                      }`}
                    >
                      {phase === "done"
                        ? "Removed"
                        : primary.localScan?.hasC2pa
                          ? "Present"
                          : "None found"}
                    </span>
                  </div>

                  {/* Row 2: SynthID */}
                  <div className="flex items-center justify-between py-3 gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          phase === "done" || phase === "locked"
                            ? "bg-[#ecfdf3] text-[#16a34a]"
                            : phase === "removing"
                              ? "bg-[#f2efff] text-[#6c47ff]"
                              : "bg-[#fef2f2] text-[#dc2626]"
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
                        <p className="text-[13px] font-semibold text-[#0d0d0d]">SynthID</p>
                        <p className="text-[12px] text-[#8a8a93] truncate">
                          {phase === "removing"
                            ? "Running diffusion pass…"
                            : phase === "locked"
                              ? "Unlocks with the $1 trial or any plan"
                              : phase === "done"
                                ? "Diffusion regeneration completed"
                                : "Invisible watermark from AI generators"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-semibold shrink-0 ${
                        phase === "done" || phase === "locked"
                          ? "text-[#16a34a]"
                          : phase === "removing"
                            ? "font-mono text-[#6b6b73]"
                            : "text-[#dc2626]"
                      }`}
                    >
                      {phase === "removing"
                        ? formatTime(elapsedSec)
                        : phase === "locked"
                          ? "🔒 Ready"
                          : phase === "done"
                            ? "Disrupted"
                            : "May be in pixels"}
                    </span>
                  </div>
                </div>

                {/* Progress bar during removing */}
                {phase === "removing" && (
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#f2efff]">
                    <div className="animate-step-sweep h-full w-1/3 rounded-full bg-[#6c47ff]" />
                  </div>
                )}

                {/* Optional corner sparkle toggle on scanned phase */}
                {phase === "scanned" && (
                  <label className="mt-3 flex items-center justify-between rounded-[10px] border border-[#ebebeb] bg-[#faf9ff] px-3 py-2 text-[12px] cursor-pointer">
                    <span className="text-[#0d0d0d] font-medium">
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

                {/* Alert / status callout card matching ui/home-*.png */}
                <div
                  className={`mt-3 flex items-center gap-3 rounded-[12px] border px-3.5 py-2.5 text-[12px] ${
                    phase === "done" || phase === "locked"
                      ? "border-[#bbf7d0] bg-[#ecfdf3]"
                      : phase === "removing"
                        ? "border-[#e7e1ff] bg-[#faf9ff]"
                        : "border-[#fecaca] bg-[#fef2f2]"
                  }`}
                >
                  <PlatformMiniStrip />
                  <div>
                    <p className="font-semibold text-[#0d0d0d]">
                      {phase === "done" || phase === "locked"
                        ? "Clean file ready"
                        : phase === "removing"
                          ? "Running cleaning pass"
                          : "Hidden signals stay embedded"}
                    </p>
                    <p className="text-[#6b6b73]">
                      {phase === "done" || phase === "locked"
                        ? "C2PA stripped and pixel pass complete. Keep your original."
                        : phase === "removing"
                          ? "Stripping C2PA metadata and disrupting SynthID-class patterns."
                          : "Instagram, TikTok, and X read C2PA & watermark signals on upload."}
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
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#ebebeb] bg-white text-[#0d0d0d] hover:bg-[#f4f4f6] cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void (c2paFirst ? runBrowserC2paStrip() : runFullRemoval())
                        }
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] px-4 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors cursor-pointer"
                      >
                        {c2paFirst
                          ? "Strip C2PA Free in Browser"
                          : me?.isPaidUser
                            ? `Clean Image (${CREDIT_COSTS.deep_clean * items.length} credits)`
                            : "Clean Watermark"}
                      </button>
                    </div>
                    {!c2paFirst && (
                      <button
                        type="button"
                        onClick={() => void runBrowserC2paStrip()}
                        className="w-full text-center text-[12px] font-medium text-[#6b6b73] underline underline-offset-2 hover:text-[#0d0d0d] cursor-pointer"
                      >
                        Or strip C2PA / EXIF metadata only (free, in-browser)
                      </button>
                    )}
                  </>
                )}

                {phase === "removing" && (
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-[#ebebeb] bg-[#faf9ff] text-[14px] font-semibold text-[#6b6b73]"
                  >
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
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#ebebeb] bg-white text-[#0d0d0d] hover:bg-[#f4f4f6] cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            me?.authenticated
                              ? "/dashboard#subscription"
                              : "/login?redirect_uri=/"
                          )
                        }
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] px-4 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors cursor-pointer"
                      >
                        {me?.authenticated ? "Unlock with $1 trial" : "Sign up to download (3 free credits)"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void runBrowserC2paStrip()}
                      className="w-full text-center text-[12px] font-medium text-[#6b6b73] underline underline-offset-2 hover:text-[#0d0d0d] cursor-pointer"
                    >
                      Try the free browser C2PA strip instead
                    </button>
                  </div>
                )}

                {phase === "done" && (
                  <div className="space-y-2">
                    {isBatch ? (
                      <button
                        type="button"
                        onClick={() => void downloadAllZip()}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] px-4 text-[14px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
                      >
                        <Archive className="h-4 w-4" />
                        Download all {items.length} (ZIP)
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          title="Clean another file"
                          onClick={resetAll}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#ebebeb] bg-white text-[#0d0d0d] hover:bg-[#f4f4f6] cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadItem(
                              primary,
                              primary.file.type === "image/png" ? "png" : "jpg"
                            )
                          }
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#6c47ff] px-4 text-[14px] font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                          Download {primary.file.type === "image/png" ? "PNG" : "JPG"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadItem(
                              primary,
                              primary.file.type === "image/png" ? "jpg" : "png"
                            )
                          }
                          className="inline-flex h-11 items-center justify-center rounded-[10px] border border-[#ebebeb] bg-white px-3.5 text-[13px] font-semibold text-[#0d0d0d] hover:bg-[#f4f4f6] cursor-pointer"
                        >
                          {primary.file.type === "image/png" ? "JPG" : "PNG"}
                        </button>
                      </div>
                    )}
                    <p className="text-[11px] text-[#8a8a93] text-center">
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
        <div className="mt-4 flex items-start gap-2.5 rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-3 text-[13px] text-[#b91c1c]">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">{error}</div>
        </div>
      )}

      {bareDropzone && phase === "idle" && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-[#15803d] font-medium">
          <ShieldCheck className="h-4 w-4" />
          <span>Checked in your browser · {BRAND.name}</span>
        </div>
      )}

      {phase === "idle" && mediaTab === "image" && !bareDropzone && (
        <div className="mt-3 text-center">
          <Link
            to="/ai-text-rewriter"
            className="text-[12px] text-[#8a8a93] hover:text-[#6c47ff] transition-colors"
          >
            Looking for our AI text rewriter? Open it here →
          </Link>
        </div>
      )}
    </div>
  );
}
