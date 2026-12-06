import { useEffect } from "react";
import { BRAND } from "../../shared/config";
import type { SeoPageConfig } from "../../shared/seo";

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  seoConfig?: SeoPageConfig;
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function SeoHead({ title, description, path, seoConfig }: SeoHeadProps) {
  useEffect(() => {
    document.title = title;
    const canonicalPath = seoConfig?.canonicalPath || path;
    const canonicalUrl = `${BRAND.url}${canonicalPath === "/" ? "/" : canonicalPath}`;

    const ogImageUrl = `${BRAND.url}${seoConfig?.ogImage || "/og-image.png"}`;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", ogImageUrl);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", ogImageUrl);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);
  }, [title, description, path, seoConfig]);

  return null;
}
