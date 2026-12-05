import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, KeyRound, Terminal } from "lucide-react";
import { BRAND, CREDIT_COSTS } from "../../shared/config";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";

type ClientId = "claude" | "cursor" | "vscode" | "windsurf" | "cline" | "zed" | "chatgpt" | "gemini-cli" | "continue";

function ClientIcon({ id }: { id: ClientId }) {
  switch (id) {
    case "claude":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2.5 14.3 9l6.7 1.2-5.1 4.4 1.5 6.9L12 17.8 6.6 21.5l1.5-6.9L3 10.2 9.7 9 12 2.5Z" />
        </svg>
      );
    case "cursor":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M4.5 3.5 19.5 10l-6.6 2.2-2.2 6.6L4.5 3.5Z" />
        </svg>
      );
    case "vscode":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M17.5 2.5 21.5 4.4v15.2l-4 1.9L7.6 14 4 16.8l-1.5-1.1 3.2-3.7-3.2-3.7L4 7.2 7.6 10l9.9-7.5Zm0 4.6L11.2 12l6.3 4.9V7.1Z" />
        </svg>
      );
    case "windsurf":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M3 16.5C7 10 12 5 21 4c-2.5 5-5.5 9.5-10 12.5 3.2-.2 6.5.2 9.5 1.5-5.5 2-11.5 1.8-17.5-1.5Z" />
        </svg>
      );
    case "cline":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="4" />
          <circle cx="9.5" cy="12" r="1.3" className="fill-current" />
          <circle cx="14.5" cy="12" r="1.3" className="fill-current" />
        </svg>
      );
    case "zed":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M4 5h16v3L9.5 16H20v3H4v-3l10.5-8H4V5Z" />
        </svg>
      );
    case "chatgpt":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.5 10.5 12 8.5l3.5 2v4L12 16.5l-3.5-2v-4Z" />
        </svg>
      );
    case "gemini-cli":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2c.7 5.2 4.8 9.3 10 10-5.2.7-9.3 4.8-10 10-.7-5.2-4.8-9.3-10-10 5.2-.7 9.3-4.8 10-10Z" />
        </svg>
      );
    case "continue":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
          <path d="M6 17V7l8 5-8 5Z" />
          <path d="M18 7v10" />
        </svg>
      );
  }
}

const CLIENTS: {
  id: ClientId;
  name: string;
  configPath: string;
  snippet: string;
}[] = [
  {
    id: "claude",
    name: "Claude Code",
    configPath: "Terminal (CLI)",
    snippet: `claude mcp add --transport http beverlyflow https://beverlyflow.xyz/api/mcp \\
  --header "Authorization: Bearer bf_your_api_key"`,
  },
  {
    id: "cursor",
    name: "Cursor",
    configPath: ".cursor/mcp.json",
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
    id: "vscode",
    name: "VS Code",
    configPath: ".vscode/mcp.json",
    snippet: `{
  "servers": {
    "beverlyflow": {
      "type": "http",
      "url": "https://beverlyflow.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer bf_your_api_key"
      }
    }
  }
}`,
  },
  {
    id: "windsurf",
    name: "Windsurf",
    configPath: "~/.codeium/windsurf/mcp_config.json",
    snippet: `{
  "mcpServers": {
    "beverlyflow": {
      "serverUrl": "https://beverlyflow.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer bf_your_api_key"
      }
    }
  }
}`,
  },
  {
    id: "cline",
    name: "Cline",
    configPath: "cline_mcp_settings.json",
    snippet: `{
  "mcpServers": {
    "beverlyflow": {
      "type": "streamableHttp",
      "url": "https://beverlyflow.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer bf_your_api_key"
      }
    }
  }
}`,
  },
  {
    id: "zed",
    name: "Zed",
    configPath: "~/.config/zed/settings.json",
    snippet: `{
  "context_servers": {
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
    id: "chatgpt",
    name: "ChatGPT / Codex",
    configPath: "~/.codex/config.toml",
    snippet: `[mcp_servers.beverlyflow]
url = "https://beverlyflow.xyz/api/mcp"
bearer_token_env_var = "BEVERLYFLOW_API_KEY"`,
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    configPath: "~/.gemini/settings.json",
    snippet: `{
  "mcpServers": {
    "beverlyflow": {
      "httpUrl": "https://beverlyflow.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer bf_your_api_key"
      }
    }
  }
}`,
  },
  {
    id: "continue",
    name: "Continue",
    configPath: ".continue/mcpServers/beverlyflow.yaml",
    snippet: `name: BeverlyFlow
version: 1.0.0
schema: v1
mcpServers:
  - name: beverlyflow
    type: streamable-http
    url: https://beverlyflow.xyz/api/mcp
    requestOptions:
      headers:
        Authorization: Bearer bf_your_api_key`,
  },
];

const MCP_TOOLS = [
  { name: "get_account", asks: false, desc: "Read your active plan tier, remaining credit balance, and rate-limit quota." },
  { name: "create_upload", asks: false, desc: "Reserve an upload slot and receive a short-lived PUT URL." },
  { name: "remove_watermark", asks: true, desc: "Spend credits to strip C2PA/XMP metadata and run a diffusion cleaning pass." },
  { name: "get_removal", asks: false, desc: "Poll job status and fetch the signed download URL." },
  { name: "list_removals", asks: false, desc: "List recent API/MCP removal jobs (7-day retention)." },
];

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-white/85 hover:bg-white/10 cursor-pointer"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function McpPage() {
  const seo = SEO_PAGES["/mcp"];
  const [clientId, setClientId] = useState<ClientId>("claude");
  const current = CLIENTS.find((c) => c.id === clientId) ?? CLIENTS[0];

  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead title={seo.title} description={seo.description} path="/mcp" seoConfig={seo} />

      <section className="relative overflow-hidden border-b border-white/10 bg-transparent pt-14 pb-16">
        <div className="relative mx-auto max-w-[980px] px-5 text-center">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#a78bfa]">
            Remote Streamable-HTTP MCP Server
          </span>
          <h1 className="bf-display mt-3 text-white">
            Connect BeverlyFlow to {current.name}.
          </h1>
          <p className="mx-auto mt-4 max-w-[660px] text-base leading-relaxed text-slate-300">
            One remote endpoint (
            <code className="text-[#e9d5ff]">https://{BRAND.domain}/api/mcp</code>) authenticated
            with your personal <code className="text-[#e9d5ff]">bf_</code> API key.
          </p>

          {/* 9 Client Tabs with SVG Icons */}
          <div
            role="tablist"
            aria-label="MCP Clients"
            className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
          >
            {CLIENTS.map((c) => {
              const active = c.id === clientId;
              return (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setClientId(c.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-all cursor-pointer ${
                    active
                      ? "border-[#a78bfa] bg-[#6c47ff]/25 text-white shadow-md"
                      : "border-white/15 bg-white/5 text-slate-300 hover:border-white/30 hover:text-white"
                  }`}
                >
                  <ClientIcon id={c.id} />
                  {c.name}
                </button>
              );
            })}
          </div>

          {/* Dark Config Card */}
          <div className="bf-card mx-auto mt-6 max-w-[740px] text-left overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 bg-black/50">
              <span className="inline-flex items-center gap-2 text-[12px] font-mono text-white/75">
                <Terminal className="h-3.5 w-3.5 text-[#a78bfa]" />
                {current.configPath}
              </span>
              <CopyBtn text={current.snippet} />
            </div>
            <pre className="overflow-x-auto p-5 text-[13px] leading-[1.65] font-mono text-[#e8e5ff] bg-black/65">
              <code>{current.snippet}</code>
            </pre>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard#api-keys"
              className="btn-gradient inline-flex h-11 items-center gap-2 rounded-[10px] px-5 text-[14px] font-semibold text-white"
            >
              <KeyRound className="h-4 w-4" /> Get your API key
            </Link>
            <a
              href="/docs"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-white/15 bg-white/5 px-5 text-[14px] font-semibold text-white hover:bg-white/10"
            >
              OpenAPI Docs <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* MCP Tools + Example Prompt */}
      <section className="mx-auto max-w-[1040px] px-5 py-16 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 bf-card p-6">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#a78bfa]">
            MCP Tools
          </span>
          <h2 className="bf-title mt-2 text-left text-white">Available over Streamable HTTP</h2>
          <div className="mt-6 border-y border-white/10 divide-y divide-white/10">
            {MCP_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 py-4"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <code className="font-mono text-[13.5px] font-semibold text-white">
                    {tool.name}
                  </code>
                  {tool.asks && (
                    <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                      asks you
                    </span>
                  )}
                </div>
                <p className="text-[13.5px] text-slate-300 sm:text-right sm:max-w-[360px]">
                  {tool.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bf-card p-5 text-[#e8e5ff]">
            <div className="flex items-center gap-1.5 pb-3 border-b border-white/10">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
              <span className="ml-2 text-[11px] font-mono text-white/60">Example prompt</span>
            </div>
            <p className="mt-4 font-mono text-[12.5px] leading-relaxed text-[#c4b5fd]">
              &ldquo;Check my BeverlyFlow balance, upload ./assets/hero.png, run watermark removal at
              low strength, and save the cleaned PNG to ./assets/hero-clean.png.&rdquo;
            </p>
          </div>

          <div className="bf-card p-5 text-[13px] text-slate-300">
            <p className="font-semibold text-white">Credit rates (API &amp; MCP)</p>
            <p className="mt-1">
              Images: <strong className="text-white">{CREDIT_COSTS.api_image} credits</strong> ·
              Audio:{" "}
              <strong className="text-white">{CREDIT_COSTS.api_audio_per_minute} cr/min</strong> ·
              Video: <strong className="text-white">Live in browser</strong> (FFmpeg WASM at /tools/video-watermark-remover). Failed jobs refund
              automatically.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
