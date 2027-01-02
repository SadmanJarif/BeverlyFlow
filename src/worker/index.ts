import { and, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { BLOG_POSTS, getBlogPostByPath } from "../shared/blog";
import { BRAND } from "../shared/config";
import { isAdminPanelRole } from "../shared/rbac";
import { buildFaqJsonLd, SEO_PAGES, TOOL_LANDING_PATHS } from "../shared/seo";
import { getSitemapEntries, isNoindexPath, renderSeoPageSsrHtml } from "../shared/seo-ssr";
import {
  buildToolArticleJsonLd,
  getToolArticleByPath,
  renderToolArticleSsrHtml,
} from "../shared/tool-articles";
import { getDb } from "./db";
import { contactMessages, couponRedemptions, coupons, jobs, users, v1Removals } from "./db/schema";
import type { AppVariables, WorkerEnv } from "./env";
import { recordAuditLog, resolveDbUserAuth } from "./lib/audit";
import { createAuth } from "./lib/auth";
import { purgeExpiredFiles } from "./lib/cleanup";
import { appendLedgerEntry } from "./lib/credits";
import { getClientIp } from "./lib/rate-limit";
import { verifyTurnstileToken } from "./lib/turnstile";
import { adminRoutes } from "./routes/admin";
import { apiKeysRoutes } from "./routes/api-keys";
import { authRoutes } from "./routes/auth";
import { creditsRoutes } from "./routes/credits";
import { filesRoutes } from "./routes/files";
import { jobsRoutes } from "./routes/jobs";
import { mcpRoutes } from "./routes/mcp";
import { paymentsRoutes } from "./routes/payments";
import { referralsRoutes } from "./routes/referrals";
import { scanRoutes } from "./routes/scan";
import { textRoutes } from "./routes/text";
import { v1Routes } from "./routes/v1";
import { webhooksRoutes } from "./routes/webhooks";

const app = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

app.use("/api/*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
});

/** Attach Better Auth session + D1-verified role & ban status */
app.use("/api/*", async (c, next) => {
  const path = c.req.path;
  if (
    path.startsWith("/api/webhooks/") ||
    path.startsWith("/api/files/") ||
    path.startsWith("/api/v1/") ||
    path.startsWith("/api/mcp") ||
    path === "/api/health"
  ) {
    c.set("user", null);
    c.set("sessionId", null);
    return next();
  }

  try {
    const auth = createAuth(c.env, c.req.url);
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (session?.user) {
      const db = getDb(c.env.DB);
      const ip = getClientIp(c.req.raw);
      const authState = await resolveDbUserAuth(db, session.user.id, session.user.email, ip, c.env.ADMIN_EMAIL);
      c.set("user", {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: authState.role,
        banned: authState.banned,
        banReason: authState.banReason,
      });
      c.set("sessionId", session.session.id);

      // Block banned non-owner accounts from API usage (still allow sign-out)
      if (
        authState.banned &&
        authState.role !== "owner" &&
        !path.startsWith("/api/auth/sign-out")
      ) {
        return c.json(
          {
            error: authState.banReason
              ? `Account suspended: ${authState.banReason}`
              : "Account suspended.",
          },
          403
        );
      }
    } else {
      c.set("user", null);
      c.set("sessionId", null);
    }
  } catch {
    c.set("user", null);
    c.set("sessionId", null);
  }

  return next();
});

app.get("/api/health", (c) => {
  return c.json({ ok: true, service: BRAND.name, timestamp: new Date().toISOString() });
});

/** Real public D1 stats for conditional Trust Strip (only shown if above threshold) */
app.get("/api/stats/public", async (c) => {
  try {
    const db = getDb(c.env.DB);
    const [jobsRow, v1Row, usersRow] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(jobs).get(),
      db.select({ count: sql<number>`COUNT(*)` }).from(v1Removals).get(),
      db.select({ count: sql<number>`COUNT(*)` }).from(users).get(),
    ]);
    return c.json({
      imagesProcessed: Number(jobsRow?.count ?? 0) + Number(v1Row?.count ?? 0),
      accounts: Number(usersRow?.count ?? 0),
    });
  } catch {
    return c.json({ imagesProcessed: 0, accounts: 0 });
  }
});

/** Public contact form submission (with Turnstile when configured) */
const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(5).max(4000),
  turnstileToken: z.string().optional(),
});

app.post("/api/contact", async (c) => {
  const raw = await c.req.json().catch(() => null);
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return c.json({ error: "Please fill in all fields cleanly." }, 400);
  }
  const ip = getClientIp(c.req.raw);
  if (c.env.TURNSTILE_SECRET_KEY) {
    const ok = await verifyTurnstileToken(c.env, parsed.data.turnstileToken, ip);
    if (!ok) {
      return c.json({ error: "Bot verification failed. Please retry." }, 400);
    }
  }
  const db = getDb(c.env.DB);
  const id = `msg_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
  await db.insert(contactMessages).values({
    id,
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    body: parsed.data.body,
    status: "unread",
    ipAddress: ip,
    createdAt: new Date(),
  });
  return c.json({ ok: true, id }, 201);
});

/** Redeem a bonus-credit coupon */
app.post("/api/coupons/redeem", async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Sign in to redeem a coupon." }, 401);

  const raw = await c.req.json().catch(() => null);
  const code = typeof raw?.code === "string" ? raw.code.trim().toUpperCase() : "";
  if (!code) return c.json({ error: "Coupon code is required." }, 400);

  const db = getDb(c.env.DB);
  const coupon = await db.select().from(coupons).where(eq(coupons.code, code)).get();
  if (!coupon || !coupon.active) {
    return c.json({ error: "Invalid or inactive coupon code." }, 404);
  }
  if (coupon.type !== "credits") {
    return c.json({ error: "This coupon applies as a checkout discount on Pricing." }, 400);
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return c.json({ error: "This coupon has expired." }, 400);
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return c.json({ error: "This coupon has reached its usage limit." }, 400);
  }

  const userCountRow = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(couponRedemptions)
    .where(and(eq(couponRedemptions.couponId, coupon.id), eq(couponRedemptions.userId, user.id)))
    .get();
  if (Number(userCountRow?.count ?? 0) >= coupon.perUserLimit) {
    return c.json({ error: "You have already redeemed this coupon." }, 409);
  }

  const redemptionId = `crd_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
  await db.insert(couponRedemptions).values({
    id: redemptionId,
    couponId: coupon.id,
    userId: user.id,
    discountCents: 0,
    creditsGranted: coupon.value,
    createdAt: new Date(),
  });
  await db
    .update(coupons)
    .set({ usedCount: sql`${coupons.usedCount} + 1` })
    .where(eq(coupons.id, coupon.id));
  await appendLedgerEntry(db, {
    userId: user.id,
    delta: coupon.value,
    reason: `coupon:${coupon.code}`,
    ref: `coupon_${redemptionId}`,
  });

  return c.json({ ok: true, creditsGranted: coupon.value, code: coupon.code });
});

app.route("/api/auth", authRoutes);
app.route("/api/keys", apiKeysRoutes);
app.route("/api/v1", v1Routes);
app.route("/api/mcp", mcpRoutes);
app.post("/mcp", async (c) => {
  const url = new URL(c.req.url);
  url.pathname = "/api/mcp";
  return app.fetch(new Request(url.toString(), c.req.raw), c.env, c.executionCtx);
});
app.route("/api/scan", scanRoutes);
app.route("/api/jobs", jobsRoutes);
app.route("/api/files", filesRoutes);
app.route("/api/text", textRoutes);
app.route("/api/credits", creditsRoutes);
app.route("/api/referrals", referralsRoutes);
app.route("/api", paymentsRoutes);
app.route("/api/webhooks", webhooksRoutes);
app.route("/api/admin", adminRoutes);

app.all("/api", (c) => c.json({ error: "API route not found" }, 404));
app.all("/api/*", (c) => c.json({ error: "API route not found" }, 404));

/** OAuth 2.0 Protected Resource Metadata for MCP clients (RFC 9728) */
app.get("/.well-known/oauth-protected-resource/api/mcp", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  return c.json(
    {
      resource: `${base}/api/mcp`,
      bearer_methods_supported: ["header"],
      resource_documentation: `${base}/mcp`,
      scopes_supported: ["*"],
    },
    200,
    { "Cache-Control": "public, max-age=3600" }
  );
});

/** Hard server-side 404 gate for /admin and /admin/* (invisible to non-admins & logged-out users) */
app.get("/admin", async (c) => gateAdminHtml(c));
app.get("/admin/*", async (c) => gateAdminHtml(c));

async function gateAdminHtml(c: import("hono").Context<{ Bindings: WorkerEnv; Variables: AppVariables }>) {
  const ip = getClientIp(c.req.raw);
  const db = getDb(c.env.DB);
  let allowed = false;
  let actorId: string | null = null;
  let actorEmail: string | null = null;
  let actorRole: string | null = null;

  try {
    const auth = createAuth(c.env, c.req.url);
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (session?.user) {
      actorId = session.user.id;
      actorEmail = session.user.email;
      const state = await resolveDbUserAuth(db, session.user.id, session.user.email, ip, c.env.ADMIN_EMAIL);
      actorRole = state.role;
      if (!state.banned && isAdminPanelRole(state.role)) {
        allowed = true;
      }
    }
  } catch {
    allowed = false;
  }

  if (!allowed) {
    await recordAuditLog(db, {
      actorId,
      actorEmail,
      actorRole: actorRole ?? "anonymous",
      action: "admin.html_access_denied",
      targetType: "route",
      targetId: c.req.path,
      details: { path: c.req.path, result: 404 },
      ipAddress: ip,
    });
    return c.text("404 Not Found", 404);
  }

  return c.env.ASSETS.fetch(new Request(new URL("/index.html", c.req.url), { method: "GET" }));
}

/** Interactive Scalar API Reference at /docs with #6c47ff accent */
app.get("/docs", (c) => {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API Docs | BeverlyFlow</title>
    <meta name="robots" content="noindex,nofollow" />
    <meta name="description" content="Interactive OpenAPI 3.1 reference for the BeverlyFlow REST API (/api/v1) and MCP server (/api/mcp)." />
    <link rel="canonical" href="${BRAND.url}/docs" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="API Docs | BeverlyFlow" />
    <meta property="og:description" content="Interactive OpenAPI 3.1 reference for the BeverlyFlow REST API (/api/v1) and MCP server (/api/mcp)." />
    <meta property="og:url" content="${BRAND.url}/docs" />
    <meta property="og:image" content="${BRAND.url}/og-image.png" />
    <link rel="icon" href="/favicon.ico" />
    <style>
      body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #000000; }
      :root { --scalar-color-accent: #6c47ff; }
    </style>
  </head>
  <body>
    <script id="api-reference" data-url="/api/v1/openapi.json"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>`;
  return c.html(html, 200, { "X-Robots-Tag": "noindex, nofollow" });
});

app.get("/robots.txt", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "# AI search crawlers are welcome to index and cite public pages",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "User-agent: Claude-SearchBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "# User-triggered AI fetchers (a person asked the assistant to open this page)",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "User-agent: Claude-User",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "User-agent: Perplexity-User",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    "User-agent: Bingbot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /dashboard",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
  return c.text(body, 200, { "Cache-Control": "public, max-age=3600" });
});

app.get("/llms.txt", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const blogLines = BLOG_POSTS.map((p) => `- ${p.h1}: ${base}${p.path}`).join("\n");
  const md = `# ${BRAND.name}

> ${BRAND.tagline}

BeverlyFlow is an AI metadata inspector and privacy cleaner for your own files: it checks C2PA, XMP and EXIF metadata in the browser, helps remove private metadata before sharing, and offers credit-based cleaning tools, a REST API and an MCP server on Cloudflare Workers. Use it only for media you own or have permission to edit; AI disclosure duties still apply.

## Key Capabilities
- **Free Browser Detector & C2PA Stripper**: Inspect PNG caBX/jumb/iTXt and JPEG APP11/EXIF/XMP markers locally in the browser with confidence breakdown before uploading. Lossless PNG output preserved.
- **Interactive Editor**: Before/after slider with 1x–3x zoom and pan, manual watermark brush mask overlay with undo, Ctrl+V screenshot paste, HTTPS image URL import, PNG/JPG/WebP export, and 1-click clipboard copy.
- **Batch Processing**: Clean up to 20 images at once with a progress queue, per-item retry, and ZIP export.
- **Visible Corner Logo & Sparkle Removal**: Mask-safe edge inpainting preserving original dimensions and PNG format.
- **SynthID-Class Disruption**: Diffusion regeneration pass via Cloudflare Workers AI (honest disclosure: disruption is not guaranteed across every detector).
- **Developer REST API & MCP Server**: Scoped \`bf_\` API keys, idempotent \`/api/v1/*\` endpoints, OpenAPI 3.1 reference at \`${base}/docs\`, and remote Streamable-HTTP MCP server at \`${base}/api/mcp\` for Claude Code, Cursor, VS Code, Windsurf, Cline, and Zed.
- **Privacy & Retention**: Temporary job files are automatically purged after 24 hours by an hourly scheduled Cloudflare Worker cron job, or immediately via the Dashboard Delete button.

## Pricing & Credits
- **Free Signup**: 3 free starter credits + unlimited browser-side C2PA/metadata inspection.
- **Referral Program**: Give 5 credits, get 5 credits when an invited friend signs up.
- **Subscription Plans**: Starter ($9/mo or $7/mo billed yearly $84/yr, 600 cr/mo), Grow ($19/mo or $14/mo billed yearly $168/yr, 1,200 cr/mo), Scale ($39/mo or $29/mo billed yearly $348/yr, 2,400 cr/mo), Pro ($79/mo or $58/mo billed yearly $696/yr, 4,800 cr/mo) — yearly saves 22-27% with the same monthly credits, plus $1 1-day trial via NOWPayments.
- **One-Time Credit Top-Ups**: 80 cr ($4.90), 250 cr ($9.90), 600 cr ($19.90) via NOWPayments crypto.

## Facts for citation
- BeverlyFlow checks and cleans AI image metadata: C2PA Content Credentials, XMP, EXIF (including GPS) and IPTC signals, plus visible corner logos and SynthID-class invisible watermarks.
- Scanning and metadata stripping run locally in the browser; files are uploaded only for a server-side Deep Clean, and website jobs auto-delete after 24 hours.
- Honest limit: metadata cleaning removes container signals, but no tool can guarantee a platform will not apply an AI label, because platforms also use visual detection.
- New accounts get 3 free credits with no card required. Support via the contact page: ${base}/contact

## Important URLs
- Home & Live Editor: ${base}/
- All 10 Tools: ${base}/tools
- Free C2PA Metadata Viewer & EXIF Inspector: ${base}/tools/metadata-inspector
- About BeverlyFlow (who runs it): ${base}/about
- Pricing: ${base}/pricing
- REST API Guide: ${base}/developers
- OpenAPI JSON Spec: ${base}/api/v1/openapi.json
- MCP Server Setup: ${base}/mcp
- Blog & Technical Guides: ${base}/blog
${blogLines}
- Privacy Policy: ${base}/privacy
- Terms of Service: ${base}/terms
- Refund Policy: ${base}/refund-policy
`;
  return c.text(md, 200, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  });
});

app.get("/rss.xml", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const items = BLOG_POSTS.map((post) => {
    const pubDate = new Date(`${post.publishedAt}T00:00:00Z`).toUTCString();
    return `    <item>
      <title>${esc(post.h1)}</title>
      <link>${base}${post.path}</link>
      <guid isPermaLink="true">${base}${post.path}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${esc(post.description)}</description>
    </item>`;
  }).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${BRAND.name} Blog</title>
    <link>${base}/blog</link>
    <description>Technical notes on C2PA provenance headers, SynthID watermarks, metadata stripping, and image export workflows.</description>
    <language>en-us</language>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  return c.body(xml, 200, {
    "Content-Type": "application/rss+xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  });
});

app.on(["GET", "HEAD"], "/sitemap.xml", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const entries = getSitemapEntries();
  const urls = entries
    .map(
      (item) => `  <url>
    <loc>${base}${item.path === "/" ? "/" : item.path}</loc>
    <lastmod>${item.lastmod}</lastmod>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  const headers = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  };
  if (c.req.method === "HEAD") {
    return c.body(null, 200, headers);
  }
  return c.body(xml, 200, headers);
});

const KNOWN_SPA_PATHS = new Set([
  "/",
  "/pricing",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/tools",
  "/developers",
  "/docs/api",
  "/docs/mcp",
  "/mcp",
  "/ai-text-rewriter",
  "/blog",
  ...BLOG_POSTS.map((p) => p.path),
  "/terms",
  "/privacy-policy",
  "/privacy",
  "/refund-policy",
  "/refund",
  "/cancellation-policy",
  "/fulfillment-policy",
  "/cookie-policy",
  "/acceptable-use",
  "/dmca",
  "/disclaimer",
  "/about",
  "/contact",
  ...TOOL_LANDING_PATHS,
]);

const KNOWN_TOOL_SLUGS = new Set([
  "metadata-remover",
  "metadata-inspector",
  "gemini-logo-remover",
  "synthid-remover",
  "ai-detection-cleaner",
  "ai-image-scan",
  "image-resizer-converter",
  "quality-report",
  "batch",
  "video-watermark-remover",
]);

function isKnownAppRoute(path: string): boolean {
  if (KNOWN_SPA_PATHS.has(path)) return true;
  if (path.startsWith("/dashboard/")) return true;
  if (path.startsWith("/tools/")) {
    const slug = path.slice("/tools/".length);
    return KNOWN_TOOL_SLUGS.has(slug);
  }
  return false;
}

app.get("*", async (c) => {
  if (!c.env.ASSETS) {
    return c.text("Static assets binding not available", 500);
  }

  const reqUrl = new URL(c.req.url);
  // Canonical host redirect: www.beverlyflow.xyz -> beverlyflow.xyz (301)
  if (reqUrl.hostname === "www.beverlyflow.xyz") {
    reqUrl.hostname = "beverlyflow.xyz";
    return c.redirect(reqUrl.toString(), 301);
  }

  // Trailing slash redirect: /pricing/ -> /pricing (301)
  if (reqUrl.pathname !== "/" && reqUrl.pathname.endsWith("/")) {
    reqUrl.pathname = reqUrl.pathname.replace(/\/+$/, "") || "/";
    return c.redirect(reqUrl.toString(), 301);
  }

  const path = reqUrl.pathname;
  const legalRedirects: Record<string, string> = {
    "/terms-of-service": "/terms",
    "/tos": "/terms",
    "/privacy-policy": "/privacy",
    "/refund": "/refund-policy",
    "/refunds": "/refund-policy",
    "/cookies": "/cookie-policy",
    "/aup": "/acceptable-use",
    "/legal": "/terms",
  };
  if (legalRedirects[path]) {
    const target = new URL(legalRedirects[path], reqUrl.origin);
    target.search = reqUrl.search;
    return c.redirect(target.toString(), 301);
  }
  let assetResponse = await c.env.ASSETS.fetch(c.req.raw);

  // If a real static file matched (JS, CSS, WebP, PNG, ICO), return it directly
  const contentType = assetResponse.headers.get("content-type") || "";
  if (assetResponse.status === 200 && !contentType.includes("text/html")) {
    return assetResponse;
  }

  // Otherwise load the SPA shell (/index.html)
  if (assetResponse.status !== 200 || !contentType.includes("text/html")) {
    assetResponse = await c.env.ASSETS.fetch(
      new Request(new URL("/index.html", c.req.url), { method: "GET" })
    );
  }

  // Return genuine HTTP 404 status for unknown routes (noindex, own title, no canonical)
  if (!isKnownAppRoute(path)) {
    const headers404 = new Headers(assetResponse.headers);
    headers404.set("X-Robots-Tag", "noindex, nofollow");
    const transformed404 = new HTMLRewriter()
      .on("title", {
        element(el) {
          el.setInnerContent("Page not found | BeverlyFlow");
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.remove();
        },
      })
      .on("head", {
        element(el) {
          el.append('<meta name="robots" content="noindex,nofollow">', { html: true });
        },
      })
      .transform(assetResponse);
    return new Response(transformed404.body, {
      status: 404,
      headers: headers404,
    });
  }

  const noindex = isNoindexPath(path);
  const robotsMeta = noindex
    ? "noindex,nofollow"
    : "index,follow,max-image-preview:large,max-snippet:-1";

  const toolArticle = getToolArticleByPath(path);
  const seo = SEO_PAGES[path];

  if (toolArticle) {
    const canonical = `${(c.env.APP_URL || BRAND.url).replace(/\/$/, "")}${toolArticle.path}`;
    const jsonLd = JSON.stringify(buildToolArticleJsonLd(toolArticle));
    const ssrArticleHtml = renderToolArticleSsrHtml(toolArticle);

    return new HTMLRewriter()
      .on("title", {
        element(el) {
          el.setInnerContent(toolArticle.seoTitle);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute("content", toolArticle.seoDescription);
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute("href", canonical);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute("content", toolArticle.seoTitle);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute("content", toolArticle.seoDescription);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute("content", canonical);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute("content", toolArticle.seoTitle);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute("content", toolArticle.seoDescription);
        },
      })
      .on("head", {
        element(el) {
          el.append(`<meta name="robots" content="${robotsMeta}">`, { html: true });
          el.append(
            `<script id="beverlyflow-jsonld" type="application/ld+json">${jsonLd}</script>`,
            { html: true }
          );
        },
      })
      .on("#root", {
        element(el) {
          el.setInnerContent(ssrArticleHtml, { html: true });
        },
      })
      .transform(assetResponse);
  }

  if (!seo) {
    if (noindex) {
      const headersNoindex = new Headers(assetResponse.headers);
      headersNoindex.set("X-Robots-Tag", "noindex, nofollow");
      const transformed = new HTMLRewriter()
        .on("head", {
          element(el) {
            el.append('<meta name="robots" content="noindex,nofollow">', { html: true });
          },
        })
        .transform(assetResponse);
      return new Response(transformed.body, { status: 200, headers: headersNoindex });
    }
    return assetResponse;
  }

  const canonicalPath = seo.canonicalPath || seo.path;
  const baseUrl = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const canonical = `${baseUrl}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const ogImageUrl = `${baseUrl}${seo.ogImage || "/og-image.png"}`;
  const jsonLd = buildFaqJsonLd(seo);
  const ssrHtml = renderSeoPageSsrHtml(seo);
  const blogPost = getBlogPostByPath(canonicalPath);
  const isBlogPost = Boolean(blogPost);

  const rewriter = new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(seo.title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute("content", seo.description);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute("href", canonical);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute("content", seo.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute("content", seo.description);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute("content", canonical);
      },
    })
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute("content", ogImageUrl);
      },
    })
    .on('meta[property="og:type"]', {
      element(el) {
        if (isBlogPost) el.setAttribute("content", "article");
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute("content", seo.title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute("content", seo.description);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute("content", ogImageUrl);
      },
    })
    .on("head", {
      element(el) {
        el.append(`<meta name="robots" content="${robotsMeta}">`, { html: true });
        if (blogPost) {
          el.append(
            `<meta property="article:published_time" content="${blogPost.publishedAt}">`,
            { html: true }
          );
          el.append(
            `<meta property="article:modified_time" content="${blogPost.updatedAt}">`,
            { html: true }
          );
          for (const tag of blogPost.tags) {
            el.append(
              `<meta property="article:tag" content="${tag.replace(/"/g, "&quot;")}">`,
              { html: true }
            );
          }
        }
        el.append(
          `<script id="beverlyflow-jsonld" type="application/ld+json">${jsonLd}</script>`,
          { html: true }
        );
      },
    })
    .on("#root", {
      element(el) {
        el.setInnerContent(ssrHtml, { html: true });
      },
    });

  const out = rewriter.transform(assetResponse);
  if (noindex) {
    const headers = new Headers(out.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(out.body, { status: out.status, headers });
  }
  return out;
});

export default {
  fetch: app.fetch,
  async scheduled(_controller: ScheduledController, env: WorkerEnv, ctx: ExecutionContext) {
    ctx.waitUntil(
      purgeExpiredFiles(env).then((res) => {
        console.log(
          `[BeverlyFlow Cron] Purged ${res.objectsDeleted} expired objects across ${res.jobsProcessed} jobs.`
        );
      })
    );
  },
} satisfies ExportedHandler<WorkerEnv>;
