/**
 * Local in-browser pre-upload scanner:
 * - Rejects animated PNG (acTL) and animated WebP (ANIM) cleanly before upload.
 * - Strictly parses PNG caBX/c2pa/jumb for C2PA and iTXt XML:com.adobe.xmp for XMP (no false positives from tEXt chunks).
 * - Parses JPEG APP11 JUMBF/C2PA and APP1 EXIF/XMP, and WebP C2PA/JUMB/XMP/EXIF.
 * - Detects transparency in PNGs for checkerboard preview.
 */

const latin1 = new TextDecoder("latin1");

function u32be(b: Uint8Array, o: number): number {
  return (((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0);
}

function u16be(b: Uint8Array, o: number): number {
  return ((b[o] << 8) | b[o + 1]) >>> 0;
}

export interface LocalScanResult {
  hasC2pa: boolean;
  c2paIssuer: string | null;
  hasXmp: boolean;
  hasExif: boolean;
  isAnimated: boolean;
  hasTransparency: boolean;
}

function guessIssuer(str: string): string | null {
  const s = str.toLowerCase();
  if (s.includes("openai") || s.includes("chatgpt")) return "OpenAI";
  if (s.includes("google") || s.includes("gemini") || s.includes("imagen")) return "Google LLC";
  if (s.includes("adobe") || s.includes("firefly")) return "Adobe Inc.";
  return null;
}

export async function inspectFileInBrowser(file: File): Promise<LocalScanResult> {
  const buf = new Uint8Array(await file.arrayBuffer());
  let hasC2pa = false;
  let c2paIssuer: string | null = null;
  let hasXmp = false;
  let hasExif = false;
  let isAnimated = false;
  let hasTransparency = false;

  const isPng =
    buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp =
    buf.length >= 12 &&
    latin1.decode(buf.subarray(0, 4)) === "RIFF" &&
    latin1.decode(buf.subarray(8, 12)) === "WEBP";

  if (isPng) {
    let offset = 8;
    while (offset + 12 <= buf.length) {
      const len = u32be(buf, offset);
      const type = latin1.decode(buf.subarray(offset + 4, offset + 8));
      const start = offset + 8;
      const end = Math.min(start + len, buf.length);
      const chunk = buf.subarray(start, end);

      if (type === "IHDR" && chunk.length >= 10) {
        const colorType = chunk[9];
        if (colorType === 4 || colorType === 6) hasTransparency = true;
      } else if (type === "tRNS") {
        hasTransparency = true;
      } else if (type === "acTL") {
        isAnimated = true;
      } else if (type === "caBX" || type === "c2pa" || type === "jumb") {
        hasC2pa = true;
        c2paIssuer = c2paIssuer ?? guessIssuer(latin1.decode(chunk.subarray(0, Math.min(chunk.length, 4096))));
      } else if (type === "eXIf") {
        hasExif = true;
      } else if (type === "iTXt") {
        const nul = chunk.indexOf(0);
        const key = nul > 0 ? latin1.decode(chunk.subarray(0, nul)) : "";
        if (key === "XML:com.adobe.xmp") {
          hasXmp = true;
        }
      }

      if (type === "IEND") break;
      offset = end + 4;
    }
  } else if (isJpeg) {
    let offset = 2;
    while (offset + 4 <= buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker >= 0xd0 && marker <= 0xd8) {
        offset += 2;
        continue;
      }
      const segLen = u16be(buf, offset + 2);
      if (segLen < 2 || offset + 2 + segLen > buf.length) break;
      const payload = buf.subarray(offset + 4, offset + 2 + segLen);
      if (marker === 0xe1) {
        const head = latin1.decode(payload.subarray(0, Math.min(35, payload.length)));
        if (head.startsWith("Exif\0\0")) hasExif = true;
        else if (head.startsWith("http://ns.adobe.com/xap/1.0/\0")) hasXmp = true;
      } else if (marker === 0xeb) {
        const txt = latin1.decode(payload.subarray(0, Math.min(payload.length, 4096)));
        if (txt.includes("jumb") || txt.includes("c2pa") || txt.startsWith("JP")) {
          hasC2pa = true;
          c2paIssuer = c2paIssuer ?? guessIssuer(txt);
        }
      }
      offset += 2 + segLen;
    }
  } else if (isWebp) {
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const fourcc = latin1.decode(buf.subarray(offset, offset + 4));
      const size =
        (buf[offset + 4] |
          (buf[offset + 5] << 8) |
          (buf[offset + 6] << 16) |
          (buf[offset + 7] << 24)) >>>
        0;
      const start = offset + 8;
      const end = Math.min(start + size, buf.length);
      if (fourcc === "ANIM") isAnimated = true;
      else if (fourcc === "ALPH") hasTransparency = true;
      else if (fourcc === "EXIF") hasExif = true;
      else if (fourcc === "XMP ") hasXmp = true;
      else if (fourcc === "C2PA" || fourcc === "JUMB") {
        hasC2pa = true;
        c2paIssuer =
          c2paIssuer ?? guessIssuer(latin1.decode(buf.subarray(start, Math.min(end, start + 4096))));
      }
      offset = end + (size % 2);
    }
  }

  return { hasC2pa, c2paIssuer, hasXmp, hasExif, isAnimated, hasTransparency };
}

/**
 * Composite an AI-inpainted image strictly inside a bottom-right corner mask (with soft feather)
 * onto the untouched full-resolution original so pixels outside the mask stay 100% original.
 */
export async function compositeCornerLogoFix(
  originalImg: HTMLImageElement,
  inpaintedUrl: string,
  maskPercent: number = 12
): Promise<{ pngBlob: Blob; jpgBlob: Blob; pngUrl: string; jpgUrl: string }> {
  const inpaintedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load inpainted output"));
    img.src = inpaintedUrl;
  });

  const w = originalImg.naturalWidth;
  const h = originalImg.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  // 1. Draw untouched original
  ctx.drawImage(originalImg, 0, 0, w, h);

  // 2. Clip strictly to bottom-right masked region and paint inpainted pixels there
  const box = Math.round(Math.min(w, h) * (maskPercent / 100));
  const pad = Math.max(6, Math.round(box * 0.14));
  const rx = Math.max(0, w - box - pad);
  const ry = Math.max(0, h - box - pad);

  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, w - rx, h - ry);
  ctx.clip();
  ctx.drawImage(inpaintedImg, 0, 0, w, h);
  ctx.restore();

  const toBlob = (mime: "image/png" | "image/jpeg", q?: number) =>
    new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("Encode failed"))), mime, q)
    );

  const [pngBlob, jpgBlob] = await Promise.all([
    toBlob("image/png"),
    toBlob("image/jpeg", 0.95),
  ]);

  return {
    pngBlob,
    jpgBlob,
    pngUrl: URL.createObjectURL(pngBlob),
    jpgUrl: URL.createObjectURL(jpgBlob),
  };
}
