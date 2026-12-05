import { Hono } from "hono";
import { BRAND } from "../shared/config";
import { buildFaqJsonLd, SEO_LANDING_PATHS, SEO_PAGES } from "../shared/seo";
import type { AppVariables, WorkerEnv } from "./env";
import { createAuth } from "./lib/auth";
import { purgeExpiredFiles } from "./lib/cleanup";
import { adminRoutes } from "./routes/admin";
import { authRoutes } from "./routes/auth";
import { creditsRoutes } from "./routes/credits";
import { filesRoutes } from "./routes/files";
import { jobsRoutes } from "./routes/jobs";
import { paymentsRoutes } from "./routes/payments";
import { scanRoutes } from "./routes/scan";
import { textRoutes } from "./routes/text";
import { webhooksRoutes } from "./routes/webhooks";

const app = new Hono<{ Bindings: WorkerEnv; Variables: AppVariables }>();

/**
 * Security & privacy response headers on all API routes
 */
app.use("/api/*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
});

/**
 * Attach authenticated Better Auth session to Hono context for API requests
 * (skips webhooks and signed file downloads to keep them ultra-fast)
 */
app.use("/api/*", async (c, next) => {
  const path = c.req.path;
  if (
    path.startsWith("/api/webhooks/") ||
    path.startsWith("/api/files/") ||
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
  return c.json({
    ok: true,
    service: BRAND.name,
    timestamp: new Date().toISOString(),
  });
});

// Mount API routers
app.route("/api/auth", authRoutes);
app.route("/api/scan", scanRoutes);
app.route("/api/jobs", jobsRoutes);
app.route("/api/files", filesRoutes);
app.route("/api/text", textRoutes);
app.route("/api/credits", creditsRoutes);
app.route("/api", paymentsRoutes);
app.route("/api/webhooks", webhooksRoutes);
app.route("/api/admin", adminRoutes);

app.all("/api/*", (c) => {
  return c.json({ error: "API route not found" }, 404);
});

/** Dynamic robots.txt */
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

/** Dynamic sitemap.xml covering home, all 6 SEO landing pages, pricing, legal, and contact */
app.get("/sitemap.xml", (c) => {
  const base = (c.env.APP_URL || BRAND.url).replace(/\/$/, "");
  const today = new Date().toISOString().slice(0, 10);

  const staticPaths: { path: string; priority: string; freq: string }[] = [
    { path: "/", priority: "1.0", freq: "weekly" },
    ...SEO_LANDING_PATHS.map((path) => ({ path, priority: "0.9", freq: "weekly" })),
    { path: "/pricing", priority: "0.8", freq: "weekly" },
    { path: "/developers", priority: "0.7", freq: "monthly" },
    { path: "/contact", priority: "0.5", freq: "monthly" },
    { path: "/terms", priority: "0.4", freq: "monthly" },
    { path: "/privacy", priority: "0.4", freq: "monthly" },
    { path: "/refund", priority: "0.4", freq: "monthly" },
    { path: "/acceptable-use", priority: "0.4", freq: "monthly" },
  ];

  const urls = staticPaths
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

/**
 * Fallback to Static Assets SPA with HTMLRewriter SEO injection so search engines
 * and social scrapers receive unique <title>, meta description, canonical, OG tags,
 * and FAQPage JSON-LD for every SEO landing page without needing JS execution.
 */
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
          `[BeverlyFlow Cron] Purged ${res.objectsDeleted} expired R2 objects across ${res.jobsProcessed} jobs.`
        );
      })
    );
  },
} satisfies ExportedHandler<WorkerEnv>;
