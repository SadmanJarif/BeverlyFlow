import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Download,
  Film,
  Loader2,
  Lock,
  Minus,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { useAuth } from "../lib/auth-context";
import { formatBytes } from "../lib/utils";
import {
  cleanVideoInBrowser,
  scanVideoContainerLocally,
  type VideoCleanProgress,
} from "../lib/video-cleaner";

type VideoPhase = "idle" | "analyzed" | "processing" | "done_locked" | "done_paid";

const GENERATOR_CHIPS = [
  "ChatGPT",
  "GPT Image",
  "Gemini",
  "Nano Banana",
  "Nano Banana Pro",
  "Imagen",
  "Midjourney",
  "Sora",
  "Veo",
  "Seedance",
] as const;

function PlatformIcons({ muted = false }: { muted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${muted ? "opacity-45 grayscale" : ""}`}>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-[9px] font-bold text-white">
        IG
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 border border-white/20 text-[9px] font-bold text-white">
        TT
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 border border-white/20 text-[9px] font-bold text-white">
        𝕏
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1877f2] text-[9px] font-bold text-white">
        f
      </span>
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ff0000] text-[8px] font-bold text-white">
        ▶
      </span>
    </span>
  );
}

export function VideoCleanerCard() {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [phase, setPhase] = useState<VideoPhase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cleanedUrl, setCleanedUrl] = useState<string | null>(null);
  const [scan, setScan] = useState<{ hasC2pa: boolean; issuer: string | null; durationSec: number } | null>(null);
  const [progress, setProgress] = useState<VideoCleanProgress>({
    stage: "loading",
    percent: 0,
    label: "Preparing your file",
  });
  const [elapsedSec, setElapsedSec] = useState(0);
  const [outputQuality, setOutputQuality] = useState<"720p" | "1080p">("720p");
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (phase !== "processing") {
      setElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (cleanedUrl) URL.revokeObjectURL(cleanedUrl);
    setFile(null);
    setPreviewUrl(null);
    setCleanedUrl(null);
    setScan(null);
    setError(null);
    setPhase("idle");
  };

  const handleVideoSelect = async (selected: File | undefined) => {
    if (!selected) return;
    setError(null);
    const maxBytes = 100 * 1024 * 1024;
    if (selected.size > maxBytes) {
      setError("Video must be 100 MB or smaller.");
      return;
    }
    if (!selected.type.startsWith("video/") && !/\.(mp4|mov|webm)$/i.test(selected.name)) {
      setError("Please upload an MP4, MOV, or WebM video file.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(selected);
    setFile(selected);
    setPreviewUrl(url);
    const scanRes = await scanVideoContainerLocally(selected);
    setScan(scanRes);
    setPhase("analyzed");
  };

  const handleDownloadWithoutC2pa = async () => {
    if (!file) return;
    setError(null);
    setPhase("processing");
    try {
      const blob = await cleanVideoInBrowser(file, {
        maxHeight: 720,
        maxDurationSec: 60,
        metadataOnly: true,
        onProgress: setProgress,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name.replace(/\.[^.]+$/, "")}-no-c2pa.mp4`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setPhase("analyzed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not strip video metadata.");
      setPhase("analyzed");
    }
  };

  const handleRemoveSynthId = async (forceFreePreview = false) => {
    if (!file) return;
    setError(null);
    setPhase("processing");
    let reservedJobId: string | null = null;

    try {
      const reserveRes = await fetch("/api/jobs/video/reserve", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          durationSec: scan?.durationSec ?? 10,
          fileSizeBytes: file.size,
        }),
      }).then((r) => r.json() as Promise<{
        jobId: string;
        mode: "free_preview" | "paid_1080p";
        maxHeight: 720 | 1080;
        maxDurationSec: number;
        locked?: boolean;
      }>);

      reservedJobId = reserveRes.jobId;
      const isPaidRun = !forceFreePreview && reserveRes.mode === "paid_1080p";
      const maxHeight: 720 | 1080 = isPaidRun ? 1080 : 720;
      const maxDurationSec = isPaidRun ? 60 : 10;
      setOutputQuality(maxHeight === 1080 ? "1080p" : "720p");

      const cleanedBlob = await cleanVideoInBrowser(file, {
        maxHeight,
        maxDurationSec,
        metadataOnly: false,
        onProgress: setProgress,
      });

      if (cleanedUrl) URL.revokeObjectURL(cleanedUrl);
      setCleanedUrl(URL.createObjectURL(cleanedBlob));

      await fetch("/api/jobs/video/confirm", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: reservedJobId, succeeded: true }),
      }).catch(() => {});

      await refresh();
      setPhase(reserveRes.locked && !forceFreePreview ? "done_locked" : "done_paid");
    } catch (err) {
      if (reservedJobId) {
        await fetch("/api/jobs/video/confirm", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobId: reservedJobId,
            succeeded: false,
            error: err instanceof Error ? err.message : "Encoding failed",
          }),
        }).catch(() => {});
      }
      setError(err instanceof Error ? err.message : "Video processing failed.");
      setPhase("analyzed");
    }
  };

  const formatTimer = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-4">
      <div className="bf-card mx-auto w-full max-w-[860px] p-4 sm:p-6 text-[#edf0f5]">
        {error && (
          <div className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {phase === "idle" && (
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
              void handleVideoSelect(e.dataTransfer.files[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`group flex w-full min-h-[240px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all cursor-pointer ${
              dragActive
                ? "border-[#a78bfa] bg-[#6c47ff]/20"
                : "border-white/20 bg-white/[0.03] hover:border-[#a78bfa]/75 hover:bg-white/[0.06]"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
              className="hidden"
              onChange={(e) => void handleVideoSelect(e.target.files?.[0])}
            />
            <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6c47ff] to-[#3b82f6] text-white shadow-lg shadow-[#6c47ff]/35 group-hover:scale-105 transition-transform">
              <Upload className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold text-white">Drop an AI video to clean</span>
            <span className="mt-1.5 max-w-md text-xs sm:text-sm text-slate-300">
              Strips C2PA container metadata and runs a browser-local SynthID disruption pass via FFmpeg WASM.
            </span>
            <span className="mt-2 text-xs text-slate-400">
              MP4 · MOV · WebM · up to 100 MB · Free 10 s (720p) · Paid 60 s (1080p)
            </span>
          </button>
        )}

        {phase !== "idle" && file && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {/* LEFT: Video Preview + Status Pill */}
            <div className="md:col-span-6 relative overflow-hidden rounded-2xl border border-white/15 bg-black/40 min-h-[260px] flex items-center justify-center">
              <video
                src={phase === "done_paid" && cleanedUrl ? cleanedUrl : previewUrl || undefined}
                controls={phase !== "done_locked"}
                muted
                playsInline
                className={`max-h-[340px] w-full object-contain ${
                  phase === "done_locked" ? "blur-lg scale-105 opacity-60" : ""
                }`}
              />

              {phase === "done_locked" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0c0a1d]/55 backdrop-blur-md p-4 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                    SynthID ✓
                  </span>
                  <p className="text-base font-bold text-white">Processing complete.</p>
                </div>
              )}

              {/* Bottom-left status pill */}
              <div className="pointer-events-none absolute left-3 bottom-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0c0a1d]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="text-emerald-300">✓ C2PA</span>
                <span className="text-white/30">·</span>
                <span className={phase === "done_paid" || phase === "done_locked" ? "text-emerald-300" : "text-rose-400"}>
                  {phase === "done_paid" || phase === "done_locked" ? "✓ SynthID" : "● SynthID"}
                </span>
              </div>
            </div>

            {/* RIGHT: State Machine */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-4">
              {/* File meta line */}
              <div className="flex items-center gap-2 text-[11.5px] font-mono text-slate-400 truncate">
                <Film className="h-3.5 w-3.5 text-violet-300 shrink-0" />
                <span className="truncate text-slate-200">{file.name}</span>
                <span>·</span>
                <span>{formatBytes(file.size)}</span>
                <span>·</span>
                <span>{scan?.durationSec ?? 10}s</span>
              </div>

              {/* STATE 1: ANALYZED */}
              {phase === "analyzed" && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {scan?.hasC2pa ? "C2PA detected & ready to strip" : "No C2PA found"}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                      SynthID can still be in the video frames. Output is up to{" "}
                      {me?.isPaidUser ? "1080p (60s)" : "720p (10s preview)"}.
                    </p>
                  </div>

                  {/* Checklist */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs">
                      <div className="flex items-center gap-2.5">
                        {scan?.hasC2pa ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-slate-400">
                            <Minus className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <div>
                          <p className="font-semibold text-white">C2PA</p>
                          <p className="text-[11px] text-slate-400">
                            {scan?.hasC2pa
                              ? `Was signed by ${scan.issuer || "AI generator"}`
                              : "No container manifest found"}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-emerald-300">
                        {scan?.hasC2pa ? "Will strip" : "None found"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                          1
                        </span>
                        <div>
                          <p className="font-semibold text-white">SynthID</p>
                          <p className="text-[11px] text-rose-200/80">
                            Invisible watermark in video frames
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-rose-300">Still in frames</span>
                    </div>
                  </div>

                  {/* Warning box */}
                  <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <PlatformIcons />
                      <span className="h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
                    </div>
                    <p className="text-xs text-rose-100 leading-relaxed">
                      SynthID stays embedded. X, Instagram and TikTok can still flag it as AI-generated.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={reset}
                        aria-label="Reset video"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemoveSynthId(false)}
                        className="btn-gradient flex-1 h-11 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        Remove SynthID
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDownloadWithoutC2pa()}
                      className="w-full text-center text-xs font-medium text-slate-300 hover:text-white hover:underline cursor-pointer py-1"
                    >
                      Download without C2PA (free container strip)
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 2: PROCESSING */}
              {phase === "processing" && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">Removing SynthID</h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                      Your clean file replaces the preview.
                    </p>
                  </div>

                  <div className="rounded-xl border border-violet-400/35 bg-violet-500/15 p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-white">
                        <Loader2 className="h-4 w-4 animate-spin text-violet-300" />
                        {progress.label}
                      </span>
                      <span className="font-mono text-violet-200 tabular-nums">
                        {formatTimer(elapsedSec)} · {progress.percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6c47ff] via-fuchsia-400 to-cyan-300 transition-all duration-300"
                        style={{ width: `${Math.max(8, progress.percent)}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-3 space-y-2">
                    <PlatformIcons muted />
                    <p className="text-xs text-violet-100 leading-relaxed">
                      Designed to disrupt the watermark — so X, Instagram and TikTok are less likely to flag it as AI.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/10 text-sm font-semibold text-slate-300 cursor-not-allowed"
                  >
                    Working on it…
                  </button>
                </div>
              )}

              {/* STATE 3: DONE (UNPAID / LOCKED) */}
              {phase === "done_locked" && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">Your video pass is ready</h3>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Designed to remove container metadata and disrupt frame watermarks.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
                      <span className="font-semibold text-white">C2PA</span>
                      <span className="font-semibold text-emerald-300">Removed ✓</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <Lock className="h-3.5 w-3.5 text-emerald-300" />
                        SynthID (1080p)
                      </span>
                      <span className="text-emerald-200">Unlocks with $1 trial or plan</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-100">
                    Clean file ready
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={reset}
                        aria-label="Reset"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/pricing")}
                        className="btn-gradient flex-1 h-11 rounded-xl text-sm font-semibold text-white cursor-pointer"
                      >
                        Unlock with free trial
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-4 text-xs text-slate-300">
                      <button
                        type="button"
                        onClick={() => setPhase("done_paid")}
                        className="hover:text-white underline cursor-pointer"
                      >
                        Try the free 720p version
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownloadWithoutC2pa()}
                        className="hover:text-white underline cursor-pointer"
                      >
                        Download without C2PA
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STATE 4: DONE (PAID / READY) */}
              {phase === "done_paid" && cleanedUrl && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">Clean video ready ({outputQuality})</h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                      Container C2PA stripped and frame disruption pass completed locally in your browser.
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-100 flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-300 shrink-0" />
                    <span>MP4 H.264 + AAC · {outputQuality} · Metadata stripped</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={cleanedUrl}
                      download={`${file.name.replace(/\.[^.]+$/, "")}-clean-${outputQuality}.mp4`}
                      className="btn-gradient flex-1 h-11 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download MP4
                    </a>
                    <button
                      type="button"
                      onClick={reset}
                      className="h-11 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                    >
                      Process another
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Generator Chips Strip */}
      <div className="mx-auto max-w-[860px] text-center space-y-2.5 pt-1">
        <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          CLEARS THE HIDDEN WATERMARK FROM
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {GENERATOR_CHIPS.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11.5px] font-medium text-slate-200 backdrop-blur-md"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
