import { BRAND } from "../config";

export interface ToolArticleSectionBlock {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  numberedSteps?: string[];
}

export interface ToolArticleComparisonRow {
  method: string;
  privacy: string;
  quality: string;
  speed: string;
  bestFor: string;
}

export interface ToolArticleFaq {
  question: string;
  answer: string;
}

export interface ToolArticle {
  slug: string;
  path: string;
  seoTitle: string; // <= 60 chars
  seoDescription: string; // <= 155 chars
  primaryKeyword: string;
  secondaryKeywords: string[];
  h1: string;
  intro: string; // 2-3 sentences AEO direct answer
  sections: ToolArticleSectionBlock[];
  comparisonHeading: string;
  comparisonRows: ToolArticleComparisonRow[];
  faqs: ToolArticleFaq[];
  relatedTools: { slug: string; label: string; path: string }[];
  relatedPosts: { slug: string; title: string; path: string }[];
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Build SoftwareApplication + HowTo + FAQPage + BreadcrumbList JSON-LD for a tool article */
export function buildToolArticleJsonLd(article: ToolArticle): Record<string, unknown>[] {
  const fullUrl = `${BRAND.url}${article.path}`;
  const howToSection = article.sections.find((s) => s.numberedSteps && s.numberedSteps.length > 0);

  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: article.h1,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: fullUrl,
      description: article.seoDescription,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      publisher: {
        "@type": "Organization",
        name: BRAND.name,
        url: BRAND.url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${BRAND.url}/` },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${BRAND.url}/tools` },
        { "@type": "ListItem", position: 3, name: article.h1, item: fullUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    },
  ];

  if (howToSection?.numberedSteps?.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: howToSection.heading,
      description: article.intro,
      step: howToSection.numberedSteps.map((text, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        text,
      })),
    });
  }

  return schemas;
}

/** Prerender full semantic article HTML inside #root for crawlers and curl verification */
export function renderToolArticleSsrHtml(article: ToolArticle): string {
  const sectionsHtml = article.sections
    .map((sec) => {
      const paras = sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
      const bullets = sec.bullets?.length
        ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
        : "";
      const steps = sec.numberedSteps?.length
        ? `<ol>${sec.numberedSteps.map((st) => `<li>${esc(st)}</li>`).join("")}</ol>`
        : "";
      return `<section id="${esc(sec.id)}"><h2>${esc(sec.heading)}</h2>${paras}${steps}${bullets}</section>`;
    })
    .join("");

  const tableRows = article.comparisonRows
    .map(
      (r) =>
        `<tr><td>${esc(r.method)}</td><td>${esc(r.privacy)}</td><td>${esc(r.quality)}</td><td>${esc(r.speed)}</td><td>${esc(r.bestFor)}</td></tr>`
    )
    .join("");

  const faqHtml = article.faqs
    .map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`)
    .join("");

  const relatedLinks = [
    ...article.relatedTools.map((t) => `<a href="${esc(t.path)}">${esc(t.label)}</a>`),
    ...article.relatedPosts.map((p) => `<a href="${esc(p.path)}">${esc(p.title)}</a>`),
  ].join(" · ");

  return `<main style="max-width:780px;margin:0 auto;padding:32px 20px;color:#edf0f5;font-family:Inter,system-ui,sans-serif">
  <article>
    <h1>${esc(article.h1)}</h1>
    <p>${esc(article.intro)}</p>
    ${sectionsHtml}
    <section id="comparison">
      <h2>${esc(article.comparisonHeading)}</h2>
      <table>
        <thead><tr><th>Approach</th><th>Privacy</th><th>Image Quality</th><th>Speed</th><th>Best For</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </section>
    <section id="faq">
      <h2>Frequently Asked Questions</h2>
      ${faqHtml}
    </section>
    <p>Responsible use: Only process images and media you own or have legal permission to edit. Read our <a href="/acceptable-use">Acceptable Use Policy</a>.</p>
    <nav aria-label="Related resources">${relatedLinks}</nav>
  </article>
</main>`;
}
