import { AI_MODELS } from "../../shared/config";
import type { RewriteTone } from "../../shared/types";
import type { WorkerEnv } from "../env";

export interface TextRewriteResult {
  rewrittenText: string;
  sentenceCount: number;
  provider: "openrouter" | "workers_ai" | "local_mock";
  model: string;
}

const TONE_GUIDANCE: Record<RewriteTone, string> = {
  natural: "warm, direct, everyday human writing with varied sentence rhythm",
  professional: "clear, confident business prose without robotic corporate clichés",
  conversational: "relaxed, approachable, reader-friendly tone",
  concise: "tight, crisp, plain-English phrasing with zero fluff",
};

/** Split text into paragraphs and sentences while preserving paragraph boundaries */
export function splitIntoParagraphSentences(text: string): string[][] {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((paragraph) => {
      const cleaned = paragraph.replace(/\s+/g, " ").trim();
      if (!cleaned) return [];
      const sentences = cleaned.match(/[^.!?]+(?:[.!?]+["”')]*|$)/g) ?? [cleaned];
      return sentences.map((s) => s.trim()).filter(Boolean);
    })
    .filter((p) => p.length > 0);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function buildSystemPrompt(tone: RewriteTone): string {
  return [
    "You are an expert human copy editor.",
    `Rewrite each numbered sentence to read in ${TONE_GUIDANCE[tone]}.`,
    "Strict rules:",
    "1. Preserve the EXACT factual meaning, numbers, names, and intent of every sentence.",
    "2. Do not add new claims, disclaimers, or commentary.",
    "3. Eliminate stiff AI clichés ('delve', 'tapestry', 'in conclusion', 'it is important to note', 'furthermore', 'leverage').",
    "4. Vary cadence naturally and keep 1-to-1 sentence mapping.",
    '5. Respond ONLY with a valid JSON object of the exact shape: {"sentences":["..."]}',
  ].join("\n");
}

function buildUserPrompt(sentences: string[]): string {
  const numbered = sentences.map((s, idx) => `${idx + 1}. ${s}`).join("\n");
  return `Rewrite these ${sentences.length} sentences individually and return {"sentences":[...]} with exactly ${sentences.length} items:\n\n${numbered}`;
}

function extractSentencesFromLlmOutput(raw: string, expected: string[]): string[] {
  const trimmed = raw.trim();
  const jsonStart = trimmed.indexOf("{");
  const jsonEnd = trimmed.lastIndexOf("}");
  if (jsonStart !== -1 && jsonEnd > jsonStart) {
    try {
      const parsed = JSON.parse(trimmed.slice(jsonStart, jsonEnd + 1)) as {
        sentences?: unknown;
      };
      if (Array.isArray(parsed.sentences) && parsed.sentences.length > 0) {
        const cleaned = parsed.sentences.map((item) => String(item).trim()).filter(Boolean);
        if (cleaned.length === expected.length) return cleaned;
        if (cleaned.length > 0) return cleaned;
      }
    } catch {
      // Fall through to plain-text line extraction
    }
  }

  // Fallback: strip markdown fences or numbering
  const lines = trimmed
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .split(/\n+/)
    .map((l) => l.replace(/^\d+[.)]\s*/, "").trim())
    .filter(Boolean);

  return lines.length > 0 ? lines : expected;
}

/** Deterministic local-dev fallback when running offline with AI_LOCAL_MOCK=true */
function localNaturalPolish(sentences: string[]): string[] {
  const replacements: [RegExp, string][] = [
    [/\bIn conclusion,?\s*/gi, "Overall, "],
    [/\bIt is important to note that\s*/gi, "Notably, "],
    [/\bFurthermore,?\s*/gi, "Also, "],
    [/\bMoreover,?\s*/gi, "Beyond that, "],
    [/\bAdditionally,?\s*/gi, "In addition, "],
    [/\bdelve into\b/gi, "explore"],
    [/\bleverage\b/gi, "use"],
    [/\butilize\b/gi, "use"],
    [/\bfacilitate\b/gi, "help"],
    [/\bin order to\b/gi, "to"],
    [/\bdue to the fact that\b/gi, "because"],
    [/\bcommence\b/gi, "start"],
    [/\bsubsequently\b/gi, "then"],
    [/\bcomprehensive\b/gi, "thorough"],
    [/\bparamount\b/gi, "essential"],
    [/\btapestry\b/gi, "mix"],
  ];

  return sentences.map((sentence) => {
    let out = sentence;
    for (const [pattern, rep] of replacements) {
      out = out.replace(pattern, rep);
    }
    // Capitalize first char if modified
    if (out.length > 0) {
      out = out.charAt(0).toUpperCase() + out.slice(1);
    }
    return out;
  });
}

async function rewriteChunkOpenRouter(
  env: WorkerEnv,
  sentences: string[],
  tone: RewriteTone
): Promise<{ sentences: string[]; model: string } | null> {
  const apiKey = env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;

  const model = env.OPENROUTER_TEXT_MODEL?.trim() || AI_MODELS.openRouterText;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": env.APP_URL || "https://beverlyflow.xyz",
        "X-Title": "BeverlyFlow",
      },
      body: JSON.stringify({
        model,
        temperature: 0.45,
        messages: [
          { role: "system", content: buildSystemPrompt(tone) },
          { role: "user", content: buildUserPrompt(sentences) },
        ],
      }),
    });

    if (res.status === 429 || !res.ok) {
      console.warn(`[OpenRouter] Falling back to Workers AI (status=${res.status})`);
      return null;
    }

    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) return null;

    return {
      sentences: extractSentencesFromLlmOutput(content, sentences),
      model,
    };
  } catch (err) {
    console.warn("[OpenRouter] Request failed, falling back to Workers AI:", err);
    return null;
  }
}

async function rewriteChunkWorkersAi(
  env: WorkerEnv,
  sentences: string[],
  tone: RewriteTone
): Promise<{ sentences: string[]; model: string }> {
  const model = env.WORKERS_AI_TEXT_MODEL?.trim() || AI_MODELS.workersAiTextFallback;

  const resp = (await (env.AI as unknown as {
    run: (model: string, input: unknown) => Promise<unknown>;
  }).run(model, {
    temperature: 0.45,
    max_tokens: 1800,
    messages: [
      { role: "system", content: buildSystemPrompt(tone) },
      { role: "user", content: buildUserPrompt(sentences) },
    ],
  })) as { response?: string; choices?: { message?: { content?: string } }[] };

  const rawResp = resp.response ?? resp.choices?.[0]?.message?.content ?? "";
  if (rawResp && typeof rawResp === "object" && "sentences" in rawResp) {
    const arr = (rawResp as { sentences?: unknown }).sentences;
    if (Array.isArray(arr) && arr.length > 0) {
      return {
        sentences: arr.map((item) => String(item).trim()).filter(Boolean),
        model,
      };
    }
  }
  const content = typeof rawResp === "string" ? rawResp : JSON.stringify(rawResp);
  if (!content.trim()) {
    throw new Error("Workers AI returned an empty rewrite response.");
  }

  return {
    sentences: extractSentencesFromLlmOutput(content, sentences),
    model,
  };
}

/**
 * Rewrite text sentence-by-sentence in small batches.
 * Priority: OpenRouter NVIDIA Nemotron (free) -> Workers AI Llama 3.1 Instruct fallback -> local dev mock.
 */
export async function rewriteTextNatural(
  env: WorkerEnv,
  text: string,
  tone: RewriteTone = "natural"
): Promise<TextRewriteResult> {
  const paragraphs = splitIntoParagraphSentences(text);
  const allSentences = paragraphs.flat();
  if (allSentences.length === 0) {
    return {
      rewrittenText: "",
      sentenceCount: 0,
      provider: "local_mock",
      model: "none",
    };
  }

  // Chunk into groups of up to 10 sentences so each sentence stays aligned and crisp
  const chunkSize = 10;
  const rewrittenFlat: string[] = [];
  let provider: TextRewriteResult["provider"] = "workers_ai";
  let modelUsed: string = env.WORKERS_AI_TEXT_MODEL?.trim() || AI_MODELS.workersAiTextFallback;

  for (let i = 0; i < allSentences.length; i += chunkSize) {
    const chunk = allSentences.slice(i, i + chunkSize);

    // 1. Try OpenRouter NVIDIA Nemotron if key present
    const openRouterRes = await rewriteChunkOpenRouter(env, chunk, tone);
    if (openRouterRes) {
      rewrittenFlat.push(...openRouterRes.sentences);
      provider = "openrouter";
      modelUsed = openRouterRes.model;
      continue;
    }

    // 2. Fallback to Cloudflare Workers AI Llama Instruct (or local dev mock)
    if (env.AI_LOCAL_MOCK === "true" || !env.AI) {
      rewrittenFlat.push(...localNaturalPolish(chunk));
      provider = "local_mock";
      modelUsed = `${modelUsed} (local-mock)`;
      continue;
    }

    const cfRes = await rewriteChunkWorkersAi(env, chunk, tone);
    rewrittenFlat.push(...cfRes.sentences);
    provider = "workers_ai";
    modelUsed = cfRes.model;
  }

  // Reconstruct original paragraph boundaries
  let cursor = 0;
  const rebuiltParagraphs = paragraphs.map((p) => {
    const slice = rewrittenFlat.slice(cursor, cursor + p.length);
    cursor += p.length;
    return slice.join(" ");
  });

  if (cursor < rewrittenFlat.length) {
    rebuiltParagraphs.push(rewrittenFlat.slice(cursor).join(" "));
  }

  return {
    rewrittenText: rebuiltParagraphs.join("\n\n"),
    sentenceCount: allSentences.length,
    provider,
    model: modelUsed,
  };
}
