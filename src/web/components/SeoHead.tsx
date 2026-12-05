import { useEffect } from "react";
import { BRAND } from "../../shared/config";
import { buildFaqJsonLd, type SeoPageConfig } from "../../shared/seo";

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
    const canonicalUrl = `${BRAND.url}${path === "/" ? "/" : path}`;

    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    const existingJsonLd = document.getElementById("beverlyflow-jsonld");
    if (seoConfig) {
      const script = existingJsonLd || document.createElement("script");
      script.id = "beverlyflow-jsonld";
      script.setAttribute("type", "application/ld+json");
      script.textContent = buildFaqJsonLd(seoConfig);
      if (!existingJsonLd) document.head.appendChild(script);
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [title, description, path, seoConfig]);

  return null;
}
