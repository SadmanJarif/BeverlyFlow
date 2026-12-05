import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Copy, Terminal } from "lucide-react";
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
  note: string;
}[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    headline: "Connect BeverlyFlow to Claude Code",
    subtitle:
      "Add our Streamable-HTTP MCP server once, authenticate with your personal bf_ API key, and ask Claude Code to inspect or clean media straight from your terminal.",
    snippetLabel: "Terminal · Add remote MCP server",
    snippet: `claude mcp add --transport http beverlyflow https://beverlyflow.xyz/api/mcp \\
  --header "Authorization: Bearer bf_your_api_key"`,
    note: "Generate a personal bf_ key from your Account page. Keys are shown once and can be revoked anytime.",
  },
  {
    id: "codex",
    label: "Codex",
    headline: "Connect BeverlyFlow to Codex",
    subtitle:
      "Register BeverlyFlow's remote MCP endpoint in your Codex configuration so agents can upload media, run watermark disruption, and fetch signed downloads.",
    snippetLabel: "~/.codex/config.toml",
    snippet: `[mcp_servers.beverlyflow]
url = "https://beverlyflow.xyz/api/mcp"
bearer_token_env_var = "BEVERLYFLOW_API_KEY"`,
    note: "Export BEVERLYFLOW_API_KEY=bf_your_api_key in your shell before launching Codex.",
  },
  {
    id: "cursor",
    label: "Cursor",
    headline: "Connect BeverlyFlow to Cursor",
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
    note: "Restart Cursor or reload MCP servers after saving .cursor/mcp.json.",
  },
  {
    id: "rest",
    label: "REST API",
    headline: "Call BeverlyFlow from any backend or script",
    subtitle:
      "Prefer direct HTTP over MCP? Every MCP tool maps 1:1 to our OpenAPI 3.1 REST endpoints under /api/v1 using the exact same bf_ Bearer token.",
    snippetLabel: "cURL · Check account balance",
    snippet: `curl -s https://beverlyflow.xyz/api/v1/account \\
  -H "Authorization: Bearer bf_your_api_key"`,
    note: "Explore interactive request/response schemas in our Scalar API reference at /docs.",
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

JOB_ID=$(echo "$JOB" | jq -r '.data.id')

# 4. Download the cleaned PNG/JPG result
curl -L "https://beverlyflow.xyz/api/v1/removals/$JOB_ID/result" \\
  -H "Authorization: Bearer $BEVERLYFLOW_API_KEY" \\
  -o render-clean.png`;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#e7e1ff] bg-white px-2.5 py-1 text-[12px] font-medium text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff] transition-colors cursor-pointer"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#16a34a]" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function McpPage() {
  const seo = SEO_PAGES["/mcp"];
  const [tab, setTab] = useState<ClientTab>("claude-code");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const current = CLIENT_TABS.find((t) => t.id === tab) ?? CLIENT_TABS[0];

  return (
    <div className="bg-white text-[#0d0d0d]">
      <SeoHead title={seo.title} description={seo.description} path="/mcp" seoConfig={seo} />

      {/* Hero */}
      <section className="mx-auto max-w-[960px] px-5 pt-14 pb-12 text-center">
        <span className="bf-eyebrow">MCP Server &amp; REST API</span>
        <h1 className="bf-display mt-3 text-balance text-[#0d0d0d]">{current.headline}</h1>
        <p className="bf-lead mx-auto mt-4 max-w-[660px]">{current.subtitle}</p>

        {/* Client switcher */}
        <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-1 rounded-[14px] border border-[#ebebeb] bg-[#faf9ff] p-1">
          {CLIENT_TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-[10px] px-4 py-2 text-[14px] font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#6c47ff] text-white shadow-[0_1px_2px_rgba(13,13,13,0.12)]"
                    : "text-[#6b6b73] hover:text-[#0d0d0d]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Code snippet card */}
        <div className="mx-auto mt-6 max-w-[720px] rounded-[16px] border border-[#e7e1ff] bg-[#faf9ff] text-left shadow-[0_24px_60px_-38px_rgba(13,13,13,0.22)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#e7e1ff] bg-white px-4 py-2.5">
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#6b6b73]">
              <Terminal className="h-3.5 w-3.5 text-[#6c47ff]" />
              {current.snippetLabel}
            </span>
            <CopyButton text={current.snippet} />
          </div>
          <pre className="overflow-x-auto p-4 text-[13px] leading-[1.6] font-mono text-[#0f0a2e]">
            <code>{current.snippet}</code>
          </pre>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e7e1ff] bg-white/70 px-4 py-2.5 text-[12px] text-[#6b6b73]">
            <span>{current.note}</span>
            <Link to="/dashboard" className="font-medium text-[#6c47ff] hover:underline">
              Create API key →
            </Link>
          </div>
        </div>
      </section>

      {/* What to ask */}
      <section className="mx-auto max-w-[1040px] px-5 py-12">
        <div className="text-center">
          <span className="bf-eyebrow">Agent workflows</span>
          <h2 className="bf-title mt-2">What to ask your coding agent</h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {WHAT_TO_ASK.map((item) => (
            <div
              key={item.eyebrow}
              className="rounded-[16px] border border-[#ebebeb] bg-white p-5 shadow-[0_1px_2px_rgba(13,13,13,0.04)]"
            >
              <span className="bf-eyebrow">{item.eyebrow}</span>
              <p className="mt-3 text-[14px] leading-[1.65] text-[#0d0d0d]">{item.prompt}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 MCP tools + Terminal mock */}
      <section className="mx-auto max-w-[1040px] px-5 py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <span className="bf-eyebrow">5 MCP Tools</span>
            <h2 className="bf-title mt-2 text-left">Everything exposed over Streamable HTTP</h2>
            <p className="mt-2 text-[15px] leading-[1.7] text-[#6b6b73]">
              Authenticate every request with <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">Authorization: Bearer bf_...</code>.
              Unauthenticated calls return HTTP 401 with JSON-RPC error <code className="rounded bg-[#f2efff] px-1.5 py-0.5 text-[#5a36e6]">-32001</code>.
            </p>

            <div className="mt-6 overflow-hidden rounded-[16px] border border-[#ebebeb]">
              {MCP_TOOLS.map((tool, i) => (
                <div
                  key={tool.name}
                  className={`flex flex-col sm:flex-row sm:items-start justify-between gap-2 px-4 py-3.5 ${
                    i !== 0 ? "border-t border-[#ebebeb]" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <code className="font-mono text-[13px] font-semibold text-[#0f0a2e]">
                      {tool.name}
                    </code>
                    {tool.asks && (
                      <span className="rounded-full border border-[#e7e1ff] bg-[#f2efff] px-2 py-0.5 text-[11px] font-semibold text-[#6c47ff]">
                        asks you
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] leading-[1.55] text-[#6b6b73] sm:text-right sm:max-w-[360px]">
                    {tool.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal session preview */}
          <div className="lg:col-span-5 rounded-[20px] border border-[#e7e1ff] bg-[#0f0a2e] p-5 text-[#f2efff] shadow-[0_24px_60px_-38px_rgba(13,13,13,0.4)]">
            <div className="flex items-center gap-1.5 pb-3 border-b border-white/10">
              <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
              <span className="ml-2 text-[11px] font-mono text-[#b794ff]">
                claude — beverlyflow mcp
              </span>
            </div>
            <div className="mt-4 space-y-3 font-mono text-[12px] leading-[1.6]">
              <p className="text-[#b794ff]">&gt; Clean ./hero.png and save to ./hero-clean.png</p>
              <p className="text-white/80">
                <span className="text-[#9e7aff]">●</span> Calling <span className="text-white">get_account()</span> → 500 credits
              </p>
              <p className="text-white/80">
                <span className="text-[#9e7aff]">●</span> Calling <span className="text-white">create_upload</span> (hero.png, image/png)
              </p>
              <div className="rounded-[10px] border border-[#9e7aff]/40 bg-white/5 p-3">
                <p className="text-[#b794ff] text-[11px] uppercase tracking-wider">Confirm tool call</p>
                <p className="mt-1 text-white">remove_watermark(uploadId=&quot;up_94f1&quot;) · 5 credits</p>
                <p className="mt-1 text-emerald-300">✓ Allowed by user</p>
              </div>
              <p className="text-emerald-300">
                ✓ Saved ./hero-clean.png (metadata stripped + pixel pass complete)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* REST API Quickstart */}
      <section id="rest-api" className="mx-auto max-w-[960px] px-5 py-12">
        <div className="text-center">
          <span className="bf-eyebrow">REST API v1</span>
          <h2 className="bf-title mt-2">Direct HTTP quickstart</h2>
          <p className="bf-lead mx-auto mt-3 max-w-[600px]">
            Four cURL calls from upload to cleaned PNG. Full OpenAPI 3.1 spec is available at{" "}
            <a href="/api/v1/openapi.json" className="text-[#6c47ff] hover:underline font-medium">
              /api/v1/openapi.json
            </a>{" "}
            and interactive docs at{" "}
            <a href="/docs" className="text-[#6c47ff] hover:underline font-medium">
              /docs
            </a>
            .
          </p>
        </div>

        <div className="mt-6 rounded-[16px] border border-[#e7e1ff] bg-[#faf9ff] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#e7e1ff] bg-white px-4 py-2.5">
            <span className="text-[12px] font-mono text-[#6b6b73]">bash · REST API v1 flow</span>
            <CopyButton text={CURL_QUICKSTART} />
          </div>
          <pre className="overflow-x-auto p-4 text-[12.5px] leading-[1.65] font-mono text-[#0f0a2e]">
            <code>{CURL_QUICKSTART}</code>
          </pre>
        </div>

        {/* Credit prices strip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[16px] border border-[#ebebeb] bg-white p-5 text-center">
            <span className="bf-eyebrow">Image</span>
            <p className="mt-2 text-[28px] font-bold tracking-tight text-[#0d0d0d]">
              {CREDIT_COSTS.api_image} credits
            </p>
            <p className="mt-1 text-[13px] text-[#6b6b73]">per image (JPEG, PNG, WebP up to 50 MB)</p>
          </div>
          <div className="rounded-[16px] border border-[#ebebeb] bg-white p-5 text-center">
            <span className="bf-eyebrow">Audio</span>
            <p className="mt-2 text-[28px] font-bold tracking-tight text-[#0d0d0d]">
              {CREDIT_COSTS.api_audio_per_minute} credits
            </p>
            <p className="mt-1 text-[13px] text-[#6b6b73]">per started minute (MP3, WAV, M4A)</p>
          </div>
          <div className="rounded-[16px] border border-[#ebebeb] bg-white p-5 text-center">
            <span className="bf-eyebrow">Video</span>
            <p className="mt-2 text-[28px] font-bold tracking-tight text-[#0d0d0d]">
              {CREDIT_COSTS.api_video_per_second} credits
            </p>
            <p className="mt-1 text-[13px] text-[#6b6b73]">per started second (MP4, MOV up to 30 s)</p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-[760px] px-5 py-12">
        <div className="text-center">
          <span className="bf-eyebrow">FAQ</span>
          <h2 className="bf-title mt-2">Developer questions</h2>
        </div>
        <div className="mt-8 divide-y divide-[#ebebeb] rounded-[16px] border border-[#ebebeb] bg-white">
          {MCP_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#0d0d0d] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6b6b73] transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="px-5 pb-4 text-[14px] leading-[1.7] text-[#6b6b73]">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom endpoint banner */}
      <section className="mx-auto max-w-[960px] px-5 pt-6 pb-20">
        <div className="rounded-[24px] border border-[#e7e1ff] bg-[#faf9ff] px-6 py-10 text-center">
          <span className="bf-eyebrow">Ready to connect</span>
          <h2 className="bf-title mt-2">Endpoint live at {BRAND.domain}/api/mcp</h2>
          <p className="mx-auto mt-3 max-w-[540px] text-[15px] text-[#6b6b73]">
            Sign in for 3 free credits, mint a <code className="text-[#5a36e6]">bf_</code> key in seconds, and inspect the interactive OpenAPI spec.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#6c47ff] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#5a36e6] transition-colors"
            >
              Get your API key
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/docs"
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#e7e1ff] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0d0d0d] hover:border-[#6c47ff] hover:text-[#6c47ff] transition-colors"
            >
              Open API Docs
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
