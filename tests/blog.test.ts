import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BLOG_POSTS } from "../src/shared/blog";
import { BLOG_POSTS_V2 } from "../src/shared/blog-posts-v2";
import { buildFaqJsonLd, SEO_PAGES, TOOL_LANDING_PATHS } from "../src/shared/seo";
import { getSitemapEntries, renderSeoPageSsrHtml } from "../src/shared/seo-ssr";
import { ALL_TOOL_ARTICLES } from "../src/shared/tool-articles";

function extractInternalLinks(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\[[^\]]+\]\((\/[^)\s#?]*)/g)) {
    out.push(m[1]);
  }
  return out;
}

describe("Blog Batch 2 & V2 Renderer", () => {
  it("every post has unique title (<=60), unique description (<=155), and >=4 FAQs", () => {
    const titles = new Set<string>();
    const descs = new Set<string>();
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(6);

    for (const post of BLOG_POSTS) {
      expect(post.title.length, post.slug).toBeLessThanOrEqual(60);
      expect(post.description.length, post.slug).toBeLessThanOrEqual(155);
      expect(post.faqs.length, post.slug).toBeGreaterThanOrEqual(4);
      expect(titles.has(post.title), post.slug).toBe(false);
      expect(descs.has(post.description), post.slug).toBe(false);
      titles.add(post.title);
      descs.add(post.description);
    }
  });

  it("hero and inline image srcs exist under public/ and are .webp", () => {
    for (const post of BLOG_POSTS_V2) {
      expect(post.heroImage).toBeTruthy();
      expect(post.heroImage!.src.endsWith(".webp")).toBe(true);
      const heroFile = path.resolve("public", post.heroImage!.src.replace(/^\//, ""));
      expect(fs.existsSync(heroFile), heroFile).toBe(true);

      const ogPath = post.heroImage!.src.replace(/-hero\.webp$/, "-og.webp");
      const ogFile = path.resolve("public", ogPath.replace(/^\//, ""));
      expect(fs.existsSync(ogFile), ogFile).toBe(true);

      for (const b of post.blocks) {
        if (b.type === "image") {
          expect(b.src.endsWith(".webp")).toBe(true);
          const imgFile = path.resolve("public", b.src.replace(/^\//, ""));
          expect(fs.existsSync(imgFile), imgFile).toBe(true);
        }
      }
    }
  });

  it("internal markdown links resolve to known routes", () => {
    const known = new Set<string>([
      "/",
      "/pricing",
      "/developers",
      "/mcp",
      "/tools",
      "/blog",
      ...Object.keys(SEO_PAGES),
      ...TOOL_LANDING_PATHS,
      ...ALL_TOOL_ARTICLES.map((a) => a.path),
      ...BLOG_POSTS.map((p) => p.path),
    ]);

    for (const post of BLOG_POSTS) {
      const texts: string[] = [];
      if (post.tldr) texts.push(post.tldr);
      for (const b of post.blocks) {
        if (b.type === "h2" || b.type === "h3" || b.type === "p" || b.type === "cta") {
          texts.push(b.text);
        } else if (b.type === "ul" || b.type === "ol") {
          texts.push(...b.items);
        } else if (b.type === "table") {
          texts.push(...b.header);
          for (const row of b.rows) texts.push(...row);
        }
      }
      for (const f of post.faqs) {
        texts.push(f.question, f.answer);
      }

      for (const t of texts) {
        for (const href of extractInternalLinks(t)) {
          expect(known.has(href), `Unknown link ${href} in ${post.slug}`).toBe(true);
        }
      }
    }
  });

  it("sitemap contains all 5 V2 post paths, SSR renders h1+img, JSON-LD has BlogPosting+FAQPage", () => {
    const sitemapPaths = new Set(getSitemapEntries().map((e) => e.path));
    for (const post of BLOG_POSTS_V2) {
      expect(sitemapPaths.has(post.path)).toBe(true);

      const seo = SEO_PAGES[post.path];
      expect(seo).toBeTruthy();

      const ssr = renderSeoPageSsrHtml(seo);
      expect(ssr).toContain(`<h1>${post.h1.replace(/&/g, "&amp;")}</h1>`);
      expect(ssr).toMatch(/<img[^>]+width="\d+"[^>]+height="\d+"/);

      const ld = JSON.parse(buildFaqJsonLd(seo)) as {
        "@graph": { "@type": string }[];
      };
      const types = new Set(ld["@graph"].map((n) => n["@type"]));
      expect(types.has("BlogPosting")).toBe(true);
      expect(types.has("FAQPage")).toBe(true);
      expect(types.has("BreadcrumbList")).toBe(true);
    }
  });
});
