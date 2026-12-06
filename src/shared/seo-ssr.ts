import { BLOG_POSTS, getBlogPostByPath } from "./blog";
import { PLANS } from "./config";
import { getPageLastmod, SEO_PAGES, type SeoPageConfig, TOOL_LANDING_PATHS } from "./seo";
import { ALL_TOOL_ARTICLES } from "./tool-articles";

export const NOINDEX_EXACT_PATHS = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/docs",
]);

export function isNoindexPath(path: string): boolean {
  if (NOINDEX_EXACT_PATHS.has(path)) return true;
  if (path.startsWith("/dashboard/") || path === "/admin" || path.startsWith("/admin/")) {
    return true;
  }
  return false;
}

export function getSitemapEntries(): { path: string; lastmod: string }[] {
  const seen = new Set<string>();
  const entries: { path: string; lastmod: string }[] = [];

  const add = (path: string) => {
    if (seen.has(path)) return;
    if (isNoindexPath(path)) return;
    const seo = SEO_PAGES[path];
    if (seo?.canonicalPath && seo.canonicalPath !== path) return;
    seen.add(path);
    entries.push({ path, lastmod: getPageLastmod(path) });
  };

  add("/");
  add("/tools");
  for (const art of ALL_TOOL_ARTICLES) {
    add(art.path);
  }
  for (const p of TOOL_LANDING_PATHS) {
    add(p);
  }
  for (const post of BLOG_POSTS) {
    add(post.path);
  }
  for (const key of Object.keys(SEO_PAGES)) {
    add(key);
  }

  return entries;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderSeoPageSsrHtml(seo: SeoPageConfig): string {
  const parts: string[] = [];
  parts.push(
    `<main><header><h1>${escapeHtml(seo.h1)}</h1><p>${escapeHtml(seo.subhead)}</p></header>`
  );

  if (seo.path === "/pricing") {
    parts.push("<section><h2>Plans &amp; Credits</h2><ul>");
    for (const p of PLANS) {
      parts.push(
        `<li><h3>${escapeHtml(p.name)}</h3><p>$${p.monthlyUsd}/month ($${p.yearlyMonthlyUsd}/month billed yearly) — ${p.credits.toLocaleString()} credits/month. ${escapeHtml(p.description)}</p></li>`
      );
    }
    parts.push("</ul></section>");
  }

  if (seo.path === "/blog") {
    parts.push("<section><h2>Latest Articles</h2><ul>");
    for (const post of BLOG_POSTS) {
      parts.push(
        `<li><a href="${post.path}"><h3>${escapeHtml(post.h1)}</h3></a><p>${escapeHtml(post.description)}</p></li>`
      );
    }
    parts.push("</ul></section>");
  }

  const blogPost = getBlogPostByPath(seo.path);
  if (blogPost) {
    parts.push("<article>");
    for (const sec of blogPost.sections) {
      parts.push(`<section><h2>${escapeHtml(sec.heading)}</h2>`);
      for (const para of sec.paragraphs) {
        parts.push(`<p>${escapeHtml(para)}</p>`);
      }
      if (sec.bullets) {
        parts.push("<ul>");
        for (const b of sec.bullets) {
          parts.push(`<li><strong>${escapeHtml(b.lead)}</strong> ${escapeHtml(b.text)}</li>`);
        }
        parts.push("</ul>");
      }
      parts.push("</section>");
    }
    parts.push("</article>");
  }

  if (seo.faqs.length > 0) {
    parts.push("<section><h2>Frequently asked questions</h2>");
    for (const faq of seo.faqs) {
      parts.push(`<h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p>`);
    }
    parts.push("</section>");
  }

  if (seo.relatedLinks.length > 0) {
    parts.push('<nav aria-label="Related tools"><ul>');
    for (const link of seo.relatedLinks) {
      parts.push(
        `<li><a href="${link.path}">${escapeHtml(link.label)}</a> — ${escapeHtml(link.desc)}</li>`
      );
    }
    parts.push("</ul></nav>");
  }

  parts.push(
    '<footer><nav aria-label="Site"><a href="/tools">All Tools</a> · <a href="/pricing">Pricing</a> · <a href="/blog">Blog</a></nav></footer></main>'
  );
  return parts.join("");
}
