import {
  BLOG_POSTS,
  escapeHtml,
  getBlogPostByPath,
  renderInlineMarkdownHtml,
} from "./blog";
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


// Prerendered first paint: styled hero/header shown immediately on link
// click, before the JS bundle loads. React replaces #root on mount with
// the same design, so there is no black shell / unstyled flash. The SEO
// <main> below stays in the same HTML for crawlers/no-JS.
function renderPrerenderHeader(seo: SeoPageConfig): string {
  if (seo.path === "/") {
    return (
      '<div class="bf-pre" aria-hidden="true">' +
      '<div class="bf-pre-card">' +
      '<picture><source type="image/avif" srcset="/hero/hero-emperor-army-960.avif 960w, /hero/hero-emperor-army-1280.avif 1280w" sizes="(max-width:1280px) 100vw,1280px">' +
      '<img src="/hero/hero-emperor-army-original.jpg" alt="" width="1280" height="720" fetchpriority="high"></picture>' +
      '<div class="bf-pre-shade"></div>' +
      '<div class="bf-pre-logo">BeverlyFlow</div>' +
      '<div class="bf-pre-body">' +
      '<span class="bf-pre-badge"><b>NEW</b> Free scan \u00b7 No signup required</span>' +
      '<p class="bf-pre-h1">Know your file\'s metadata.<span>Share it with confidence.</span></p>' +
      '<p class="bf-pre-sub">Inspect <b>C2PA</b>, <b>EXIF</b> and private metadata in your own files in seconds \u2014 original resolution, zero quality loss.</p>' +
      '<div class="bf-pre-upload">Drop your image here<br><small>or click to browse \u00b7 free scan</small></div>' +
      "</div></div></div>"
    );
  }
  return (
    '<div class="bf-pre bf-pre-page" aria-hidden="true"><div class="bf-pre-card bf-pre-card-page">' +
    '<div class="bf-pre-logo">BeverlyFlow</div>' +
    '<div class="bf-pre-body"><p class="bf-pre-h1 bf-pre-h1-page">' + escapeHtml(seo.h1) + "</p>" +
    '<p class="bf-pre-sub">' + escapeHtml(seo.subhead) + "</p></div></div></div>"
  );
}

export function renderSeoPageSsrHtml(seo: SeoPageConfig): string {
  const parts: string[] = [];
  const blogPost = getBlogPostByPath(seo.path);

  if (blogPost) {
    parts.push(`<main><article><header><h1>${escapeHtml(blogPost.h1)}</h1>`);
    parts.push(`<p>${escapeHtml(blogPost.description)}</p></header>`);
    if (blogPost.heroImage) {
      parts.push(
        `<figure><img src="${escapeHtml(blogPost.heroImage.src)}" alt="${escapeHtml(blogPost.heroImage.alt)}" width="${blogPost.heroImage.width}" height="${blogPost.heroImage.height}" />${
          blogPost.heroImage.caption
            ? `<figcaption>${escapeHtml(blogPost.heroImage.caption)}</figcaption>`
            : ""
        }</figure>`
      );
    }
    if (blogPost.tldr) {
      parts.push(`<section><h2>TL;DR</h2><p>${renderInlineMarkdownHtml(blogPost.tldr)}</p></section>`);
    }
    for (const b of blogPost.blocks) {
      if (b.type === "h2") {
        parts.push(`<h2>${renderInlineMarkdownHtml(b.text)}</h2>`);
      } else if (b.type === "h3") {
        parts.push(`<h3>${renderInlineMarkdownHtml(b.text)}</h3>`);
      } else if (b.type === "p") {
        parts.push(`<p>${renderInlineMarkdownHtml(b.text)}</p>`);
      } else if (b.type === "ul") {
        parts.push(
          `<ul>${b.items.map((it) => `<li>${renderInlineMarkdownHtml(it)}</li>`).join("")}</ul>`
        );
      } else if (b.type === "ol") {
        parts.push(
          `<ol>${b.items.map((it) => `<li>${renderInlineMarkdownHtml(it)}</li>`).join("")}</ol>`
        );
      } else if (b.type === "table") {
        const ths = b.header.map((h) => `<th>${renderInlineMarkdownHtml(h)}</th>`).join("");
        const trs = b.rows
          .map(
            (row) =>
              `<tr>${row.map((cell) => `<td>${renderInlineMarkdownHtml(cell)}</td>`).join("")}</tr>`
          )
          .join("");
        parts.push(`<table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`);
      } else if (b.type === "image") {
        const w = b.width || 1200;
        const h = b.height || 900;
        parts.push(
          `<figure><img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt)}" width="${w}" height="${h}" />${
            b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ""
          }</figure>`
        );
      } else if (b.type === "cta") {
        parts.push(`<aside><p>${renderInlineMarkdownHtml(b.text)}</p></aside>`);
      }
    }
    if (blogPost.faqs.length > 0) {
      parts.push("<section><h2>Frequently asked questions</h2>");
      for (const faq of blogPost.faqs) {
        parts.push(
          `<h3>${escapeHtml(faq.question)}</h3><p>${renderInlineMarkdownHtml(faq.answer)}</p>`
        );
      }
      parts.push("</section>");
    }
    const others = BLOG_POSTS.filter((p) => p.slug !== blogPost.slug).slice(0, 4);
    if (others.length > 0) {
      parts.push('<nav aria-label="Related guides"><h2>Related guides</h2><ul>');
      for (const o of others) {
        parts.push(`<li><a href="${o.path}">${escapeHtml(o.h1)}</a></li>`);
      }
      parts.push("</ul></nav>");
    }
    parts.push(
      '</article><footer><nav aria-label="Site"><a href="/tools">All Tools</a> · <a href="/pricing">Pricing</a> · <a href="/blog">Blog</a></nav></footer></main>'
    );
    return renderPrerenderHeader(seo) + parts.join("");
  }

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

  if (seo.path === "/tools") {
    // Hub-and-spoke: the tools hub must link to every individual tool page
    // with descriptive anchor text so crawlers (and buyers) can reach each
    // tool in one click instead of relying on the sitemap alone.
    parts.push(
      "<section><h2>Every BeverlyFlow Tool, in Workflow Order</h2>" +
        "<p>Start by inspecting what your file carries, strip the metadata you do not want to share, " +
        "then clean visible logos or disrupt invisible signals. Each tool below has its own page with " +
        "steps, limits, pricing in credits, and answers to common questions.</p><ul>"
    );
    for (const art of ALL_TOOL_ARTICLES) {
      parts.push(
        `<li><a href="${art.path}">${escapeHtml(art.h1)}</a> — ${escapeHtml(art.seoDescription)}</li>`
      );
    }
    parts.push(
      '<li><a href="/ai-text-rewriter">AI Text Rewriter</a> — Rewrite AI-drafted text in a more natural voice before you publish it.</li>'
    );
    parts.push("</ul></section>");
  }

  if (seo.path === "/blog") {
    parts.push("<section><h2>Latest Articles</h2><ul>");
    for (const post of BLOG_POSTS) {
      const thumb = post.heroImage
        ? `<img src="${escapeHtml(post.heroImage.src)}" alt="${escapeHtml(post.heroImage.alt)}" width="${post.heroImage.width}" height="${post.heroImage.height}" />`
        : "";
      parts.push(
        `<li><a href="${post.path}">${thumb}<h3>${escapeHtml(post.h1)}</h3></a><p>${escapeHtml(post.description)}</p></li>`
      );
    }
    parts.push("</ul></section>");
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
  return renderPrerenderHeader(seo) + parts.join("");
}
