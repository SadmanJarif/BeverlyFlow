import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

export interface VideoCleanProgress {
  stage: "loading" | "stripping" | "encoding" | "finalizing";
  percent: number;
  label: string;
}

export interface VideoCleanOptions {
  maxHeight: 720 | 1080;
  maxDurationSec: number;
  metadataOnly?: boolean;
  onProgress?: (p: VideoCleanProgress) => void;
}

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

async function ensureFfmpeg(onProgress?: (p: VideoCleanProgress) => void): Promise<FFmpeg> {
  if (ffmpegInstance && ffmpegLoaded) return ffmpegInstance;

  onProgress?.({ stage: "loading", percent: 8, label: "Preparing your file" });
  const ffmpeg = new FFmpeg();
  const baseURL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm";

  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  ffmpegInstance = ffmpeg;
  ffmpegLoaded = true;
  return ffmpeg;
}

/** Quick client-side binary scan of the first 256 KB of a video file for C2PA / XMP / Google / OpenAI atoms */
export async function scanVideoContainerLocally(file: File): Promise<{
  hasC2pa: boolean;
  issuer: string | null;
  durationSec: number;
}> {
  const head = new Uint8Array(await file.slice(0, 262144).arrayBuffer());
  const text = new TextDecoder("latin1").decode(head);
  const lower = text.toLowerCase();

  const hasC2pa =
    lower.includes("c2pa") ||
    lower.includes("jumb") ||
    lower.includes("c2ma") ||
    lower.includes("contentcredentials");

  let issuer: string | null = null;
  if (lower.includes("google") || lower.includes("veo") || lower.includes("deepmind")) {
    issuer = "Google LLC";
  } else if (lower.includes("openai") || lower.includes("sora")) {
    issuer = "OpenAI";
  } else if (lower.includes("adobe")) {
    issuer = "Adobe Inc.";
  } else if (lower.includes("runway")) {
    issuer = "Runway";
  } else if (hasC2pa) {
    issuer = "C2PA Manifest";
  }

  // Probe video duration via HTMLVideoElement
  let durationSec = 10;
  try {
    const url = URL.createObjectURL(file);
    durationSec = await new Promise<number>((resolve) => {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => {
        const d = Number.isFinite(v.duration) && v.duration > 0 ? Math.ceil(v.duration) : 10;
        URL.revokeObjectURL(url);
        resolve(d);
      };
      v.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(10);
      };
      v.src = url;
    });
  } catch {
    durationSec = 10;
  }

  return { hasC2pa, issuer, durationSec };
}

/**
 * Browser-local FFmpeg WebAssembly video cleaning pipeline:
 * - Strips container C2PA/XMP/EXIF metadata (-map_metadata -1)
 * - If full pass: applies calibrated light resampling + subtle noise/regrain + H.264/AAC re-encode
 *   designed to disrupt invisible temporal/spatial watermarks while preserving crisp playback.
 */
export async function cleanVideoInBrowser(
  file: File,
  options: VideoCleanOptions
): Promise<Blob> {
  const ffmpeg = await ensureFfmpeg(options.onProgress);
  const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const inName = `input.${ext === "mov" || ext === "webm" ? ext : "mp4"}`;
  const outName = "output-clean.mp4";

  const onFfmpegProgress = ({ progress }: { progress: number }) => {
    const pct = Math.max(15, Math.min(96, Math.round(15 + progress * 80)));
    const stage: VideoCleanProgress["stage"] =
      pct < 35 ? "stripping" : pct < 85 ? "encoding" : "finalizing";
    const label =
      pct < 35
        ? "Analyzing frames"
        : pct < 85
          ? "Removing watermark"
          : "Finalizing";
    options.onProgress?.({ stage, percent: pct, label });
  };

  ffmpeg.on("progress", onFfmpegProgress);

  try {
    options.onProgress?.({ stage: "stripping", percent: 15, label: "Preparing your file" });
    await ffmpeg.writeFile(inName, await fetchFile(file));

    if (options.metadataOnly) {
      await ffmpeg.exec([
        "-i",
        inName,
        "-map_metadata",
        "-1",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        outName,
      ]);
    } else {
      // Scale to target max height (720p free / 1080p paid), subtle regrain noise, strip metadata, fresh H.264 + AAC
      const vf = `scale=-2:'min(${options.maxHeight},ih)',noise=alls=3:allf=t`;
      await ffmpeg.exec([
        "-i",
        inName,
        "-t",
        String(options.maxDurationSec),
        "-map_metadata",
        "-1",
        "-vf",
        vf,
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        "23",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        outName,
      ]);
    }

    options.onProgress?.({ stage: "finalizing", percent: 98, label: "Finalizing" });
    const data = await ffmpeg.readFile(outName);
    const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(String(data));
    return new Blob([bytes.buffer], { type: "video/mp4" });
  } finally {
    ffmpeg.off("progress", onFfmpegProgress);
    await ffmpeg.deleteFile(inName).catch(() => {});
    await ffmpeg.deleteFile(outName).catch(() => {});
  }
}
