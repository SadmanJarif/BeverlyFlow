import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clipboard,
  Download,
  Eraser,
  FileSearch,
  Layers,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import {
  BRAND,
  CREDIT_COSTS,
  DEEP_CLEAN_STRENGTHS,
  LIMITS,
  SUPPORTED_MODEL_CHIPS,
  type DeepCleanStrengthKey,
} from "../../shared/config";
import type { JobRecord, ScanReport } from "../../shared/types";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth-context";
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
import { MaskEditor, type MaskEditorHandle } from "./MaskEditor";
import { TurnstileWidget } from "./TurnstileWidget";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Progress, Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/controls";

export type CleanerTab = "scan" | "metadata" | "logo_remove" | "deep_clean" | "batch";

interface ImageCleanerToolProps {
  defaultTab?: CleanerTab;
}

interface ProcessedOutput {
  beforeUrl: string;
  afterUrl: string;
  pngUrl: string;
  jpgUrl: string;
  width: number;
  height: number;
  modeLabel: string;
  wasUpscaled?: boolean;
  job?: JobRecord;
}

interface BatchItem {
  id: string;
  file: File;
  status: "queued" | "processing" | "done" | "error";
  progress: number;
  error?: string;
  pngUrl?: string;
  jpgUrl?: string;
}

export function ImageCleanerTool({ defaultTab = "scan" }: ImageCleanerToolProps) {
  const { me, refresh } = useAuth();
  const [activeTab, setActiveTab] = useState<CleanerTab>(defaultTab);
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedImageInfo | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Scan state
  const [scanReport, setScanReport] = useState<ScanReport | null>(null);

  // Logo remove & Deep clean controls
  const [maskPercent, setMaskPercent] = useState<number>(LIMITS.defaultMaskPercent);
  const [strength, setStrength] = useState<DeepCleanStrengthKey>("low");
  const [deepCleanRemoveLogo, setDeepCleanRemoveLogo] = useState(true);
  const maskEditorRef = useRef<MaskEditorHandle | null>(null);

  // Result state
  const [output, setOutput] = useState<ProcessedOutput | null>(null);

  // Batch queue state (paid users up to 10 images)
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [batchMode, setBatchMode] = useState<"metadata" | "logo_remove" | "deep_clean">("deep_clean");
  const [batchRunning, setBatchRunning] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const batchInputRef = useRef<HTMLInputElement | null>(null);

  const resetCurrentFile = () => {
    if (loaded?.objectUrl) URL.revokeObjectURL(loaded.objectUrl);
    if (output?.pngUrl.startsWith("blob:")) URL.revokeObjectURL(output.pngUrl);
    if (output?.jpgUrl.startsWith("blob:")) URL.revokeObjectURL(output.jpgUrl);
    setFile(null);
    setLoaded(null);
    setScanReport(null);
    setOutput(null);
    setError(null);
    setStatusMessage("");
    setProgress(0);
  };

  const runFreeScan = async (targetFile: File, imgInfo: LoadedImageInfo) => {
    setBusy(true);
    setError(null);
    setProgress(35);
    setStatusMessage("Scanning binary headers for C2PA, EXIF, XMP & sparkle markers…");
    try {
      const sparkleHeuristic = detectBottomRightSparkle(imgInfo.image);
      const fd = new FormData();
      fd.append("image", targetFile);
      fd.append("width", String(imgInfo.width));
      fd.append("height", String(imgInfo.height));
      fd.append("sparkleHeuristic", JSON.stringify(sparkleHeuristic));
      if (turnstileToken) fd.append("turnstileToken", turnstileToken);

      const res = await api.scanImage(fd);
      setScanReport(res.report);
      setProgress(100);
      setStatusMessage("Scan complete.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not scan image.");
    } finally {
      setBusy(false);
    }
  };

  const handleSelectFile = async (selected: File) => {
    setError(null);
    if (!LIMITS.allowedImageTypes.includes(selected.type)) {
      setError("Please upload a PNG, JPEG, or WebP image.");
      return;
    }
    if (selected.size > LIMITS.maxImageBytes) {
      setError("Image is larger than 15 MB. Please choose a smaller file.");
      return;
    }

    try {
      const imgInfo = await loadImageFromFile(selected);
      if (loaded?.objectUrl) URL.revokeObjectURL(loaded.objectUrl);
      setFile(selected);
      setLoaded(imgInfo);
      setOutput(null);
      setScanReport(null);
      await runFreeScan(selected, imgInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const handleTryDemoSample = async () => {
    setError(null);
    try {
      const res = await fetch("/demo-before.jpg");
      const blob = await res.blob();
      const sampleFile = new File([blob], "gemini-sample-demo.jpg", { type: "image/jpeg" });
      await handleSelectFile(sampleFile);
    } catch {
      setError("Could not load demo sample image.");
    }
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (activeTab === "batch") return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const pasted = item.getAsFile();
          if (pasted) {
            e.preventDefault();
            void handleSelectFile(pasted);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  /** Free browser-only metadata strip (3/day per IP without login, unlimited when signed in) */
  const handleMetadataStrip = async () => {
    if (!file || !loaded) return;
    setBusy(true);
    setError(null);
    setProgress(25);
    setStatusMessage("Checking free daily quota…");

    try {
      const quota = await api.consumeMetadataStripQuota({
        turnstileToken: turnstileToken || undefined,
        fileName: file.name,
        width: loaded.width,
        height: loaded.height,
      });

      setProgress(65);
      setStatusMessage("Re-encoding clean pixels locally in your browser…");
      const stripped = await stripMetadataInBrowser(loaded.image);

      setOutput({
        beforeUrl: loaded.objectUrl,
        afterUrl: stripped.pngUrl,
        pngUrl: stripped.pngUrl,
        jpgUrl: stripped.jpgUrl,
        width: loaded.width,
        height: loaded.height,
        modeLabel: "Metadata Stripped (Browser-Only)",
      });

      setScanReport((prev) =>
        prev ? { ...prev, remainingFreeStripsToday: quota.remaining } : prev
      );
      setProgress(100);
      setStatusMessage("All C2PA, EXIF, XMP & PNG text metadata stripped locally.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Metadata strip failed.");
    } finally {
      setBusy(false);
    }
  };

  /** Server-side Workers AI job for Visible Logo Remove (1 credit) or Deep Clean (3 credits) */
  const handleAiJob = async (jobType: "logo_remove" | "deep_clean") => {
    if (!file || !loaded) return;
    if (!me?.authenticated) {
      setError("Please sign in first (new accounts get 5 free credits + 1 free credit daily).");
      return;
    }

    setBusy(true);
    setError(null);
    setProgress(15);
    setStatusMessage("Preparing image and mask…");

    try {
      const modelBlob = await createModelInputBlob(loaded.image, 512);
      let maskBlob: Blob | null = null;
      let customMaskPainted = false;

      if (jobType === "logo_remove" && maskEditorRef.current) {
        maskBlob = await maskEditorRef.current.exportMaskBlob();
        customMaskPainted = maskEditorRef.current.hasCustomStrokes();
      } else if (jobType === "logo_remove" || (jobType === "deep_clean" && deepCleanRemoveLogo)) {
        maskBlob = await createAutoCornerMaskBlob(loaded.width, loaded.height, maskPercent, 512);
      }

      const fd = new FormData();
      fd.append("type", jobType);
      fd.append("image", file, file.name);
      fd.append("modelImage", modelBlob, "model-input.png");
      if (maskBlob) fd.append("mask", maskBlob, "mask.png");
      fd.append("width", String(loaded.width));
      fd.append("height", String(loaded.height));
      fd.append("maskPercent", String(maskPercent));
      fd.append("customMaskPainted", String(customMaskPainted));
      fd.append("removeLogo", String(jobType === "logo_remove" ? true : deepCleanRemoveLogo));
      fd.append("strength", strength);
      if (turnstileToken) fd.append("turnstileToken", turnstileToken);

      setProgress(45);
      setStatusMessage(
        jobType === "logo_remove"
          ? "Running Workers AI inpainting to erase visible logo…"
          : `Running Deep Clean (${DEEP_CLEAN_STRENGTHS[strength].label} strength) on Cloudflare Workers AI…`
      );

      const { job } = await api.createImageJob(fd);
      const rawOutputUrl = job.signedOutputUrl || job.signedPngUrl || job.signedJpgUrl;
      if (!rawOutputUrl) {
        throw new Error("Processed file URL missing from server response.");
      }

      setProgress(80);
      setStatusMessage(
        `Preserving original ${loaded.width}×${loaded.height} resolution & generating PNG + JPG…`
      );

      const fullRes = await upscaleToOriginalResolution(rawOutputUrl, loaded.width, loaded.height);

      // Persist full-resolution PNG + JPG variants back to private R2 for 24h Dashboard re-downloads
      void api.uploadJobVariants(job.id, fullRes.pngBlob, fullRes.jpgBlob).catch(() => {});

      setOutput({
        beforeUrl: loaded.objectUrl,
        afterUrl: fullRes.pngUrl,
        pngUrl: fullRes.pngUrl,
        jpgUrl: fullRes.jpgUrl,
        width: loaded.width,
        height: loaded.height,
        wasUpscaled: fullRes.wasUpscaled,
        job,
        modeLabel:
          jobType === "logo_remove"
            ? "Visible Logo Removed"
            : `Deep Clean (${DEEP_CLEAN_STRENGTHS[strength].label})`,
      });

      setProgress(100);
      setStatusMessage("Done! Drag the slider below to compare before & after.");
      await refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Processing failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  /** Batch upload queue loop (up to 10 images for paid users) */
  const handleAddBatchFiles = (filesList: FileList | null) => {
    if (!filesList) return;
    const maxBatch = me?.isPaidUser ? LIMITS.maxBatchPaid : LIMITS.maxBatchFree;
    const valid = Array.from(filesList).filter(
      (f) => LIMITS.allowedImageTypes.includes(f.type) && f.size <= LIMITS.maxImageBytes
    );
    const next: BatchItem[] = valid.slice(0, maxBatch).map((f) => ({
      id: crypto.randomUUID(),
      file: f,
      status: "queued",
      progress: 0,
    }));
    setBatchItems((prev) => [...prev, ...next].slice(0, maxBatch));
  };

  const runBatchQueue = async () => {
    if (!me?.authenticated || !me.isPaidUser || batchItems.length === 0) return;
    setBatchRunning(true);
    setError(null);

    for (const item of batchItems) {
      if (item.status === "done") continue;

      setBatchItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: "processing", progress: 25 } : x))
      );

      try {
        const info = await loadImageFromFile(item.file);
        if (batchMode === "metadata") {
          const stripped = await stripMetadataInBrowser(info.image);
          URL.revokeObjectURL(info.objectUrl);
          setBatchItems((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? { ...x, status: "done", progress: 100, pngUrl: stripped.pngUrl, jpgUrl: stripped.jpgUrl }
                : x
            )
          );
        } else {
          const modelBlob = await createModelInputBlob(info.image, 512);
          const maskBlob = await createAutoCornerMaskBlob(info.width, info.height, maskPercent, 512);
          const fd = new FormData();
          fd.append("type", batchMode);
          fd.append("isBatch", "true");
          fd.append("image", item.file, item.file.name);
          fd.append("modelImage", modelBlob, "model.png");
          fd.append("mask", maskBlob, "mask.png");
          fd.append("width", String(info.width));
          fd.append("height", String(info.height));
          fd.append("maskPercent", String(maskPercent));
          fd.append("removeLogo", "true");
          fd.append("strength", strength);
          if (turnstileToken) fd.append("turnstileToken", turnstileToken);

          const { job } = await api.createImageJob(fd);
          const url = job.signedOutputUrl || job.signedPngUrl || job.signedJpgUrl;
          if (!url) throw new Error("Missing processed output URL");

          const upscaled = await upscaleToOriginalResolution(url, info.width, info.height);
          void api.uploadJobVariants(job.id, upscaled.pngBlob, upscaled.jpgBlob).catch(() => {});
          URL.revokeObjectURL(info.objectUrl);

          setBatchItems((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? { ...x, status: "done", progress: 100, pngUrl: upscaled.pngUrl, jpgUrl: upscaled.jpgUrl }
                : x
            )
          );
        }
      } catch (err) {
        setBatchItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? {
                  ...x,
                  status: "error",
                  progress: 0,
                  error: err instanceof Error ? err.message : "Failed",
                }
              : x
          )
        );
      }
    }

    await refresh();
    setBatchRunning(false);
  };

  const baseDownloadName = (file?.name || "beverlyflow-image").replace(/\.[^.]+$/, "");

  return (
    <Card className="p-4 sm:p-6 border-white/10">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as CleanerTab)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="scan">
              <FileSearch className="h-3.5 w-3.5" />
              Free Scan
            </TabsTrigger>
            <TabsTrigger value="metadata">
              <ShieldCheck className="h-3.5 w-3.5" />
              Metadata Strip
            </TabsTrigger>
            <TabsTrigger value="logo_remove">
              <Eraser className="h-3.5 w-3.5" />
              Logo Remove
            </TabsTrigger>
            <TabsTrigger value="deep_clean">
              <Wand2 className="h-3.5 w-3.5" />
              Deep Clean
            </TabsTrigger>
            <TabsTrigger value="batch">
              <Layers className="h-3.5 w-3.5" />
              Batch (10)
            </TabsTrigger>
          </TabsList>

          {file && activeTab !== "batch" && (
            <Button variant="ghost" size="sm" onClick={resetCurrentFile}>
              <X className="h-3.5 w-3.5" />
              Clear Image
            </Button>
          )}
        </div>

        {/* Shared Drag & Drop Upload Box (shown when no file loaded and not on Batch tab) */}
        {activeTab !== "batch" && !file && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) void handleSelectFile(dropped);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 sm:py-16 text-center transition-all cursor-pointer ${
              dragActive
                ? "border-[#3B82F6] bg-blue-500/10"
                : "border-white/15 bg-zinc-950/60 hover:border-blue-500/50 hover:bg-zinc-900/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleSelectFile(f);
              }}
            />
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 border border-blue-500/30 text-blue-400 group-hover:scale-105 transition-transform">
              <Upload className="h-6 w-6" />
            </div>
            <p className="text-base sm:text-lg font-semibold text-white">
              Drop an AI image here, click to browse, or press Ctrl+V to paste
            </p>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 max-w-lg">
              PNG, JPG, or WebP up to 15 MB.{" "}
              <strong className="text-zinc-200">
                Free scan. You pay only for the pixel pass.
              </strong>
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Choose Image
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleTryDemoSample();
                }}
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                Try Demo Gemini Sample
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 max-w-xl">
              <span className="text-[11px] text-zinc-500 mr-1 flex items-center gap-1">
                <Clipboard className="h-3 w-3" /> Works on exports from:
              </span>
              {SUPPORTED_MODEL_CHIPS.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-zinc-900/90 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Turnstile check (rendered unobtrusively when configured) */}
        {me?.turnstileSiteKey && activeTab !== "batch" && (
          <div className="mt-3 flex justify-center">
            <TurnstileWidget
              siteKey={me.turnstileSiteKey}
              onToken={setTurnstileToken}
            />
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {/* Progress state */}
        {busy && (
          <div className="mt-4 space-y-2 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <div className="flex items-center justify-between text-xs text-blue-200">
              <span className="flex items-center gap-2 font-medium">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
                {statusMessage || "Processing…"}
              </span>
              <span className="font-mono">{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* Loaded File Header */}
        {file && loaded && activeTab !== "batch" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950/80 border border-white/8 px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <img
                src={loaded.objectUrl}
                alt={file.name}
                className="h-10 w-10 rounded-lg object-cover border border-white/10"
              />
              <div>
                <p className="font-medium text-white truncate max-w-[220px] sm:max-w-sm">
                  {file.name}
                </p>
                <p className="text-zinc-400">
                  {loaded.width} × {loaded.height}px · {formatBytes(file.size)} · {file.type}
                </p>
              </div>
            </div>
            {scanReport && (
              <Badge
                variant={
                  scanReport.riskLevel === "detected"
                    ? "destructive"
                    : scanReport.riskLevel === "low"
                      ? "warning"
                      : "success"
                }
              >
                {scanReport.riskLevel === "detected"
                  ? "AI Signals Detected"
                  : scanReport.riskLevel === "low"
                    ? "Standard Metadata Found"
                    : "Clean"}
              </Badge>
            )}
          </div>
        )}

        {/* TAB 1: LIVE 3-LAYER SCAN PANEL */}
        <TabsContent value="scan">
          {scanReport && (
            <div className="space-y-4">
              {/* 3-layer cards: Visible Logo, C2PA/Metadata, SynthID-class signal */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Layer 1: Visible Logo */}
                <div className="rounded-xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        1. Visible Logo
                      </span>
                      <Badge
                        variant={
                          scanReport.sparkleHeuristic.likelyDetected ? "destructive" : "success"
                        }
                      >
                        {scanReport.sparkleHeuristic.likelyDetected
                          ? `Likely (${Math.round(scanReport.sparkleHeuristic.confidence * 100)}%)`
                          : "Not detected"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                      {scanReport.sparkleHeuristic.reason}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                    <span className="text-xs font-mono text-blue-300">
                      {CREDIT_COSTS.logo_remove} credit
                    </span>
                    <Button
                      size="sm"
                      variant={scanReport.sparkleHeuristic.likelyDetected ? "default" : "outline"}
                      onClick={() => setActiveTab("logo_remove")}
                    >
                      Fix Logo
                    </Button>
                  </div>
                </div>

                {/* Layer 2: C2PA / EXIF / XMP Metadata */}
                <div className="rounded-xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        2. C2PA / Metadata
                      </span>
                      <Badge
                        variant={
                          scanReport.hasC2pa || scanReport.hasGoogleAiSignature || scanReport.hasOpenAiSignature
                            ? "destructive"
                            : scanReport.hasExif || scanReport.hasXmp
                              ? "warning"
                              : "success"
                        }
                      >
                        {scanReport.hasC2pa
                          ? "C2PA Present"
                          : scanReport.hasExif || scanReport.hasXmp
                            ? "EXIF / XMP Found"
                            : "Clean"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                      {scanReport.detectedGenerator
                        ? `Generator signature: ${scanReport.detectedGenerator}.`
                        : "Inspects JUMBF/C2PA manifests, EXIF, XMP, and PNG prompt chunks."}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                    <span className="text-xs font-mono text-emerald-400">0 credits (Free)</span>
                    <Button size="sm" variant="secondary" onClick={() => setActiveTab("metadata")}>
                      Strip Free
                    </Button>
                  </div>
                </div>

                {/* Layer 3: SynthID / Invisible Pixel Signal */}
                <div className="rounded-xl bg-zinc-950/90 border border-white/10 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        3. SynthID / Pixel Signal
                      </span>
                      <Badge
                        variant={
                          scanReport.hasGoogleAiSignature || scanReport.sparkleHeuristic.likelyDetected
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {scanReport.hasGoogleAiSignature || scanReport.sparkleHeuristic.likelyDetected
                          ? "Likely Present"
                          : "Unverifiable"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                      Imperceptible pixel patterns survive metadata strips. Deep Clean runs a light
                      regeneration pass to disrupt them.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                    <span className="text-xs font-mono text-blue-300">
                      {CREDIT_COSTS.deep_clean} credits
                    </span>
                    <Button size="sm" onClick={() => setActiveTab("deep_clean")}>
                      Deep Clean
                    </Button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-zinc-950/80 border border-white/8 p-4">
                <div className="flex items-start gap-2.5">
                  {scanReport.riskLevel === "clean" ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-white">Scan Summary</p>
                    <p className="mt-1 text-xs sm:text-sm text-zinc-400">{scanReport.summary}</p>
                    <p className="mt-1 text-[11px] text-zinc-500">{BRAND.honestDisclaimer}</p>
                  </div>
                </div>

                {scanReport.findings.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-white/8 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Detected Tags &amp; Markers ({scanReport.findings.length})
                    </p>
                    <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                      {scanReport.findings.map((f, idx) => (
                        <div
                          key={`${f.key}-${idx}`}
                          className="rounded-lg bg-black/60 border border-white/[0.06] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-blue-300">{f.key}</span>
                            <Badge
                              variant={
                                f.severity === "high"
                                  ? "destructive"
                                  : f.severity === "medium"
                                    ? "warning"
                                    : "secondary"
                              }
                            >
                              {f.category.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="mt-1 text-zinc-400 break-all">{f.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </TabsContent>

        {/* TAB 2: FREE METADATA STRIP */}
        <TabsContent value="metadata">
          {file && loaded && (
            <div className="space-y-4 rounded-xl bg-zinc-950/70 border border-white/8 p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Browser-Side Metadata Strip (Zero Server Cost)
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Redraws raw pixels onto a clean local canvas and exports fresh PNG + JPG (95%
                    quality) with zero C2PA, EXIF, XMP, or prompt chunks.
                  </p>
                </div>
                <Badge variant="success">
                  {me?.authenticated
                    ? "Unlimited (Signed In)"
                    : `${scanReport?.remainingFreeStripsToday ?? LIMITS.metadataStripPerDayPerIp} / ${LIMITS.metadataStripPerDayPerIp} free today`}
                </Badge>
              </div>
              <Button disabled={busy} onClick={() => void handleMetadataStrip()}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Strip All Metadata Now — Free
              </Button>
            </div>
          )}
        </TabsContent>

        {/* TAB 3: VISIBLE LOGO REMOVE */}
        <TabsContent value="logo_remove">
          {file && loaded && (
            <div className="space-y-4">
              <MaskEditor
                ref={maskEditorRef}
                image={loaded.image}
                maskPercent={maskPercent}
                onMaskPercentChange={setMaskPercent}
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-zinc-950/80 border border-white/8 p-4">
                <div className="text-xs text-zinc-400">
                  <p className="text-sm font-medium text-white">
                    Visible Logo Remove ({CREDIT_COSTS.logo_remove} credit · up to{" "}
                    {LIMITS.logoRemovePerDayFree}/day free)
                  </p>
                  <p className="mt-0.5">
                    Auto-masks the bottom-right sparkle region and lets you refine with the brush
                    before Workers AI inpainting.
                  </p>
                </div>
                {me?.authenticated ? (
                  <Button disabled={busy} onClick={() => void handleAiJob("logo_remove")}>
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Eraser className="h-4 w-4" />
                    )}
                    Remove Logo ({CREDIT_COSTS.logo_remove} credit)
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/login">
                      <Lock className="h-4 w-4" />
                      Sign in (5 Free Credits)
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </TabsContent>

        {/* TAB 4: DEEP CLEAN */}
        <TabsContent value="deep_clean">
          {file && loaded && (
            <div className="space-y-4 rounded-xl bg-zinc-950/80 border border-white/8 p-4">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Deep Clean Pipeline — Metadata + Logo + Light Regeneration
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  Strips all provenance headers, optionally removes the bottom-right sparkle, and
                  runs a light image-to-image regeneration pass that disrupts invisible AI
                  watermarks (such as SynthID) while preserving original resolution.
                </p>
              </div>

              {/* Strength Selector (Low / Medium / High) */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-300">
                  Regeneration Strength (default Low keeps image visually identical)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["low", "medium", "high"] as DeepCleanStrengthKey[]).map((key) => {
                    const preset = DEEP_CLEAN_STRENGTHS[key];
                    const selected = strength === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStrength(key)}
                        className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                          selected
                            ? "border-[#3B82F6] bg-blue-500/15 text-white"
                            : "border-white/10 bg-black/50 text-zinc-400 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{preset.label}</span>
                          {key === "low" && <Badge variant="default">Default</Badge>}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-zinc-400">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/8 bg-black/40 px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-medium text-white">
                    Also erase bottom-right sparkle logo ({maskPercent}% corner)
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Recommended for Gemini &amp; Nano Banana images
                  </p>
                </div>
                <Switch checked={deepCleanRemoveLogo} onCheckedChange={setDeepCleanRemoveLogo} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-zinc-500">
                  Honest note: regeneration disrupts invisible watermarks; no tool can guarantee
                  undetectability across future detectors.
                </p>
                {me?.authenticated ? (
                  <Button disabled={busy} onClick={() => void handleAiJob("deep_clean")}>
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Wand2 className="h-4 w-4" />
                    )}
                    Run Deep Clean ({CREDIT_COSTS.deep_clean} credits)
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/login">
                      <Lock className="h-4 w-4" />
                      Sign in (5 Free Credits)
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </TabsContent>

        {/* TAB 5: BATCH UPLOAD (UP TO 10 IMAGES FOR PAID USERS) */}
        <TabsContent value="batch">
          <div className="space-y-4">
            {!me?.isPaidUser && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-blue-500/25 bg-blue-500/10 p-4 text-sm">
                <div>
                  <p className="font-semibold text-white">
                    Batch Upload (up to 10 images) is a Paid Pack feature
                  </p>
                  <p className="text-xs text-blue-200/80 mt-0.5">
                    Purchase any credit pack or join the launch waitlist on the Pricing page to
                    unlock 10-image sequential queue processing.
                  </p>
                </div>
                <Button size="sm" asChild>
                  <Link to="/pricing">View Credit Packs</Link>
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950/80 border border-white/8 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-zinc-400">Batch mode:</span>
                {(
                  [
                    ["metadata", "Metadata Strip (0 cr)"],
                    ["logo_remove", `Logo Remove (${CREDIT_COSTS.logo_remove} cr)`],
                    ["deep_clean", `Deep Clean (${CREDIT_COSTS.deep_clean} cr)`],
                  ] as const
                ).map(([m, label]) => (
                  <Button
                    key={m}
                    size="sm"
                    variant={batchMode === m ? "default" : "outline"}
                    onClick={() => setBatchMode(m)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={batchInputRef}
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleAddBatchFiles(e.target.files)}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!me?.isPaidUser || batchRunning}
                  onClick={() => batchInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Add Images ({batchItems.length}/{LIMITS.maxBatchPaid})
                </Button>
                <Button
                  size="sm"
                  disabled={!me?.isPaidUser || batchRunning || batchItems.length === 0}
                  onClick={() => void runBatchQueue()}
                >
                  {batchRunning ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Layers className="h-3.5 w-3.5" />
                  )}
                  Process Queue
                </Button>
              </div>
            </div>

            {batchItems.length > 0 && (
              <div className="space-y-2">
                {batchItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950/80 border border-white/8 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-white truncate">{item.file.name}</p>
                      <p className="text-zinc-500">
                        {formatBytes(item.file.size)}
                        {item.error ? ` · ${item.error}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          item.status === "done"
                            ? "success"
                            : item.status === "error"
                              ? "destructive"
                              : item.status === "processing"
                                ? "default"
                                : "secondary"
                        }
                      >
                        {item.status}
                      </Badge>
                      {item.pngUrl && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            triggerBlobDownload(
                              item.pngUrl!,
                              `${item.file.name.replace(/\.[^.]+$/, "")}-clean.png`
                            )
                          }
                        >
                          PNG
                        </Button>
                      )}
                      {item.jpgUrl && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            triggerBlobDownload(
                              item.jpgUrl!,
                              `${item.file.name.replace(/\.[^.]+$/, "")}-clean.jpg`
                            )
                          }
                        >
                          JPG
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* RESULT VIEW: BEFORE / AFTER SLIDER + PNG & JPG DOWNLOADS */}
        {output && activeTab !== "batch" && (
          <div className="mt-6 space-y-4 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="success">{output.modeLabel}</Badge>
                  <span className="text-xs text-zinc-400">
                    {output.width} × {output.height}px
                    {output.wasUpscaled ? " (upscaled to original resolution)" : ""}
                  </span>
                </div>
                {statusMessage && (
                  <p className="mt-1 text-xs text-zinc-400">{statusMessage}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => triggerBlobDownload(output.pngUrl, `${baseDownloadName}-clean.png`)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PNG
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => triggerBlobDownload(output.jpgUrl, `${baseDownloadName}-clean.jpg`)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download JPG (95%)
                </Button>
              </div>
            </div>

            <BeforeAfterSlider
              beforeSrc={output.beforeUrl}
              afterSrc={output.afterUrl}
              beforeLabel="Before (Original)"
              afterLabel={`After (${output.modeLabel})`}
            />
          </div>
        )}
      </Tabs>
    </Card>
  );
}
