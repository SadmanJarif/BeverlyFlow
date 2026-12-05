import {
  AI_MODELS,
  DEEP_CLEAN_STRENGTHS,
  type DeepCleanStrengthKey,
} from "../../shared/config";
import type { WorkerEnv } from "../env";

export interface ImageAiResult {
  bytes: Uint8Array;
  mimeType: "image/png" | "image/jpeg";
  modelUsed: string;
  mode: "workers_ai" | "local_mock";
  outputWidth: number;
  outputHeight: number;
}

function clampDimension(val: number, min: number, max: number, step: number = 16): number {
  const clamped = Math.max(min, Math.min(max, val));
  return Math.max(min, Math.round(clamped / step) * step);
}

/** Preserve aspect ratio inside model's max pixel envelope */
export function computeModelDimensions(
  origWidth: number,
  origHeight: number,
  maxEdge: number = 1024
): { width: number; height: number } {
  const w = Math.max(256, origWidth || 1024);
  const h = Math.max(256, origHeight || 1024);
  const scale = Math.min(1, maxEdge / Math.max(w, h));
  return {
    width: clampDimension(Math.round(w * scale), 256, maxEdge, 16),
    height: clampDimension(Math.round(h * scale), 256, maxEdge, 16),
  };
}

function base64ToUint8Array(b64: string): Uint8Array {
  const clean = b64.includes(",") ? b64.split(",")[1] : b64;
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function streamToUint8Array(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

function detectMime(bytes: Uint8Array): "image/png" | "image/jpeg" {
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    return "image/png";
  }
  return "image/jpeg";
}

function isFlux2Model(modelId: string): boolean {
  return modelId.toLowerCase().includes("flux-2");
}

async function runFlux2Multipart(
  env: WorkerEnv,
  modelId: string,
  params: {
    prompt: string;
    imageBytes: Uint8Array;
    imageMime: string;
    maskBytes?: Uint8Array;
    width: number;
    height: number;
    guidance: number;
  }
): Promise<{ bytes: Uint8Array; mimeType: "image/png" | "image/jpeg" }> {
  const form = new FormData();
  form.append("prompt", params.prompt);
  form.append("width", String(params.width));
  form.append("height", String(params.height));
  form.append("guidance", String(params.guidance));
  form.append(
    "input_image_0",
    new Blob([params.imageBytes], { type: params.imageMime }),
    "input.png"
  );
  if (params.maskBytes) {
    form.append(
      "input_image_1",
      new Blob([params.maskBytes], { type: "image/png" }),
      "mask.png"
    );
  }

  // Serialize FormData into a Request/Response stream so Workers AI receives the exact multipart boundary
  const serialized = new Response(form);
  const contentType = serialized.headers.get("content-type") ?? "multipart/form-data";

  const resp = (await (env.AI as unknown as {
    run: (model: string, input: unknown) => Promise<unknown>;
  }).run(modelId, {
    multipart: {
      body: serialized.body,
      contentType,
    },
  })) as { image?: string } | ReadableStream<Uint8Array> | Uint8Array;

  if (resp instanceof ReadableStream) {
    const out = await streamToUint8Array(resp);
    return { bytes: out, mimeType: detectMime(out) };
  }
  if (resp instanceof Uint8Array) {
    return { bytes: resp, mimeType: detectMime(resp) };
  }
  if (resp && typeof resp === "object" && "image" in resp && typeof resp.image === "string") {
    const out = base64ToUint8Array(resp.image);
    return { bytes: out, mimeType: detectMime(out) };
  }

  throw new Error(`Unexpected response from Workers AI model ${modelId}`);
}

async function runStableDiffusionModel(
  env: WorkerEnv,
  modelId: string,
  params: {
    prompt: string;
    negativePrompt: string;
    imageBytes: Uint8Array;
    maskBytes?: Uint8Array;
    strength: number;
    guidance: number;
    width: number;
    height: number;
  }
): Promise<{ bytes: Uint8Array; mimeType: "image/png" | "image/jpeg" }> {
  const payload: Record<string, unknown> = {
    prompt: params.prompt,
    negative_prompt: params.negativePrompt,
    image: Array.from(params.imageBytes),
    strength: params.strength,
    guidance: params.guidance,
    num_steps: 20,
    width: clampDimension(params.width, 256, 1024, 64),
    height: clampDimension(params.height, 256, 1024, 64),
  };

  if (params.maskBytes) {
    payload.mask = Array.from(params.maskBytes);
  }

  const resp = (await (env.AI as unknown as {
    run: (model: string, input: unknown) => Promise<unknown>;
  }).run(modelId, payload)) as ReadableStream<Uint8Array> | Uint8Array | { image?: string };

  if (resp instanceof ReadableStream) {
    const out = await streamToUint8Array(resp);
    return { bytes: out, mimeType: detectMime(out) };
  }
  if (resp instanceof Uint8Array) {
    return { bytes: resp, mimeType: detectMime(resp) };
  }
  if (resp && typeof resp === "object" && "image" in resp && typeof resp.image === "string") {
    const out = base64ToUint8Array(resp.image);
    return { bytes: out, mimeType: detectMime(out) };
  }

  throw new Error(`Unexpected response from Workers AI model ${modelId}`);
}

/**
 * Visible Logo Removal via Cloudflare Workers AI (inpainting / masked editing).
 * Uses `env.AI_INPAINT_MODEL` or `AI_MODELS.inpaint` from config.
 * When running locally with `AI_LOCAL_MOCK=true`, returns the pre-cleaned reference image
 * so full end-to-end R2/D1/UI flows work without remote Cloudflare authentication.
 */
export async function runVisibleLogoRemoval(
  env: WorkerEnv,
  params: {
    /** <= 512x512 reference image for AI model */
    modelImageBytes: Uint8Array;
    modelImageMime: string;
    /** Binary monochrome mask PNG (white = region to remove) */
    maskBytes: Uint8Array;
    /** Full-res fallback image bytes (used only in local mock mode) */
    fallbackImageBytes: Uint8Array;
    origWidth: number;
    origHeight: number;
    maskPercent: number;
  }
): Promise<ImageAiResult> {
  const modelId = env.AI_INPAINT_MODEL?.trim() || AI_MODELS.inpaint;
  const dims = computeModelDimensions(params.origWidth, params.origHeight, 1024);

  if (env.AI_LOCAL_MOCK === "true" || !env.AI) {
    return {
      bytes: params.fallbackImageBytes,
      mimeType: detectMime(params.fallbackImageBytes),
      modelUsed: `${modelId} (local-mock)`,
      mode: "local_mock",
      outputWidth: params.origWidth || dims.width,
      outputHeight: params.origHeight || dims.height,
    };
  }

  const fluxPrompt =
    "Edit input image 0 by completely removing the small visible star/sparkle watermark logo located in the white masked area indicated by input image 1 (bottom-right corner). Seamlessly reconstruct the natural background texture, lighting, and color under the removed mark while keeping the rest of the photograph 100% unchanged.";

  try {
    const result = isFlux2Model(modelId)
      ? await runFlux2Multipart(env, modelId, {
          prompt: fluxPrompt,
          imageBytes: params.modelImageBytes,
          imageMime: params.modelImageMime,
          maskBytes: params.maskBytes.byteLength > 0 ? params.maskBytes : undefined,
          width: dims.width,
          height: dims.height,
          guidance: 3.2,
        })
      : await runStableDiffusionModel(env, modelId, {
          prompt:
            "clean natural background texture matching surroundings, seamless photorealistic fill, no logo, no watermark, no star icon",
          negativePrompt: "watermark, sparkle, star icon, logo, text, badge, artifact, blur",
          imageBytes: params.modelImageBytes,
          maskBytes: params.maskBytes.byteLength > 0 ? params.maskBytes : undefined,
          strength: 0.92,
          guidance: 7.5,
          width: dims.width,
          height: dims.height,
        });

    return {
      bytes: result.bytes,
      mimeType: result.mimeType,
      modelUsed: modelId,
      mode: "workers_ai",
      outputWidth: dims.width,
      outputHeight: dims.height,
    };
  } catch (err) {
    if (!isFlux2Model(modelId)) {
      console.warn(
        `[Workers AI] Primary model ${modelId} failed, falling back to ${AI_MODELS.flux2Fallback}:`,
        err
      );
      const fallback = await runFlux2Multipart(env, AI_MODELS.flux2Fallback, {
        prompt: fluxPrompt,
        imageBytes: params.modelImageBytes,
        imageMime: params.modelImageMime,
        maskBytes: params.maskBytes.byteLength > 0 ? params.maskBytes : undefined,
        width: dims.width,
        height: dims.height,
        guidance: 3.2,
      });
      return {
        bytes: fallback.bytes,
        mimeType: fallback.mimeType,
        modelUsed: AI_MODELS.flux2Fallback,
        mode: "workers_ai",
        outputWidth: dims.width,
        outputHeight: dims.height,
      };
    }
    console.error("[Workers AI] Logo removal failed:", err);
    throw err;
  }
}

/**
 * Deep Clean: Light image-to-image regeneration pass to disrupt invisible AI watermarks
 * (such as SynthID) while staying visually faithful to the original image.
 */
export async function runDeepCleanRegeneration(
  env: WorkerEnv,
  params: {
    modelImageBytes: Uint8Array;
    modelImageMime: string;
    maskBytes?: Uint8Array;
    fallbackImageBytes: Uint8Array;
    origWidth: number;
    origHeight: number;
    strength: DeepCleanStrengthKey;
    removeLogo: boolean;
  }
): Promise<ImageAiResult> {
  const modelId = env.AI_IMG2IMG_MODEL?.trim() || AI_MODELS.img2img;
  const preset = DEEP_CLEAN_STRENGTHS[params.strength] ?? DEEP_CLEAN_STRENGTHS.low;
  const dims = computeModelDimensions(params.origWidth, params.origHeight, 1024);

  if (env.AI_LOCAL_MOCK === "true" || !env.AI) {
    return {
      bytes: params.fallbackImageBytes,
      mimeType: detectMime(params.fallbackImageBytes),
      modelUsed: `${modelId} (local-mock)`,
      mode: "local_mock",
      outputWidth: params.origWidth || dims.width,
      outputHeight: params.origHeight || dims.height,
    };
  }

  const prompt = params.removeLogo
    ? `${preset.prompt} Also cleanly erase any visible corner sparkle or watermark badge in the bottom-right region indicated by the mask and restore natural background texture.`
    : preset.prompt;

  try {
    const result = isFlux2Model(modelId)
      ? await runFlux2Multipart(env, modelId, {
          prompt,
          imageBytes: params.modelImageBytes,
          imageMime: params.modelImageMime,
          maskBytes: params.removeLogo ? params.maskBytes : undefined,
          width: dims.width,
          height: dims.height,
          guidance: preset.fluxGuidance,
        })
      : await runStableDiffusionModel(env, modelId, {
          prompt,
          negativePrompt: "watermark, logo, sparkle, distortion, artifacts, low quality",
          imageBytes: params.modelImageBytes,
          maskBytes: undefined,
          strength: preset.sdStrength,
          guidance: 5.5,
          width: dims.width,
          height: dims.height,
        });

    return {
      bytes: result.bytes,
      mimeType: result.mimeType,
      modelUsed: modelId,
      mode: "workers_ai",
      outputWidth: dims.width,
      outputHeight: dims.height,
    };
  } catch (err) {
    if (!isFlux2Model(modelId)) {
      console.warn(
        `[Workers AI] Primary model ${modelId} failed, falling back to ${AI_MODELS.flux2Fallback}:`,
        err
      );
      const fallback = await runFlux2Multipart(env, AI_MODELS.flux2Fallback, {
        prompt,
        imageBytes: params.modelImageBytes,
        imageMime: params.modelImageMime,
        maskBytes: params.removeLogo ? params.maskBytes : undefined,
        width: dims.width,
        height: dims.height,
        guidance: preset.fluxGuidance,
      });
      return {
        bytes: fallback.bytes,
        mimeType: fallback.mimeType,
        modelUsed: AI_MODELS.flux2Fallback,
        mode: "workers_ai",
        outputWidth: dims.width,
        outputHeight: dims.height,
      };
    }
    console.error("[Workers AI] Deep Clean failed:", err);
    throw err;
  }
}
