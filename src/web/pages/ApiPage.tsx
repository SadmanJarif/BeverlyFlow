import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, KeyRound, Terminal } from "lucide-react";
import { BRAND } from "../../shared/config";
import { TOOLS_REGISTRY } from "../../shared/tools";
import { AiEcosystemStrip } from "../components/AiBrandLogos";
import { SeoHead } from "../components/SeoHead";

const STEPS = [
  { n: "1", title: "Sign up", desc: "Create a free BeverlyFlow account and receive 3 free credits immediately." },
  { n: "2", title: "Create a scoped bf_ key", desc: "Open Dashboard → API Keys, choose tool scopes, and copy your key once." },
  { n: "3", title: "Call /api/v1/me", desc: "Verify your Bearer token, active plan, scopes, and remaining credit balance." },
  { n: "4", title: "Run any tool endpoint", desc: "Upload via /api/v1/uploads and trigger /api/v1/<tool> with Idempotency-Key." },
];

const EXAMPLES: Record<"curl" | "js" | "python", string> = {
  curl: `export BF_KEY="bf_your_api_key"

# Verify key & credit balance
curl -s https://beverlyflow.xyz/api/v1/me \\
  -H "Authorization: Bearer $BF_KEY"

# Trigger a tool job
curl -s -X POST https://beverlyflow.xyz/api/v1/synthid-remover \\
  -H "Authorization: Bearer $BF_KEY" \\
  -H "Idempotency-Key: job_001" \\
  -H "Content-Type: application/json" \\
  -d '{"uploadId":"up_123","strength":"low"}'`,
  js: `const BF_KEY = process.env.BF_KEY;
const res = await fetch("https://beverlyflow.xyz/api/v1/me", {
  headers: { Authorization: \`Bearer \${BF_KEY}\` },
});
console.log(await res.json());`,
  python: `import os, requests

res = requests.get(
    "https://beverlyflow.xyz/api/v1/me",
    headers={"Authorization": f"Bearer {os.environ['BF_KEY']}"},
)
print(res.json())`,
};

export function ApiPage() {
  const [lang, setLang] = useState<"curl" | "js" | "python">("curl");
  const [copied, setCopied] = useState(false);

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pt-10 pb-24">
      <SeoHead
        title={`REST API v1 | ${BRAND.name}`}
        description="Idempotent REST API v1 for metadata stripping, Gemini sparkle cleanup, and SynthID disruption with scoped bf_ API keys."
        path="/api"
      />

      <div className="mx-auto max-w-5xl px-5 space-y-14">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#38bdf8]">
            BeverlyFlow REST API v1
          </span>
          <h1 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Clean images from any backend or CI pipeline
          </h1>
          <p className="mt-4 text-base text-slate-300">
            Async job workflow with <code className="text-[#c4b5fd]">Idempotency-Key</code>,
            scoped <code className="text-[#c4b5fd]">bf_</code> keys, consistent JSON envelopes, and
            full OpenAPI 3.1 docs.
          </p>
          <AiEcosystemStrip label="Ready for AI agents & IDEs" className="mt-6" />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/dashboard/api"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6c47ff] px-5 text-sm font-semibold text-white hover:bg-[#5a36e6]"
            >
              <KeyRound className="h-4 w-4" /> Get your API key
            </Link>
            <a
              href="/docs"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Interactive Scalar Docs <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* 4 numbered steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((s) => (
            <div key={s.n} className="bf-card p-5 space-y-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#6c47ff]/25 font-mono text-xs font-bold text-[#c4b5fd]">
                {s.n}
              </span>
              <h2 className="text-sm font-semibold text-white">{s.title}</h2>
              <p className="text-xs leading-relaxed text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Quickstart snippet */}
        <div className="bf-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <div className="inline-flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-[#9e7aff] mr-1" />
              {(["curl", "js", "python"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLang(k)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold uppercase cursor-pointer ${
                    lang === k ? "bg-[#6c47ff] text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {k === "js" ? "JavaScript" : k}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(EXAMPLES[lang]);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="overflow-x-auto p-5 text-xs leading-relaxed font-mono text-indigo-100">
            <code>{EXAMPLES[lang]}</code>
          </pre>
        </div>

        {/* Endpoints table */}
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-white">Available Tool Endpoints</h2>
          <div className="overflow-x-auto bf-card">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3 px-4">Endpoint</th>
                  <th className="py-3 px-4">MCP Tool</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {TOOLS_REGISTRY.map((t) => (
                  <tr key={t.slug}>
                    <td className="py-3 px-4 font-mono text-[#c4b5fd]">POST {t.apiPath}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{t.mcpTool}</td>
                    <td className="py-3 px-4">
                      {t.status === "coming_soon" ? (
                        <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] text-amber-200">
                          Coming soon (501)
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300">
                          Live
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
