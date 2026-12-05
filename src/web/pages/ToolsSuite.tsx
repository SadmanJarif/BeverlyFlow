import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileSearch,
  Gauge,
  Sliders,
  Terminal,
  Upload,
} from "lucide-react";
import { BRAND } from "../../shared/config";
import { getToolArticleBySlug } from "../../shared/tool-articles";
import { getToolBySlug, TOOLS_REGISTRY, type ToolDefinition } from "../../shared/tools";
import { BeforeAfterSlider } from "../components/BeforeAfterSlider";
import { SeoHead } from "../components/SeoHead";
import { ToolArticleSection } from "../components/ToolArticleSection";
import { ToolCard } from "../components/ToolCard";
import { VideoCleanerCard } from "../components/VideoCleanerCard";
import { GLOW_HUES, GlowCard } from "../components/ui/glow-card";
import { inspectFileInBrowser, type LocalScanResult } from "../lib/browser-scan";
import { loadImageFromFile, triggerBlobDownload } from "../lib/image-processing";
import { NotFoundPage } from "./NotFoundPage";

/** Real pixel-by-pixel MSE, PSNR (dB), and luminance SSIM calculator */
async function computeRealPsnrSsim(
  fileA: File,
  fileB: File
): Promise<{
  psnrDb: number;
  ssim: number;
  mae: number;
  width: number;
  height: number;
  urlA: string;
  urlB: string;
}> {
  const [imgA, imgB] = await Promise.all([loadImageFromFile(fileA), loadImageFromFile(fileB)]);
  const w = Math.min(imgA.width, 1024);
  const h = Math.round((imgA.height / imgA.width) * w);

  const renderToData = (img: HTMLImageElement) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h).data;
  };

  const dA = renderToData(imgA.image);
  const dB = renderToData(imgB.image);
  const n = w * h;
  let mseSum = 0;
  let maeSum = 0;
  let meanX = 0;
  let meanY = 0;
  const lumA = new Float32Array(n);
  const lumB = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const o = i * 4;
    const dr = dA[o] - dB[o];
    const dg = dA[o + 1] - dB[o + 1];
    const db = dA[o + 2] - dB[o + 2];
    mseSum += (dr * dr + dg * dg + db * db) / 3;
    maeSum += (Math.abs(dr) + Math.abs(dg) + Math.abs(db)) / 3;

    const lA = 0.299 * dA[o] + 0.587 * dA[o + 1] + 0.114 * dA[o + 2];
    const lB = 0.299 * dB[o] + 0.587 * dB[o + 1] + 0.114 * dB[o + 2];
    lumA[i] = lA;
    lumB[i] = lB;
    meanX += lA;
    meanY += lB;
  }

  meanX /= n;
  meanY /= n;
  let varX = 0;
  let varY = 0;
  let covXY = 0;
  for (let i = 0; i < n; i++) {
    const dx = lumA[i] - meanX;
    const dy = lumB[i] - meanY;
    varX += dx * dx;
    varY += dy * dy;
    covXY += dx * dy;
  }
  varX /= n;
  varY /= n;
  covXY /= n;

  const mse = mseSum / n;
  const psnrDb = mse === 0 ? 99.99 : Number((10 * Math.log10((255 * 255) / mse)).toFixed(2));
  const c1 = (0.01 * 255) ** 2;
  const c2 = (0.03 * 255) ** 2;
  const ssimRaw =
    ((2 * meanX * meanY + c1) * (2 * covXY + c2)) /
    ((meanX * meanX + meanY * meanY + c1) * (varX + varY + c2));

  return {
    psnrDb,
    ssim: Number(Math.max(0, Math.min(1, ssimRaw)).toFixed(4)),
    mae: Number((maeSum / n).toFixed(2)),
    width: imgA.width,
    height: imgA.height,
    urlA: imgA.objectUrl,
    urlB: imgB.objectUrl,
  };
}

function MetadataInspectorWidget({ isHeuristicScan = false }: { isHeuristicScan?: boolean }) {
  const [scan, setScan] = useState<LocalScanResult | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (file.size > 15 * 1024 * 1024) {
      setError("Maximum file size for this tool is 15 MB.");
      return;
    }
    try {
      const [res, loaded] = await Promise.all([inspectFileInBrowser(file), loadImageFromFile(file)]);
      setScan(res);
      setDims({ w: loaded.width, h: loaded.height });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not inspect image.");
    }
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-white/[0.05] backdrop-blur-xl p-6 space-y-5">
      <label className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.04] backdrop-blur-md p-6 text-center hover:border-[#6c47ff] transition-colors cursor-pointer">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
        <FileSearch className="h-8 w-8 text-[#9e7aff]" />
        <p className="mt-3 text-sm font-semibold text-white">
          Drop or click to inspect PNG, JPG, or WebP (up to 15 MB)
        </p>
        <p className="mt-1 text-xs text-slate-400">
          100% read-only &amp; runs locally in your browser · 0 credits
        </p>
      </label>

      {error && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {scan && (
        <div className="space-y-4">
          {isHeuristicScan && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Honest limit:</strong> This provenance &amp; heuristic scan reads C2PA,
                XMP, IPTC, EXIF, and corner badges. Public tools cannot decode proprietary Google
                SynthID watermarks.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-slate-400">C2PA / JUMBF</p>
              <p className={`mt-1 font-semibold ${scan.hasC2pa ? "text-amber-300" : "text-emerald-400"}`}>
                {scan.hasC2pa ? "Detected" : "None found"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-slate-400">XMP / EXIF</p>
              <p className={`mt-1 font-semibold ${scan.hasXmp || scan.hasExif ? "text-amber-300" : "text-emerald-400"}`}>
                {scan.hasXmp || scan.hasExif ? "Present" : "Clean"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-slate-400">Dimensions</p>
              <p className="mt-1 font-mono text-white">
                {dims ? `${dims.w}×${dims.h}` : "—"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-slate-400">Transparency</p>
              <p className="mt-1 font-semibold text-white">
                {scan.hasTransparency ? "Alpha channel" : "Opaque"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 text-xs space-y-2">
            <p className="font-semibold text-white">Parsed Header Details</p>
            <p className="text-slate-300">
              C2PA Issuer:{" "}
              <span className="font-mono text-[#c4b5fd]">
                {scan.c2paIssuer || "Not declared in headers"}
              </span>
            </p>
            {scan.hasC2pa || scan.hasXmp || scan.hasExif ? (
              <ul className="space-y-1 pt-1 font-mono text-[11px] text-slate-300">
                {scan.hasC2pa && <li>• [c2pa] Signed JUMBF / caBX provenance box detected</li>}
                {scan.hasXmp && <li>• [xmp] XML:com.adobe.xmp packet detected</li>}
                {scan.hasExif && <li>• [exif] EXIF / APP1 metadata block detected</li>}
              </ul>
            ) : (
              <p className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Zero C2PA, XMP, or EXIF provenance tags found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ResizerConverterWidget() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"image/webp" | "image/png" | "image/jpeg">("image/webp");
  const [maxSide, setMaxSide] = useState<number>(0);
  const [quality, setQuality] = useState<number>(90);
  const [result, setResult] = useState<{ url: string; size: number; w: number; h: number } | null>(null);

  const convert = async (targetFile: File, fmt = format, maxS = maxSide, qual = quality) => {
    const loaded = await loadImageFromFile(targetFile);
    let w = loaded.width;
    let h = loaded.height;
    if (maxS > 0 && Math.max(w, h) > maxS) {
      const scale = maxS / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(loaded.image, 0, 0, w, h);
    const blob = await new Promise<Blob>((resolve, reject) =>
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), fmt, qual / 100)
    );
    setResult({ url: URL.createObjectURL(blob), size: blob.size, w, h });
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-white/[0.05] backdrop-blur-xl p-6 space-y-5">
      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="text-slate-400">Output Format</label>
          <select
            value={format}
            onChange={(e) => {
              const v = e.target.value as "image/webp" | "image/png" | "image/jpeg";
              setFormat(v);
              if (file) void convert(file, v, maxSide, quality);
            }}
            className="mt-1 h-9 w-full rounded-xl border border-white/12 bg-white/[0.04] backdrop-blur-md px-3 text-white"
          >
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG (lossless)</option>
            <option value="image/jpeg">JPEG</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400">Max Longest Side</label>
          <select
            value={maxSide}
            onChange={(e) => {
              const v = Number(e.target.value);
              setMaxSide(v);
              if (file) void convert(file, format, v, quality);
            }}
            className="mt-1 h-9 w-full rounded-xl border border-white/12 bg-white/[0.04] backdrop-blur-md px-3 text-white"
          >
            <option value={0}>Keep original</option>
            <option value={1024}>1024 px</option>
            <option value={1440}>1440 px (~2 MP)</option>
            <option value={1920}>1920 px</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400">Quality: {quality}%</label>
          <input
            type="range"
            min={50}
            max={100}
            value={quality}
            onChange={(e) => {
              const v = Number(e.target.value);
              setQuality(v);
              if (file) void convert(file, format, maxSide, v);
            }}
            className="mt-2.5 w-full accent-[#6c47ff]"
          />
        </div>
      </div>

      <label className="flex min-h-[150px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.04] backdrop-blur-md p-6 text-center hover:border-[#6c47ff] transition-colors cursor-pointer">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFile(f);
              void convert(f);
            }
          }}
        />
        <Sliders className="h-7 w-7 text-[#9e7aff]" />
        <p className="mt-2.5 text-sm font-semibold text-white">
          {file ? file.name : "Drop or select PNG, JPG, or WebP (up to 15 MB)"}
        </p>
        <p className="mt-1 text-xs text-slate-400">Converts locally &amp; strips EXIF/C2PA · 0 credits</p>
      </label>

      {result && file && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-xs">
          <div>
            <p className="font-semibold text-white">
              Ready: {result.w}×{result.h} · {(result.size / 1024).toFixed(1)} KB
            </p>
            <p className="text-emerald-200/80">Metadata stripped automatically</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
              triggerBlobDownload(result.url, `${file.name.replace(/\.[^.]+$/, "")}-clean.${ext}`);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#6c47ff] px-4 font-semibold text-white hover:bg-[#5a36e6] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Download
          </button>
        </div>
      )}
    </div>
  );
}

function QualityReportWidget() {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [metrics, setMetrics] = useState<Awaited<ReturnType<typeof computeRealPsnrSsim>> | null>(null);
  const [busy, setBusy] = useState(false);

  const runCompare = async (a: File, b: File) => {
    setBusy(true);
    try {
      const m = await computeRealPsnrSsim(a, b);
      setMetrics(m);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-white/[0.05] backdrop-blur-xl p-6 space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="flex min-h-[130px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.04] backdrop-blur-md p-4 text-center hover:border-[#6c47ff] cursor-pointer">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFileA(f);
                if (fileB) void runCompare(f, fileB);
              }
            }}
          />
          <Upload className="h-6 w-6 text-[#9e7aff]" />
          <p className="mt-2 text-xs font-semibold text-white">
            {fileA ? fileA.name : "1. Upload Original Image"}
          </p>
        </label>

        <label className="flex min-h-[130px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.04] backdrop-blur-md p-4 text-center hover:border-[#6c47ff] cursor-pointer">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFileB(f);
                if (fileA) void runCompare(fileA, f);
              }
            }}
          />
          <Gauge className="h-6 w-6 text-cyan-400" />
          <p className="mt-2 text-xs font-semibold text-white">
            {fileB ? fileB.name : "2. Upload Cleaned Image"}
          </p>
        </label>
      </div>

      {busy && <p className="text-center text-xs text-slate-400">Computing pixel-level PSNR &amp; SSIM...</p>}

      {metrics && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">PSNR</p>
              <p className="mt-1 text-2xl font-bold font-mono text-white">{metrics.psnrDb} dB</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">SSIM</p>
              <p className="mt-1 text-2xl font-bold font-mono text-emerald-400">{metrics.ssim}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Mean Abs Diff</p>
              <p className="mt-1 text-2xl font-bold font-mono text-[#c4b5fd]">{metrics.mae}</p>
            </div>
          </div>
          <BeforeAfterSlider beforeSrc={metrics.urlA} afterSrc={metrics.urlB} />
        </div>
      )}
    </div>
  );
}

export function ToolsIndexPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-100 pt-10 pb-24">
      <SeoHead
        title={`All AI Image Cleaning Tools | ${BRAND.name}`}
        description="Explore all BeverlyFlow image tools: metadata remover, C2PA/EXIF inspector, Gemini sparkle remover, SynthID remover, AI-detection cleaner, resizer, PSNR/SSIM report, and batch ZIP."
        path="/tools"
      />
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9e7aff]">
            BeverlyFlow Tool Suite
          </span>
          <h1 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Every tool for clean, verified images.
          </h1>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            Run browser-local inspection and metadata stripping for free, or call our Cloudflare
            Workers AI passes via the web app, REST API (<code className="text-[#c4b5fd]">/api/v1</code>),
            and MCP server (<code className="text-[#c4b5fd]">/api/mcp</code>).
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TOOLS_REGISTRY.map((t, idx) => (
            <GlowCard
              key={t.slug}
              to={t.path}
              title={t.name}
              description={t.shortDesc}
              checklist={t.checklist}
              hue={GLOW_HUES[idx % GLOW_HUES.length]}
              creditLabel={t.creditLabel}
              comingSoon={t.status === "coming_soon"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ToolWorkspacePage() {
  const { slug } = useParams<{ slug: string }>();
  const tool: ToolDefinition | undefined = slug ? getToolBySlug(slug) : undefined;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!tool) return <NotFoundPage />;

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pt-10 pb-24">
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        path={tool.path}
        seoConfig={{
          path: tool.path,
          title: tool.seoTitle,
          description: tool.seoDescription,
          h1: tool.name,
          subhead: tool.tagline,
          faqs: tool.faqs,
          relatedLinks: [],
        }}
      />

      <div className="mx-auto max-w-4xl px-5 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-xs font-semibold text-[#c4b5fd]">
            <span>{tool.creditLabel}</span>
            <span>·</span>
            <span>
              {tool.slug === "video-watermark-remover"
                ? "MP4 / MOV / WebM · 100 MB max"
                : "PNG / JPG / WebP · 50 MB max"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
            {tool.name}
          </h1>
          <p className="mx-auto max-w-2xl text-base text-slate-300">{tool.tagline}</p>
        </div>

        {/* Interactive Workspace */}
        {tool.status === "coming_soon" ? (
          <div className="rounded-2xl border border-amber-400/30 bg-white/[0.05] backdrop-blur-xl p-8 text-center space-y-3">
            <Clock className="mx-auto h-9 w-9 text-amber-300" />
            <h2 className="text-xl font-semibold text-white">Coming Soon</h2>
            <p className="mx-auto max-w-lg text-sm text-slate-300">{tool.honestNote}</p>
            <Link
              to="/tools"
              className="mt-2 inline-flex h-10 items-center rounded-xl bg-[#6c47ff] px-5 text-sm font-semibold text-white hover:bg-[#5a36e6]"
            >
              Browse live image tools
            </Link>
          </div>
        ) : tool.slug === "video-watermark-remover" ? (
          <VideoCleanerCard />
        ) : tool.slug === "metadata-inspector" ? (
          <MetadataInspectorWidget />
        ) : tool.slug === "ai-image-scan" ? (
          <MetadataInspectorWidget isHeuristicScan />
        ) : tool.slug === "image-resizer-converter" ? (
          <ResizerConverterWidget />
        ) : tool.slug === "quality-report" ? (
          <QualityReportWidget />
        ) : (
          <div className="text-[#0d0d0d]">
            <ToolCard mediaTabs={["image"]} c2paFirst={tool.slug === "metadata-remover"} />
          </div>
        )}

        {/* Honest Note */}
        <p className="text-center text-xs text-slate-400">{tool.honestNote}</p>

        {/* Long-form explanation + API/MCP snippet */}
        <div className="grid md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-6 rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white">How {tool.name} works</h2>
            <p className="text-sm leading-relaxed text-slate-300">{tool.longIntro}</p>
            <ul className="space-y-2 pt-2 text-xs text-slate-200">
              {tool.checklist.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#9e7aff] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-6 rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Terminal className="h-3.5 w-3.5 text-[#9e7aff]" />
                REST API &amp; MCP
              </span>
              <Link to="/dashboard#api-keys" className="text-[#a5b4fc] hover:underline">
                Get API key →
              </Link>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-black/50 p-3.5 text-[11.5px] leading-relaxed font-mono text-indigo-100">
              <code>{`curl -X POST https://beverlyflow.xyz${tool.apiPath} \\
  -H "Authorization: Bearer bf_your_key" \\
  -H "Idempotency-Key: req_001" \\
  -H "Content-Type: application/json" \\
  -d '{"uploadId":"up_123"}'

# MCP tool name: ${tool.mcpTool}`}</code>
            </pre>
          </div>
        </div>

        {/* FAQ */}
        {tool.faqs.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl">
              {tool.faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white cursor-pointer"
                    >
                      <span>{f.question}</span>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && <p className="px-5 pb-4 text-xs leading-relaxed text-slate-300">{f.answer}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {(() => {
        const article = getToolArticleBySlug(tool.slug);
        return article ? <ToolArticleSection article={article} /> : null;
      })()}
    </div>
  );
}
