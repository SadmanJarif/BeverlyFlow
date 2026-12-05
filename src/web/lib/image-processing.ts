import type { SparkleHeuristic } from "../../shared/types";

export interface LoadedImageInfo {
  image: HTMLImageElement;
  width: number;
  height: number;
  objectUrl: string;
}

export function loadImageFromFile(file: File | Blob): Promise<LoadedImageInfo> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        image: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        objectUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode image file."));
    };
    img.src = objectUrl;
  });
}

export function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load processed image."));
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: "image/png" | "image/jpeg",
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Canvas encoding failed"));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Browser-only metadata strip: redraws raw RGBA pixels onto a fresh HTML5 canvas
 * and encodes clean PNG + JPG (quality 95) with zero C2PA, EXIF, XMP, or PNG text chunks.
 */
export async function stripMetadataInBrowser(img: HTMLImageElement): Promise<{
  pngBlob: Blob;
  jpgBlob: Blob;
  pngUrl: string;
  jpgUrl: string;
}> {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const [pngBlob, jpgBlob] = await Promise.all([
    canvasToBlob(canvas, "image/png"),
    canvasToBlob(canvas, "image/jpeg", 0.95),
  ]);

  return {
    pngBlob,
    jpgBlob,
    pngUrl: URL.createObjectURL(pngBlob),
    jpgUrl: URL.createObjectURL(jpgBlob),
  };
}

/**
 * Resize image into a <= maxEdge reference PNG for Workers AI models (maintaining aspect ratio).
 */
export async function createModelInputBlob(
  img: HTMLImageElement,
  maxEdge: number = 512
): Promise<Blob> {
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(64, Math.round((img.naturalWidth * scale) / 8) * 8);
  const h = Math.max(64, Math.round((img.naturalHeight * scale) / 8) * 8);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return canvasToBlob(canvas, "image/png");
}

/**
 * Create a clean monochrome mask PNG (black background, white bottom-right square)
 * for automatic Gemini / Nano Banana sparkle targeting.
 */
export async function createAutoCornerMaskBlob(
  width: number,
  height: number,
  maskPercent: number = 12,
  maxEdge: number = 512
): Promise<Blob> {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const w = Math.max(64, Math.round((width * scale) / 8) * 8);
  const h = Math.max(64, Math.round((height * scale) / 8) * 8);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const boxSize = Math.round(Math.min(w, h) * (maskPercent / 100));
  const pad = Math.max(4, Math.round(boxSize * 0.12));
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(w - boxSize - pad, h - boxSize - pad, boxSize + pad, boxSize + pad);

  return canvasToBlob(canvas, "image/png");
}

/**
 * Preserve original resolution: if Workers AI output is smaller than the original image,
 * smoothly upscale back to exact (origWidth x origHeight) keeping aspect ratio, and export PNG + JPG 95%.
 */
export async function upscaleToOriginalResolution(
  processedUrl: string,
  origWidth: number,
  origHeight: number
): Promise<{
  pngBlob: Blob;
  jpgBlob: Blob;
  pngUrl: string;
  jpgUrl: string;
  wasUpscaled: boolean;
}> {
  const processedImg = await loadImageFromUrl(processedUrl);
  const wasUpscaled =
    processedImg.naturalWidth < origWidth || processedImg.naturalHeight < origHeight;

  const canvas = document.createElement("canvas");
  canvas.width = origWidth;
  canvas.height = origHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(processedImg, 0, 0, origWidth, origHeight);

  const [pngBlob, jpgBlob] = await Promise.all([
    canvasToBlob(canvas, "image/png"),
    canvasToBlob(canvas, "image/jpeg", 0.95),
  ]);

  return {
    pngBlob,
    jpgBlob,
    pngUrl: URL.createObjectURL(pngBlob),
    jpgUrl: URL.createObjectURL(jpgBlob),
    wasUpscaled,
  };
}

/**
 * Lightweight browser heuristic to flag a likely Gemini / Nano Banana sparkle icon
 * in the bottom-right corner (bright localized cluster against surrounding corner pixels).
 */
export function detectBottomRightSparkle(img: HTMLImageElement): SparkleHeuristic {
  const w = Math.min(512, img.naturalWidth);
  const h = Math.min(512, Math.round((img.naturalHeight / img.naturalWidth) * w));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return {
      likelyDetected: false,
      confidence: 0,
      regionPercent: 12,
      reason: "Canvas analysis unavailable",
    };
  }

  ctx.drawImage(img, 0, 0, w, h);

  const boxSize = Math.max(24, Math.round(Math.min(w, h) * 0.12));
  const x0 = Math.max(0, w - boxSize);
  const y0 = Math.max(0, h - boxSize);
  const corner = ctx.getImageData(x0, y0, w - x0, h - y0).data;

  // Compute luminance distribution in bottom-right corner
  let sumLum = 0;
  let brightPixels = 0;
  let veryBrightPixels = 0;
  const totalPixels = corner.length / 4;

  for (let i = 0; i < corner.length; i += 4) {
    const lum = 0.299 * corner[i] + 0.587 * corner[i + 1] + 0.114 * corner[i + 2];
    sumLum += lum;
    if (lum > 185) brightPixels++;
    if (lum > 220) veryBrightPixels++;
  }

  const avgLum = sumLum / Math.max(1, totalPixels);
  const brightRatio = brightPixels / Math.max(1, totalPixels);
  const veryBrightRatio = veryBrightPixels / Math.max(1, totalPixels);

  // Typical Gemini / Nano Banana sparkle: small bright localized glyph (0.8% - 22% of corner box)
  // with strong contrast against the local corner average.
  const isLocalizedBrightCluster =
    brightRatio >= 0.008 &&
    brightRatio <= 0.28 &&
    veryBrightRatio >= 0.004 &&
    avgLum < 165;

  if (isLocalizedBrightCluster) {
    const contrast = Math.min(1, (220 - avgLum) / 140);
    const confidence = Math.max(0.62, Math.min(0.94, 0.55 + contrast * 0.38));
    return {
      likelyDetected: true,
      confidence,
      regionPercent: 12,
      reason:
        "High-contrast bright glyph detected inside the bottom-right 12% corner region (consistent with Gemini / Nano Banana sparkle).",
    };
  }

  return {
    likelyDetected: false,
    confidence: 0.18,
    regionPercent: 12,
    reason: "No isolated high-contrast sparkle glyph detected in the bottom-right corner.",
  };
}

export interface DiffToken {
  type: "equal" | "added" | "removed";
  value: string;
}

/** Word-level LCS diff for the AI Text Rewriter diff view */
export function computeWordDiff(original: string, rewritten: string): DiffToken[] {
  const a = original.trim().split(/\s+/).filter(Boolean);
  const b = rewritten.trim().split(/\s+/).filter(Boolean);

  // Guard against huge DP tables on 2,000-word inputs by falling back to paragraph-scoped diff
  if (a.length * b.length > 350_000) {
    const origParas = original.split(/\n{2,}/);
    const newParas = rewritten.split(/\n{2,}/);
    const merged: DiffToken[] = [];
    const maxLen = Math.max(origParas.length, newParas.length);
    for (let i = 0; i < maxLen; i++) {
      if (i > 0) merged.push({ type: "equal", value: "\n\n" });
      merged.push(...computeSmallWordDiff(origParas[i] || "", newParas[i] || ""));
    }
    return merged;
  }

  return computeSmallWordDiff(original, rewritten);
}

function computeSmallWordDiff(original: string, rewritten: string): DiffToken[] {
  const a = original.trim().split(/\s+/).filter(Boolean);
  const b = rewritten.trim().split(/\s+/).filter(Boolean);
  const m = a.length;
  const n = b.length;

  const dp: Uint16Array[] = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      tokens.push({ type: "equal", value: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      tokens.push({ type: "removed", value: a[i] });
      i++;
    } else {
      tokens.push({ type: "added", value: b[j] });
      j++;
    }
  }
  while (i < m) tokens.push({ type: "removed", value: a[i++] });
  while (j < n) tokens.push({ type: "added", value: b[j++] });

  return tokens;
}

export function triggerBlobDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
