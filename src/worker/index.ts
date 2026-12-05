import { Hono } from "hono";
import { BRAND } from "../shared/config";
import { buildFaqJsonLd, SEO_PAGES, TOOL_LANDING_PATHS } from "../shared/seo";
import type { AppVariables, WorkerEnv } from "./env";
import { createAuth } from "./lib/auth";
import { purgeExpiredFiles } from "./lib/cleanup";
import { adminRoutes } from "./routes/admin";
import { apiKeysRoutes } from "./routes/api-keys";
import { authRoutes } from "./routes/auth";
import { creditsRoutes } from "./routes/credits";
import { filesRoutes } from "./routes/files";
import { jobsRoutes } from "./routes/jobs";
import { mcpRoutes } from "./routes/mcp";
import { paymentsRoutes } from "./routes/payments";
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

/** Attach Better Auth session for browser API routes (skip public/bearer-only routes) */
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
      c.set("user", {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      });
      c.set("sessionId", session.session.id);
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

app.route("/api/auth", authRoutes);
app.route("/api/keys", apiKeysRoutes);
app.route("/api/v1", v1Routes);
app.route("/api/mcp", mcpRoutes);
app.route("/api/scan", scanRoutes);
app.route("/api/jobs", jobsRoutes);
app.route("/api/files", filesRoutes);
app.route("/api/text", textRoutes);
app.route("/api/credits", creditsRoutes);
app.route("/api", paymentsRoutes);
app.route("/api/webhooks", webhooksRoutes);
app.route("/api/admin", adminRoutes);

app.all("/api/*", (c) => c.json({ error: "API route not found" }, 404));

/** Interactive Scalar API Reference at /docs with #6c47ff accent */
app.get("/docs", (c) => {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API Docs | BeverlyFlow</title>
    <meta name="description" content="Interactive OpenAPI 3.1 reference for the BeverlyFlow REST API (/api/v1) and MCP server (/api/mcp)." />
    <link rel="canonical" href="${BRAND.url}/docs" />
    <link rel="icon" href="/favicon.ico" />
    <style>
      body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #ffffff; }
      :root { --scalar-color-accent: #6c47ff; }
      .bf-docs-bar {
        display: flex; align-items: center; justify-content: space-between;
        height: 56px; padding: 0 24px; border-bottom: 1px solid #ebebeb; background: #ffffff;
      }
      .bf-docs-bar a { text-decoration: none; color: #0d0d0d; font-size: 14px; font-weight: 600; }
      .bf-docs-brand { display: inline-flex; align-items: center; gap: 10px; }
      .bf-docs-links { display: inline-flex; align-items: center; gap: 18px; }
      .bf-docs-links a { color: #6b6b73; font-weight: 500; }
      .bf-docs-links a:hover { color: #0d0d0d; }
      .bf-docs-cta {
        background: #6c47ff; color: #ffffff !important; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600 !important;
      }
    </style>
  </head>
  <body>
    <header class="bf-docs-bar">
      <a class="bf-docs-brand" href="/">
        <img src="/favicon-32.png" alt="BeverlyFlow" width="28" height="28" style="border-radius:7px;" />
        <span>BeverlyFlow <span style="color:#6c47ff;font-weight:500;">API Docs</span></span>
      </a>
      <nav class="bf-docs-links">
        <a href="/mcp">MCP &amp; API</a>
        <a href="/pricing">Pricing</a>
        <a href="/dashboard#api-keys" class="bf-docs-cta">Get API key</a>
      </nav>
    </header>
    <script id="api-reference" data-url="/api/v1/openapi.json"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>`;
  return c.html(html, 200);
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
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
  return c.text(body, 200, { "Cache-Control": "public, max-age=3600" });
});

app.get("/sitemap.xml", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const today = new Date().toISOString().slice(0, 10);

  const paths: { path: string; priority: string; freq: string }[] = [
    { path: "/", priority: "1.0", freq: "weekly" },
    { path: "/pricing", priority: "0.9", freq: "weekly" },
    { path: "/mcp", priority: "0.9", freq: "weekly" },
    { path: "/docs", priority: "0.8", freq: "weekly" },
    ...TOOL_LANDING_PATHS.map((path) => ({ path, priority: "0.9", freq: "weekly" })),
    { path: "/blog", priority: "0.7", freq: "weekly" },
    { path: "/blog/ai-info-labels-and-synthid-guide", priority: "0.8", freq: "monthly" },
    { path: "/terms", priority: "0.4", freq: "monthly" },
    { path: "/privacy-policy", priority: "0.4", freq: "monthly" },
    { path: "/refund-policy", priority: "0.4", freq: "monthly" },
    { path: "/cancellation-policy", priority: "0.4", freq: "monthly" },
    { path: "/fulfillment-policy", priority: "0.4", freq: "monthly" },
  ];

  const urls = paths
    .map(
      (item) => `  <url>
    <loc>${base}${item.path === "/" ? "/" : item.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.freq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return c.body(xml, 200, {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  });
});

app.get("*", async (c) => {
  if (!c.env.ASSETS) {
    return c.text("Static assets binding not available", 500);
  }

  const reqUrl = new URL(c.req.url);
  const path = reqUrl.pathname === "/" ? "/" : reqUrl.pathname.replace(/\/$/, "");
  const assetResponse = await c.env.ASSETS.fetch(c.req.raw);

  const contentType = assetResponse.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return assetResponse;
  }

  const seo = SEO_PAGES[path];
  if (!seo) {
    return assetResponse;
  }

  const canonical = `${(c.env.APP_URL || BRAND.url).replace(/\/$/, "")}${
    seo.path === "/" ? "/" : seo.path
  }`;
  const jsonLd = buildFaqJsonLd(seo);

  return new HTMLRewriter()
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
    .on("head", {
      element(el) {
        el.append(
          `<script id="beverlyflow-jsonld" type="application/ld+json">${jsonLd}</script>`,
          { html: true }
        );
      },
    })
    .transform(assetResponse);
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
