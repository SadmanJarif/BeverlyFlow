import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, FileText, Loader2, Lock, Sparkles } from "lucide-react";
import { BRAND, calculateTextCredits, LIMITS } from "../../shared/config";
import { getToolArticleBySlug } from "../../shared/tool-articles";
import type { RewriteTone, TextRewriteResponse } from "../../shared/types";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { computeWordDiff } from "../lib/image-processing";
import { SeoHead } from "./SeoHead";
import { ToolArticleSection } from "./ToolArticleSection";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Textarea } from "./ui/input";

const SAMPLE_AI_TEXT =
  "In conclusion, it is important to note that artificial intelligence tools facilitate rapid content generation across modern digital workflows. Furthermore, teams can leverage automated pipelines in order to delve into creative experimentation at scale. However, organizations must utilize transparent review processes due to the fact that clarity and authenticity remain paramount for reader trust.";

export function TextRewriterTool() {
  const { me, refresh } = useAuth();
  const [inputText, setInputText] = useState("");
  const [tone, setTone] = useState<RewriteTone>("natural");
  const [viewMode, setViewMode] = useState<"clean" | "diff">("diff");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TextRewriteResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const wordCount = useMemo(() => {
    const t = inputText.trim();
    return t ? t.split(/\s+/).filter(Boolean).length : 0;
  }, [inputText]);

  const estimatedCredits = calculateTextCredits(wordCount);
  const overLimit = wordCount > LIMITS.maxTextWords;

  const diffTokens = useMemo(() => {
    if (!result) return [];
    return computeWordDiff(result.originalText, result.rewrittenText);
  }, [result]);

  const handleRewrite = async () => {
    if (!inputText.trim() || overLimit) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.rewriteText(inputText, tone);
      setResult(res);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not rewrite text.");
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.rewrittenText) return;
    await navigator.clipboard.writeText(result.rewrittenText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#6b6b73]">Tone:</span>
          {(["natural", "professional", "conversational", "concise"] as RewriteTone[]).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={tone === t ? "default" : "outline"}
              onClick={() => setTone(t)}
              className="capitalize"
            >
              {t}
            </Button>
          ))}
        </div>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setInputText(SAMPLE_AI_TEXT);
            setResult(null);
            setError(null);
          }}
        >
          <FileText className="h-3.5 w-3.5 text-[#6c47ff]" />
          Load Sample Draft
        </Button>
      </div>

      <div className="space-y-2">
        <Textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste up to 2,000 words of AI-assisted text here. BeverlyFlow rewrites sentence by sentence into natural prose while preserving your exact meaning…"
          className="min-h-[200px] leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <span className={overLimit ? "text-red-600 font-semibold" : "text-[#6b6b73]"}>
              {wordCount.toLocaleString()} / {LIMITS.maxTextWords.toLocaleString()} words
            </span>
            <span className="text-[#d9d4ee]">·</span>
            <span className="text-[#6c47ff] font-medium">
              Cost: {estimatedCredits} credit{estimatedCredits === 1 ? "" : "s"} (1 per 500 words)
            </span>
          </div>

          {me?.authenticated ? (
            <Button
              disabled={busy || wordCount === 0 || overLimit}
              onClick={() => void handleRewrite()}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Rewrite Text
            </Button>
          ) : (
            <Link to="/login">
              <Button>
                <Lock className="h-3.5 w-3.5" /> Sign in for 3 free credits
              </Button>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-3 border-t border-[#ebebeb] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="success">Rewritten</Badge>
              <span className="text-xs text-[#6b6b73]">
                {result.provider === "openrouter" ? "OpenRouter" : "Cloudflare Workers AI"} ·{" "}
                {result.creditsCharged} credit{result.creditsCharged === 1 ? "" : "s"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-[10px] border border-[#ebebeb] bg-[#faf9ff] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode("diff")}
                  className={`rounded-[8px] px-2.5 py-1 font-medium cursor-pointer ${
                    viewMode === "diff" ? "bg-[#6c47ff] text-white" : "text-[#6b6b73]"
                  }`}
                >
                  Diff
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("clean")}
                  className={`rounded-[8px] px-2.5 py-1 font-medium cursor-pointer ${
                    viewMode === "clean" ? "bg-[#6c47ff] text-white" : "text-[#6b6b73]"
                  }`}
                >
                  Clean
                </button>
              </div>
              <Button size="sm" variant="outline" onClick={() => void handleCopy()}>
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>

          <div className="rounded-[14px] border border-[#ebebeb] bg-[#faf9ff] p-4 text-[14px] leading-[1.75] text-[#0d0d0d] whitespace-pre-wrap">
            {viewMode === "clean" ? (
              result.rewrittenText
            ) : (
              <>
                {diffTokens.map((tok, i) =>
                  tok.type === "equal" ? (
                    <span key={i}>{tok.value} </span>
                  ) : tok.type === "added" ? (
                    <ins key={i} className="rounded bg-emerald-100 px-0.5 text-emerald-900 no-underline">
                      {tok.value}{" "}
                    </ins>
                  ) : (
                    <del key={i} className="rounded bg-red-100 px-0.5 text-red-700">
                      {tok.value}{" "}
                    </del>
                  ),
                )}
              </>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

export function TextRewriterPage() {
  const article = getToolArticleBySlug("ai-text-rewriter");
  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead
        title={article?.seoTitle || `AI Text Rewriter | ${BRAND.name}`}
        description={
          article?.seoDescription ||
          "Rewrite stiff AI-assisted prose into natural, human-sounding drafts with side-by-side word diff."
        }
        path="/ai-text-rewriter"
      />
      <section className="mx-auto max-w-[820px] px-5 pt-14 pb-10">
        <div className="text-center mb-8">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#a78bfa]">
            Text Humanizer
          </span>
          <h1 className="bf-display mt-3 text-white">AI Text Rewriter</h1>
          <p className="mx-auto mt-4 max-w-[600px] text-base leading-relaxed text-slate-300">
            Rewrite robotic AI drafts into clear, natural prose powered by Cloudflare Workers AI.
          </p>
        </div>
        <TextRewriterTool />
      </section>
      {article && <ToolArticleSection article={article} />}
    </div>
  );
}
