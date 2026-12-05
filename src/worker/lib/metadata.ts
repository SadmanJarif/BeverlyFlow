import type { MetadataFinding, ScanReport, SparkleHeuristic } from "../../shared/types";

const latin1Decoder = new TextDecoder("latin1");
const utf8Decoder = new TextDecoder("utf-8", { fatal: false, ignoreBOM: true });

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function readUint16BE(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 8) | bytes[offset + 1]) >>> 0;
}

function sanitizeText(input: string, maxLen: number = 220): string {
  const cleaned = input.replace(/[^\x20-\x7E\n]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen)}…` : cleaned;
}

interface ParsedChunks {
  width?: number;
  height?: number;
  hasExif: boolean;
  hasXmp: boolean;
  hasC2pa: boolean;
  findings: MetadataFinding[];
  extractedStrings: string[];
}

function parsePng(bytes: Uint8Array): ParsedChunks {
  const res: ParsedChunks = {
    hasExif: false,
    hasXmp: false,
    hasC2pa: false,
    findings: [],
    extractedStrings: [],
  };

  let offset = 8; // skip PNG signature
  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const type = latin1Decoder.decode(bytes.subarray(offset + 4, offset + 8));
    const dataStart = offset + 8;
    const dataEnd = Math.min(dataStart + length, bytes.length);
    const chunk = bytes.subarray(dataStart, dataEnd);

    if (type === "IHDR" && chunk.length >= 8) {
      res.width = readUint32BE(chunk, 0);
      res.height = readUint32BE(chunk, 4);
    } else if (type === "eXIf") {
      res.hasExif = true;
      const text = sanitizeText(latin1Decoder.decode(chunk), 240);
      res.extractedStrings.push(text);
      res.findings.push({
        category: "exif",
        key: "PNG eXIf Chunk",
        value: text || `${length} bytes EXIF data`,
        severity: "medium",
      });
    } else if (type === "caBX" || type === "c2pa" || type === "jumb") {
      res.hasC2pa = true;
      const text = sanitizeText(latin1Decoder.decode(chunk), 240);
      res.extractedStrings.push(text);
      res.findings.push({
        category: "c2pa",
        key: `PNG ${type} Content Credentials`,
        value: text || `${length} bytes C2PA manifest`,
        severity: "high",
      });
    } else if (type === "tEXt" || type === "iTXt" || type === "zTXt") {
      const nul = chunk.indexOf(0);
      const key = nul > 0 ? latin1Decoder.decode(chunk.subarray(0, nul)) : type;
      const rawVal = nul > 0 ? utf8Decoder.decode(chunk.subarray(nul + 1)) : utf8Decoder.decode(chunk);
      const cleanVal = sanitizeText(rawVal, 260);
      res.extractedStrings.push(`${key}: ${cleanVal}`);

      const lowerKey = key.toLowerCase();
      if (lowerKey.includes("xmp") || rawVal.includes("xmpmeta") || rawVal.includes("rdf:RDF")) {
        res.hasXmp = true;
        res.findings.push({
          category: "xmp",
          key: `PNG ${type} (${key})`,
          value: cleanVal,
          severity: "high",
        });
      } else {
        res.findings.push({
          category: "png_chunk",
          key: `PNG ${type}: ${key}`,
          value: cleanVal || "(compressed / binary chunk)",
          severity:
            lowerKey.includes("prompt") ||
            lowerKey.includes("parameters") ||
            lowerKey.includes("workflow") ||
            lowerKey.includes("software")
              ? "high"
              : "medium",
        });
      }
    }

    if (type === "IEND") break;
    offset = dataEnd + 4; // skip CRC
  }

  return res;
}

function parseJpeg(bytes: Uint8Array): ParsedChunks {
  const res: ParsedChunks = {
    hasExif: false,
    hasXmp: false,
    hasC2pa: false,
    findings: [],
    extractedStrings: [],
  };

  let offset = 2; // skip SOI 0xFFD8
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS (image stream begins)
    if (marker >= 0xd0 && marker <= 0xd8) {
      offset += 2;
      continue;
    }

    const segLen = readUint16BE(bytes, offset + 2);
    if (segLen < 2 || offset + 2 + segLen > bytes.length) break;
    const payload = bytes.subarray(offset + 4, offset + 2 + segLen);

    // SOF0 / SOF2 dimensions
    if ((marker === 0xc0 || marker === 0xc2) && payload.length >= 5) {
      res.height = readUint16BE(payload, 1);
      res.width = readUint16BE(payload, 3);
    } else if (marker === 0xe1) {
      // APP1: EXIF or XMP
      const header = latin1Decoder.decode(payload.subarray(0, Math.min(35, payload.length)));
      if (header.startsWith("Exif\0\0")) {
        res.hasExif = true;
        const snippet = sanitizeText(latin1Decoder.decode(payload), 260);
        res.extractedStrings.push(snippet);
        res.findings.push({
          category: "exif",
          key: "JPEG APP1 EXIF",
          value: snippet || `${payload.length} bytes EXIF metadata`,
          severity: "medium",
        });
      } else if (header.includes("http://ns.adobe.com/xap/1.0/")) {
        res.hasXmp = true;
        const xml = utf8Decoder.decode(payload);
        res.extractedStrings.push(xml);
        res.findings.push({
          category: "xmp",
          key: "JPEG APP1 XMP Packet",
          value: sanitizeText(xml, 260),
          severity: "high",
        });
      }
    } else if (marker === 0xeb) {
      // APP11: JUMBF / C2PA
      const ascii = latin1Decoder.decode(payload);
      if (ascii.includes("jumb") || ascii.includes("c2pa") || ascii.includes("JP")) {
        res.hasC2pa = true;
        const clean = sanitizeText(ascii, 240);
        res.extractedStrings.push(clean);
        res.findings.push({
          category: "c2pa",
          key: "JPEG APP11 JUMBF / C2PA",
          value: clean || `${payload.length} bytes C2PA container`,
          severity: "high",
        });
      }
    } else if (marker === 0xfe) {
      // COM comment
      const comment = sanitizeText(utf8Decoder.decode(payload), 260);
      if (comment) {
        res.extractedStrings.push(comment);
        res.findings.push({
          category: "jpeg_comment",
          key: "JPEG Comment (COM)",
          value: comment,
          severity: "medium",
        });
      }
    }

    offset += 2 + segLen;
  }

  return res;
}

function parseWebp(bytes: Uint8Array): ParsedChunks {
  const res: ParsedChunks = {
    hasExif: false,
    hasXmp: false,
    hasC2pa: false,
    findings: [],
    extractedStrings: [],
  };

  let offset = 12; // skip RIFF + size + WEBP
  while (offset + 8 <= bytes.length) {
    const fourcc = latin1Decoder.decode(bytes.subarray(offset, offset + 4));
    const size =
      (bytes[offset + 4] |
        (bytes[offset + 5] << 8) |
        (bytes[offset + 6] << 16) |
        (bytes[offset + 7] << 24)) >>>
      0;
    const dataStart = offset + 8;
    const dataEnd = Math.min(dataStart + size, bytes.length);
    const chunk = bytes.subarray(dataStart, dataEnd);

    if (fourcc === "EXIF") {
      res.hasExif = true;
      const text = sanitizeText(latin1Decoder.decode(chunk), 240);
      res.extractedStrings.push(text);
      res.findings.push({
        category: "exif",
        key: "WebP EXIF Chunk",
        value: text || `${size} bytes EXIF`,
        severity: "medium",
      });
    } else if (fourcc === "XMP ") {
      res.hasXmp = true;
      const text = utf8Decoder.decode(chunk);
      res.extractedStrings.push(text);
      res.findings.push({
        category: "xmp",
        key: "WebP XMP Chunk",
        value: sanitizeText(text, 240),
        severity: "high",
      });
    } else if (fourcc === "C2PA" || fourcc === "JUMB") {
      res.hasC2pa = true;
      const text = sanitizeText(latin1Decoder.decode(chunk), 240);
      res.extractedStrings.push(text);
      res.findings.push({
        category: "c2pa",
        key: `WebP ${fourcc} Chunk`,
        value: text || `${size} bytes C2PA manifest`,
        severity: "high",
      });
    }

    offset = dataEnd + (size % 2);
  }

  return res;
}

/**
 * Inspect image binary bytes for C2PA/JUMBF, EXIF, XMP, PNG chunks, and AI generator markers.
 */
export function scanImageBuffer(
  bytes: Uint8Array,
  meta: {
    fileName: string;
    mimeType: string;
    width?: number;
    height?: number;
    sparkleHeuristic?: SparkleHeuristic;
  }
): ScanReport {
  let parsed: ParsedChunks = {
    hasExif: false,
    hasXmp: false,
    hasC2pa: false,
    findings: [],
    extractedStrings: [],
  };

  // Detect format by magic bytes
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isWebp =
    bytes.length >= 12 &&
    latin1Decoder.decode(bytes.subarray(0, 4)) === "RIFF" &&
    latin1Decoder.decode(bytes.subarray(8, 12)) === "WEBP";

  if (isPng) parsed = parsePng(bytes);
  else if (isJpeg) parsed = parseJpeg(bytes);
  else if (isWebp) parsed = parseWebp(bytes);

  // Also scan leading/trailing 256KB slices for C2PA/XMP/AI strings that live outside standard headers
  const headText = latin1Decoder.decode(bytes.subarray(0, Math.min(bytes.length, 196_608)));
  const tailStart = Math.max(0, bytes.length - 131_072);
  const tailText = tailStart > 0 ? latin1Decoder.decode(bytes.subarray(tailStart)) : "";
  const combinedCorpus = `${headText}\n${tailText}\n${parsed.extractedStrings.join("\n")}`;
  const lowerCorpus = combinedCorpus.toLowerCase();

  let hasC2pa = parsed.hasC2pa;
  let hasXmp = parsed.hasXmp;
  const hasExif = parsed.hasExif;
  const findings = [...parsed.findings];

  // Detect C2PA / JUMBF signatures anywhere in metadata slices
  const c2paMarkers = [
    "c2pa.assertions",
    "c2pa.actions",
    "c2pa.claim",
    "c2pa.hash.data",
    "urn:c2pa:",
    "jumbf",
    "trainedalgorithmicmedia",
  ];
  const matchedC2pa = c2paMarkers.filter((m) => lowerCorpus.includes(m));
  if (matchedC2pa.length > 0 && !hasC2pa) {
    hasC2pa = true;
    findings.push({
      category: "c2pa",
      key: "C2PA / Content Credentials Marker",
      value: `Detected markers: ${matchedC2pa.join(", ")}`,
      severity: "high",
    });
  }

  // Detect Google AI / Gemini / Imagen / Nano Banana tags
  const googlePatterns = [
    "made with google ai",
    "google ai",
    "google imagen",
    "gemini",
    "synthid",
    "nano banana",
    "credit: made with google",
  ];
  const matchedGoogle = googlePatterns.filter((p) => lowerCorpus.includes(p));
  const hasGoogleAiSignature = matchedGoogle.length > 0;
  if (hasGoogleAiSignature) {
    hasXmp = hasXmp || lowerCorpus.includes("xmp") || lowerCorpus.includes("iptc");
    findings.push({
      category: "xmp",
      key: "Google AI / Gemini Provenance Tag",
      value: `Matched: ${matchedGoogle.join(", ")}`,
      severity: "high",
    });
  }

  // Detect OpenAI / ChatGPT / DALL-E tags
  const openaiPatterns = ["openai", "chatgpt", "dall-e", "dall·e", "gpt-image"];
  const matchedOpenAi = openaiPatterns.filter((p) => lowerCorpus.includes(p));
  const hasOpenAiSignature = matchedOpenAi.length > 0;
  if (hasOpenAiSignature) {
    findings.push({
      category: "c2pa",
      key: "OpenAI / ChatGPT Provenance Tag",
      value: `Matched: ${matchedOpenAi.join(", ")}`,
      severity: "high",
    });
  }

  // Detect other common AI generators
  const otherAiPatterns: [string, string][] = [
    ["midjourney", "Midjourney"],
    ["adobe firefly", "Adobe Firefly"],
    ["comfyui", "ComfyUI"],
    ["automatic1111", "Stable Diffusion (A1111)"],
    ["stable diffusion", "Stable Diffusion"],
    ["black forest labs", "FLUX / Black Forest Labs"],
    ["ideogram", "Ideogram"],
    ["leonardo.ai", "Leonardo AI"],
    ["trainedalgorithmicmedia", "IPTC Trained Algorithmic Media"],
  ];
  const matchedOther: string[] = [];
  for (const [needle, label] of otherAiPatterns) {
    if (lowerCorpus.includes(needle)) {
      matchedOther.push(label);
    }
  }
  const hasOtherAiSignature = matchedOther.length > 0;
  if (hasOtherAiSignature) {
    findings.push({
      category: "xmp",
      key: "AI Generator Signature",
      value: `Matched: ${matchedOther.join(", ")}`,
      severity: "high",
    });
  }

  const sparkleHeuristic: SparkleHeuristic = meta.sparkleHeuristic ?? {
    likelyDetected: false,
    confidence: 0,
    regionPercent: 12,
    reason: "Visual corner check runs locally in your browser on upload.",
  };

  if (sparkleHeuristic.likelyDetected) {
    findings.push({
      category: "sparkle",
      key: "Likely Bottom-Right Visible Sparkle",
      value: `${Math.round(sparkleHeuristic.confidence * 100)}% confidence — ${sparkleHeuristic.reason}`,
      severity: "high",
    });
  }

  let detectedGenerator: string | null = null;
  if (hasGoogleAiSignature) detectedGenerator = "Google AI (Gemini / Imagen / Nano Banana)";
  else if (hasOpenAiSignature) detectedGenerator = "OpenAI (ChatGPT / DALL·E)";
  else if (matchedOther.length > 0) detectedGenerator = matchedOther[0];
  else if (sparkleHeuristic.likelyDetected) detectedGenerator = "Likely Gemini / Nano Banana (visible sparkle)";

  const hasAnyAiMarker =
    hasC2pa ||
    hasGoogleAiSignature ||
    hasOpenAiSignature ||
    hasOtherAiSignature ||
    sparkleHeuristic.likelyDetected;

  const riskLevel: ScanReport["riskLevel"] = hasAnyAiMarker
    ? "detected"
    : hasExif || hasXmp || findings.length > 0
      ? "low"
      : "clean";

  let recommendedAction: ScanReport["recommendedAction"] = "none";
  if (hasGoogleAiSignature || (sparkleHeuristic.likelyDetected && hasC2pa)) {
    recommendedAction = "deep_clean";
  } else if (sparkleHeuristic.likelyDetected) {
    recommendedAction = "logo_remove";
  } else if (hasC2pa || hasOpenAiSignature || hasOtherAiSignature || hasExif || hasXmp) {
    recommendedAction = "metadata";
  }

  let summary = "No AI metadata tags or bottom-right sparkle markers were found in this file.";
  if (riskLevel === "detected") {
    const parts: string[] = [];
    if (hasC2pa) parts.push("C2PA Content Credentials");
    if (hasGoogleAiSignature) parts.push("Google AI tags");
    if (hasOpenAiSignature) parts.push("OpenAI / ChatGPT tags");
    if (hasOtherAiSignature) parts.push("AI generator metadata");
    if (sparkleHeuristic.likelyDetected) parts.push("likely visible bottom-right sparkle");
    summary = `Detected ${parts.join(", ")}. ${
      recommendedAction === "deep_clean"
        ? "Run Deep Clean to strip metadata, erase the sparkle, and disrupt invisible watermarks."
        : recommendedAction === "logo_remove"
          ? "Use Visible Logo Remove to cleanly inpaint the corner sparkle."
          : "Run Free Metadata Strip to remove all embedded headers in your browser."
    }`;
  } else if (riskLevel === "low") {
    summary =
      "Standard EXIF/XMP container metadata was found without explicit AI generator tags. You can strip it free in your browser.";
  }

  // Deduplicate identical findings
  const deduped: MetadataFinding[] = [];
  const seen = new Set<string>();
  for (const f of findings) {
    const id = `${f.category}|${f.key}|${f.value}`;
    if (!seen.has(id)) {
      seen.add(id);
      deduped.push(f);
    }
  }

  return {
    fileName: meta.fileName,
    mimeType: meta.mimeType,
    fileSizeBytes: bytes.byteLength,
    width: meta.width ?? parsed.width,
    height: meta.height ?? parsed.height,
    hasC2pa,
    hasExif,
    hasXmp,
    hasGoogleAiSignature,
    hasOpenAiSignature,
    hasOtherAiSignature,
    detectedGenerator,
    sparkleHeuristic,
    findings: deduped,
    riskLevel,
    summary,
    recommendedAction,
  };
}
