import { describe, expect, it } from "vitest";
import { buildFaqJsonLd, SEO_PAGES } from "../src/shared/seo";
import { getSitemapEntries, isNoindexPath } from "../src/shared/seo-ssr";
import { buildToolArticleJsonLd, getToolArticleByPath } from "../src/shared/tool-articles";

describe("Technical SEO & Sitemap", () => {
  it("sitemap excludes noindex and redirect paths", () => {
    const entries = getSitemapEntries();
    const paths = entries.map((e) => e.path);

    expect(paths.length).toBeGreaterThan(20);
    for (const p of paths) {
      expect(isNoindexPath(p)).toBe(false);
    }
    expect(paths).not.toContain("/login");
    expect(paths).not.toContain("/signup");
    expect(paths).not.toContain("/forgot-password");
    expect(paths).not.toContain("/reset-password");
    expect(paths).not.toContain("/dashboard");
    expect(paths).not.toContain("/docs");
    expect(paths).not.toContain("/docs/api");
    expect(paths).not.toContain("/docs/mcp");
    expect(paths).not.toContain("/privacy-policy");
    expect(paths).toContain("/privacy");
  });

  it("sitemap lastmods are valid ISO dates and not all identical", () => {
    const entries = getSitemapEntries();
    const dates = new Set<string>();
    for (const e of entries) {
      expect(e.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      dates.add(e.lastmod);
    }
    expect(dates.size).toBeGreaterThan(1);
  });

  it("every sitemap path has an SEO entry or tool article with unique title and description", () => {
    const entries = getSitemapEntries();
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const { path } of entries) {
      const tool = getToolArticleByPath(path);
      const seo = SEO_PAGES[path];
      expect(tool || seo).toBeTruthy();
      const title = tool ? tool.seoTitle : seo!.title;
      const desc = tool ? tool.seoDescription : seo!.description;

      expect(title.length).toBeGreaterThan(5);
      expect(desc.length).toBeGreaterThan(30);
      expect(titles.has(title)).toBe(false);
      expect(descriptions.has(desc)).toBe(false);
      titles.add(title);
      descriptions.add(desc);
    }
  });

  it("JSON-LD parses cleanly for all SEO_PAGES and tool articles", () => {
    for (const seo of Object.values(SEO_PAGES)) {
      const raw = buildFaqJsonLd(seo);
      const parsed = JSON.parse(raw) as { "@context": string; "@graph": unknown[] };
      expect(parsed["@context"]).toBe("https://schema.org");
      expect(Array.isArray(parsed["@graph"])).toBe(true);
      expect(parsed["@graph"].length).toBeGreaterThan(0);
    }

    for (const { path } of getSitemapEntries()) {
      const tool = getToolArticleByPath(path);
      if (tool) {
        const obj = buildToolArticleJsonLd(tool);
        const parsed = JSON.parse(JSON.stringify(obj)) as
          | { "@context": string }
          | { "@context": string }[];
        const ctx = Array.isArray(parsed) ? parsed[0]?.["@context"] : parsed["@context"];
        expect(ctx).toBe("https://schema.org");
      }
    }
  });
});
