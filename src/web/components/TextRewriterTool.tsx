import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, FileText, Loader2, Lock, Sparkles } from "lucide-react";
import { calculateTextCredits, LIMITS } from "../../shared/config";
import type { RewriteTone, TextRewriteResponse } from "../../shared/types";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { computeWordDiff } from "../lib/image-processing";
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
    <Card className="p-4 sm:p-6 border-white/10 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-400">Tone:</span>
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
          <FileText className="h-3.5 w-3.5 text-blue-400" />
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
            <span className={overLimit ? "text-red-400 font-semibold" : "text-zinc-400"}>
              {wordCount.toLocaleString()} / {LIMITS.maxTextWords.toLocaleString()} words
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-blue-300 font-medium">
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
              Rewrite Naturally ({estimatedCredits} cr)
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

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-3 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                {result.sentenceCount} sentences rewritten
              </Badge>
              <Badge variant="secondary">
                {result.provider === "openrouter"
                  ? "OpenRouter Nemotron"
                  : result.provider === "workers_ai"
                    ? "Workers AI Llama"
                    : "Local Dev Mock"}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={viewMode === "diff" ? "default" : "outline"}
                onClick={() => setViewMode("diff")}
              >
                Diff View
              </Button>
              <Button
                size="sm"
                variant={viewMode === "clean" ? "default" : "outline"}
                onClick={() => setViewMode("clean")}
              >
                Clean Output
              </Button>
              <Button size="sm" variant="secondary" onClick={() => void handleCopy()}>
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>

          {viewMode === "clean" ? (
            <div className="rounded-xl border border-white/10 bg-zinc-950/90 p-4 text-sm leading-7 text-zinc-100 whitespace-pre-wrap">
              {result.rewrittenText}
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-zinc-950/90 p-4 text-sm leading-7">
              {diffTokens.map((tok, idx) => {
                if (tok.value === "\n\n") return <div key={idx} className="h-3" />;
                if (tok.type === "added") {
                  return (
                    <span
                      key={idx}
                      className="rounded bg-emerald-500/20 px-1 text-emerald-200 mr-1"
                    >
                      {tok.value}
                    </span>
                  );
                }
                if (tok.type === "removed") {
                  return (
                    <span
                      key={idx}
                      className="rounded bg-red-500/15 px-1 text-red-300/80 line-through mr-1"
                    >
                      {tok.value}
                    </span>
                  );
                }
                return (
                  <span key={idx} className="text-zinc-200 mr-1">
                    {tok.value}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
