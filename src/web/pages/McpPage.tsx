import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Terminal } from "lucide-react";
import { BRAND, CREDIT_COSTS } from "../../shared/config";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";

type ClientTab = "claude-code" | "codex" | "cursor" | "rest";

const CLIENT_TABS: {
  id: ClientTab;
  label: string;
  headline: string;
  subtitle: string;
  snippetLabel: string;
  snippet: string;
}[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    headline: "Clean AI watermarks from inside Claude Code.",
    subtitle:
      "Add our Streamable-HTTP MCP server once, authenticate with your personal bf_ API key, and ask Claude Code to inspect or clean media straight from your terminal.",
    snippetLabel: "Terminal · Add remote MCP server",
    snippet: `claude mcp add --transport http beverlyflow https://beverlyflow.xyz/api/mcp \\
  --header "Authorization: Bearer bf_your_api_key"`,
  },
  {
    id: "codex",
    label: "Codex",
    headline: "Clean AI watermarks from inside Codex.",
    subtitle:
      "Register BeverlyFlow's remote MCP endpoint in your Codex configuration so agents can upload media, run watermark disruption, and fetch signed downloads.",
    snippetLabel: "~/.codex/config.toml",
    snippet: `[mcp_servers.beverlyflow]
url = "https://beverlyflow.xyz/api/mcp"
bearer_token_env_var = "BEVERLYFLOW_API_KEY"`,
  },
  {
    id: "cursor",
    label: "Cursor",
    headline: "Clean AI watermarks from inside Cursor.",
    subtitle:
      "Drop the MCP block into your project or global Cursor settings to expose all five BeverlyFlow tools inside Composer and Agent mode.",
    snippetLabel: ".cursor/mcp.json",
    snippet: `{
  "mcpServers": {
    "beverlyflow": {
      "url": "https://beverlyflow.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer bf_your_api_key"
      }
    }
  }
}`,
  },
  {
    id: "rest",
    label: "REST API",
    headline: "Call BeverlyFlow from any backend or script.",
    subtitle:
      "Prefer direct HTTP over MCP? Every MCP tool maps 1:1 to our OpenAPI 3.1 REST endpoints under /api/v1 using the exact same bf_ Bearer token.",
    snippetLabel: "cURL · Check account balance",
    snippet: `curl -s https://beverlyflow.xyz/api/v1/account \\
  -H "Authorization: Bearer bf_your_api_key"`,
  },
];

const MCP_TOOLS = [
  {
    name: "get_account",
    asks: false,
    description: "Read your active plan tier, remaining credit balance, and rate-limit quota.",
  },
  {
    name: "create_upload",
    asks: false,
    description: "Reserve an upload slot and receive a short-lived PUT URL for an image, audio, or video file.",
  },
  {
    name: "remove_watermark",
    asks: true,
    description:
      "Spend credits to strip C2PA/XMP metadata and run a diffusion cleaning pass on an uploaded file.",
  },
  {
    name: "get_removal",
    asks: false,
    description: "Poll job status and fetch the signed download URL once processing finishes.",
  },
  {
    name: "list_removals",
    asks: false,
    description: "List recent API/MCP removal jobs (stored up to 7 days) with statuses and credit costs.",
  },
];

const WHAT_TO_ASK = [
  {
    eyebrow: "Batch assets",
    prompt: "“Check my BeverlyFlow credit balance, then clean every PNG in ./public/hero/ and save outputs to ./public/clean/.”",
  },
  {
    eyebrow: "Single image check",
    prompt: "“Upload ./exports/banner.png to BeverlyFlow, remove AI metadata and invisible watermarks, and verify the downloaded dimensions.”",
  },
  {
    eyebrow: "Job audit",
    prompt: "“List my last 10 BeverlyFlow removals and download any completed files that haven't expired yet.”",
  },
];

const MCP_FAQS = [
  {
    q: "Where do I get a BeverlyFlow API key?",
    a: "Sign in to your Account page at /dashboard, scroll to API keys, and click Create API key. Keys begin with bf_ and are displayed once at creation time. You can keep up to 10 active keys.",
  },
  {
    q: "Why does remove_watermark have an “asks you” badge?",
    a: "Unlike read-only account or status lookups, remove_watermark deducts credits from your balance. MCP clients can prompt you for confirmation before executing credit-spending tool calls.",
  },
  {
    q: "How does BeverlyFlow handle file privacy for API and MCP jobs?",
    a: "Uploads are stored privately behind signed URLs and are never publicly browsable. API and MCP artifacts are retained for up to 7 days so automated pipelines can fetch results, then purged automatically.",
  },
  {
    q: "Are failed removals charged?",
    a: "No. If an upstream model call fails or times out, BeverlyFlow automatically refunds the reserved credits to your ledger.",
  },
];

const CURL_QUICKSTART = `# 1. Create an upload slot
UPLOAD=$(curl -s -X POST https://beverlyflow.xyz/api/v1/uploads \\
  -H "Authorization: Bearer $BEVERLYFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"filename":"render.png","mimeType":"image/png","sizeBytes":248120}')

UPLOAD_ID=$(echo "$UPLOAD" | jq -r '.data.id')
UPLOAD_URL=$(echo "$UPLOAD" | jq -r '.data.uploadUrl')

# 2. Upload raw bytes to the Worker-hosted upload URL
curl -s -X PUT "$UPLOAD_URL" \\
  -H "Authorization: Bearer $BEVERLYFLOW_API_KEY" \\
  -H "Content-Type: image/png" \\
  --data-binary @render.png

# 3. Start the removal job (5 credits for images)
JOB=$(curl -s -X POST https://beverlyflow.xyz/api/v1/removals \\
  -H "Authorization: Bearer $BEVERLYFLOW_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\\"uploadId\\":\\"$UPLOAD_ID\\",\\"strength\\":\\"low\\"}")

# 4. Download the cleaned PNG/JPG result
JOB_ID=$(echo "$JOB" | jq -r '.data.id')
curl -L "https://beverlyflow.xyz/api/v1/removals/$JOB_ID/result" \\
  -H "Authorization: Bearer $BEVERLYFLOW_API_KEY" -o render-clean.png`;

function CopyButton({ text, dark = false }: { text: string; dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
        dark
          ? "border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white"
          : "border border-[#e7e1ff] bg-white text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff]"
      }`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#22c55e]" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function McpPage() {
  const seo = SEO_PAGES["/mcp"];
  const [tab, setTab] = useState<ClientTab>("claude-code");
  const current = CLIENT_TABS.find((t) => t.id === tab) ?? CLIENT_TABS[0];

  return (
    <div className="bg-white text-[#0d0d0d]">
      <SeoHead title={seo.title} description={seo.description} path="/mcp" seoConfig={seo} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#ebebeb] bg-white pt-14 pb-16">
        <div className="pointer-events-none absolute inset-0 bf-hero-grid" />
        <div className="relative mx-auto max-w-[920px] px-5 text-center">
          <span className="bf-eyebrow">MCP Server &amp; REST API</span>
          <h1 className="bf-display mt-3 text-[#0d0d0d]">{current.headline}</h1>
          <p className="bf-lead mx-auto mt-4 max-w-[660px]">{current.subtitle}</p>

          {/* Client switcher */}
          <div
            role="tablist"
            aria-label="MCP Client"
            className="mt-8 inline-flex flex-wrap items-center justify-center gap-1 rounded-[14px] border border-[#ebebeb] bg-[#faf9ff] p-1"
          >
            {CLIENT_TABS.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-[10px] px-4 py-2 text-[14px] font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#6c47ff] shadow-[0_1px_2px_rgba(13,13,13,0.08)] ring-1 ring-[#e7e1ff]"
                      : "text-[#6b6b73] hover:text-[#0d0d0d]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Dark code snippet card */}
          <div className="mx-auto mt-6 max-w-[740px] rounded-[16px] border border-[#23232a] bg-[#0b0b0f] text-left shadow-[0_24px_60px_-34px_rgba(13,13,13,0.45)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-[12px] font-mono text-white/60">
                <Terminal className="h-3.5 w-3.5 text-[#9e7aff]" />
                {current.snippetLabel}
              </span>
              <CopyButton text={current.snippet} dark />
            </div>
            <pre className="overflow-x-auto p-5 text-[13px] leading-[1.65] font-mono text-[#e8e5ff]">
              <code>{current.snippet}</code>
            </pre>
          </div>

          {/* Dual hero CTAs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard#api-keys"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
            >
              Create an account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/docs"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#ebebeb] bg-white px-5 text-[14px] font-semibold text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff] transition-colors"
            >
              API docs
            </a>
          </div>
        </div>
      </section>

      {/* What to ask */}
      <section className="mx-auto max-w-[1080px] px-5 py-16">
        <div className="text-center">
          <span className="bf-eyebrow">Agent workflows</span>
          <h2 className="bf-title mt-2">What to ask your coding agent</h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {WHAT_TO_ASK.map((item) => (
            <div
              key={item.eyebrow}
              className="rounded-[16px] border border-[#ebebeb] bg-white p-6 shadow-hairline"
            >
              <span className="bf-eyebrow">{item.eyebrow}</span>
              <p className="mt-3 text-[14px] leading-[1.65] text-[#0d0d0d]">{item.prompt}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 MCP tools + macOS Terminal Mock */}
      <section className="border-t border-[#ebebeb] bg-[#faf9ff] py-16">
        <div className="mx-auto max-w-[1080px] px-5 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <span className="bf-eyebrow">5 MCP Tools</span>
            <h2 className="bf-title mt-2 text-left">Everything exposed over Streamable HTTP</h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#6b6b73]">
              Authenticate every request with{" "}
              <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">
                Authorization: Bearer bf_...
              </code>
              . Unauthenticated calls return HTTP 401 with JSON-RPC error{" "}
              <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">-32001</code>.
            </p>

            <div className="mt-6 border-y border-[#ebebeb] divide-y divide-[#ebebeb]">
              {MCP_TOOLS.map((tool) => (
                <div
                  key={tool.name}
                  className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 py-4"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <code className="font-mono text-[13.5px] font-semibold text-[#0d0d0d]">
                      {tool.name}
                    </code>
                    {tool.asks && (
                      <span className="rounded-full border border-[#fde68a] bg-[#fef3c7] px-2 py-0.5 text-[11px] font-semibold text-[#92400e]">
                        asks you
                      </span>
                    )}
                  </div>
                  <p className="text-[13.5px] leading-[1.55] text-[#6b6b73] sm:text-right sm:max-w-[360px]">
                    {tool.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* macOS Terminal mock */}
          <div className="lg:col-span-5 rounded-[18px] border border-[#23232a] bg-[#0b0b0f] p-5 text-[#e8e5ff] shadow-[0_24px_60px_-34px_rgba(13,13,13,0.45)]">
            <div className="flex items-center gap-1.5 pb-3.5 border-b border-white/10">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
              <span className="ml-2 text-[11px] font-mono text-white/50">
                claude — beverlyflow mcp
              </span>
            </div>
            <div className="mt-4 space-y-3 font-mono text-[12px] leading-[1.65]">
              <p className="text-[#b794ff]">&gt; Clean ./hero.png and save to ./hero-clean.png</p>
              <p className="text-white/80">
                <span className="text-[#9e7aff]">●</span> Calling{" "}
                <span className="text-white">get_account()</span> → 500 credits
              </p>
              <p className="text-white/80">
                <span className="text-[#9e7aff]">●</span> Calling{" "}
                <span className="text-white">create_upload</span> (hero.png, image/png)
              </p>
              <div className="rounded-[10px] border border-[#fde68a]/30 bg-white/5 p-3">
                <p className="text-[#fbbf24] text-[10.5px] uppercase tracking-wider font-semibold">
                  Confirm tool call
                </p>
                <p className="mt-1 text-white">remove_watermark(uploadId=&quot;up_94f1&quot;) · 5 credits</p>
                <p className="mt-1 text-emerald-400">✓ Allowed by user</p>
              </div>
              <p className="text-emerald-400">
                ✓ Saved ./hero-clean.png (metadata stripped + pixel pass complete)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2-col REST API split + Unified 3-column credit bar */}
      <section id="rest-api" className="mx-auto max-w-[1080px] px-5 py-16">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="bf-eyebrow">REST API v1</span>
            <h2 className="bf-title text-left">No agent? Use the REST API.</h2>
            <p className="text-[15px] leading-[1.7] text-[#6b6b73]">
              Four HTTP calls from upload slot to cleaned PNG. Full OpenAPI 3.1 schema is served at{" "}
              <a href="/api/v1/openapi.json" className="text-[#6c47ff] hover:underline font-medium">
                /api/v1/openapi.json
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="/docs"
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#6c47ff] px-4 text-[13.5px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
              >
                Open API Docs
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/dashboard#api-keys"
                className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#ebebeb] bg-white px-4 text-[13.5px] font-semibold text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff] transition-colors"
              >
                Manage API keys
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[16px] border border-[#23232a] bg-[#0b0b0f] overflow-hidden shadow-[0_24px_60px_-34px_rgba(13,13,13,0.4)]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="text-[12px] font-mono text-white/55">bash · REST API v1 flow</span>
              <CopyButton text={CURL_QUICKSTART} dark />
            </div>
            <pre className="overflow-x-auto p-4 text-[12px] leading-[1.65] font-mono text-[#e8e5ff]">
              <code>{CURL_QUICKSTART}</code>
            </pre>
          </div>
        </div>

        {/* Unified 3-column segmented credit bar */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#ebebeb] rounded-[18px] border border-[#ebebeb] bg-white shadow-hairline overflow-hidden">
          <div className="p-6 text-center">
            <span className="bf-eyebrow">Image</span>
            <p className="mt-2 text-[32px] font-bold tracking-tight text-[#0d0d0d]">
              {CREDIT_COSTS.api_image} <span className="text-[16px] font-semibold text-[#6b6b73]">credits</span>
            </p>
            <p className="mt-1 text-[13px] text-[#6b6b73]">per image (JPEG, PNG, WebP up to 50 MB)</p>
          </div>
          <div className="p-6 text-center">
            <span className="bf-eyebrow">Audio</span>
            <p className="mt-2 text-[32px] font-bold tracking-tight text-[#0d0d0d]">
              {CREDIT_COSTS.api_audio_per_minute} <span className="text-[16px] font-semibold text-[#6b6b73]">credits</span>
            </p>
            <p className="mt-1 text-[13px] text-[#6b6b73]">per started minute (MP3, WAV, M4A)</p>
          </div>
          <div className="p-6 text-center">
            <span className="bf-eyebrow">Video</span>
            <p className="mt-2 text-[32px] font-bold tracking-tight text-[#0d0d0d]">
              {CREDIT_COSTS.api_video_per_second} <span className="text-[16px] font-semibold text-[#6b6b73]">credits</span>
            </p>
            <p className="mt-1 text-[13px] text-[#6b6b73]">per started second (MP4, MOV up to 30 s)</p>
          </div>
        </div>
      </section>

      {/* 2x2 Open Typographic Questions Grid */}
      <section className="border-t border-[#ebebeb] bg-white py-16">
        <div className="mx-auto max-w-[1040px] px-5">
          <span className="bf-eyebrow">Questions</span>
          <h2 className="bf-title mt-2 text-left">Common developer questions</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {MCP_FAQS.map((item) => (
              <div key={item.q} className="space-y-2">
                <h3 className="text-[16px] font-semibold text-[#0d0d0d]">{item.q}</h3>
                <p className="text-[14px] leading-[1.7] text-[#6b6b73]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full-width subtle lavender bottom band */}
      <section className="border-t border-[#e7e1ff] bg-[#faf9ff] py-16">
        <div className="mx-auto max-w-[760px] px-5 text-center">
          <span className="bf-eyebrow">Ready to connect</span>
          <h2 className="bf-title mt-2">Add the server once. Then just ask.</h2>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#e7e1ff] bg-white px-4 py-2 font-mono text-[13px] text-[#0f0a2e] shadow-hairline">
            <span>https://{BRAND.domain}/api/mcp</span>
            <CopyButton text={`https://${BRAND.domain}/api/mcp`} />
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard#api-keys"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
            >
              Get your API key
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/docs"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#e7e1ff] bg-white px-5 text-[14px] font-semibold text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff] transition-colors"
            >
              Open API Docs
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
