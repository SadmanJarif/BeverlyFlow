import { BLOG_POSTS_V2 } from "./blog-posts-v2";
import { BRAND } from "./config";

export interface BlogHeroImage {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export type BlogBlock =
  | { type: "h2" | "h3" | "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "image"; src: string; alt: string; caption?: string; width?: number; height?: number }
  | { type: "cta"; text: string }
  | { type: "table"; header: string[]; rows: string[][] };

export interface BlogPostV2 {
  slug: string;
  path: string;
  title: string;
  h1: string;
  description: string;
  category: string;
  tags: string[];
  primaryKeyword?: string;
  author?: string;
  publishedAt: string;
  updatedAt: string;
  publishedLabel: string;
  readTime: string;
  tldr?: string;
  heroImage?: BlogHeroImage;
  ogImage?: string;
  blocks: BlogBlock[];
  faqs: BlogFaq[];
}

export type BlogPost = BlogPostV2;

const LEGACY_POST: BlogPostV2 = {
  slug: "ai-info-labels-and-synthid-guide",
  path: "/blog/ai-info-labels-and-synthid-guide",
  title: "How AI Info Labels, C2PA & SynthID Work | BeverlyFlow",
  h1: "How Social Platforms Detect AI Images: C2PA, XMP & SynthID Explained",
  description:
    "A technical breakdown of how Instagram, TikTok, and Google detect AI images using C2PA manifests, XMP headers, and SynthID pixel patterns.",
  category: "Technical Guide",
  tags: ["C2PA", "SynthID", "XMP", "AI Info", "Metadata"],
  primaryKeyword: "AI Info labels C2PA SynthID",
  author: "BeverlyFlow Engineering",
  publishedAt: "2026-12-05",
  updatedAt: "2026-12-05",
  publishedLabel: "December 5, 2026",
  readTime: "5 min read",
  tldr: "Modern AI generators embed up to three independent layers: **C2PA/XMP container metadata**, **visible corner sparkles**, and **imperceptible SynthID pixel patterns**. Stripping headers locally removes C2PA cleanly; disrupting pixel watermarks requires controlled regeneration.",
  blocks: [
    { type: "h2", text: "1. Three distinct layers of AI provenance" },
    {
      type: "p",
      text: "When an image leaves a modern generator such as Gemini, Imagen, or GPT Image, it can carry up to three independent markers. Treating them as a single problem is why simple screenshot tricks or EXIF strippers often behave inconsistently:",
    },
    {
      type: "ul",
      items: [
        '**Container metadata (C2PA, XMP, EXIF):** Structured headers embedded alongside pixel data—such as PNG `caBX` / JUMBF boxes, JPEG `APP11` manifests, and `iTXt XML:com.adobe.xmp` packets. Social platforms inspect these headers directly when deciding whether to attach an "AI Info" badge.',
        "**Visible corner marks:** Semi-transparent sparkles or badges composited in the bottom-right corner of preview exports.",
        "**Imperceptible pixel watermarks (SynthID-class):** Statistical perturbations spread across frequency bands of the image pixels themselves. They survive cropping, JPEG re-compression, and EXIF stripping.",
      ],
    },
    { type: "h2", text: "2. Why strict C2PA & XMP detection matters" },
    {
      type: "p",
      text: 'Naive web scanners search a raw file buffer for the ASCII string "c2pa" or "xmp", which triggers false positives on normal PNG `tEXt` comments or unrelated binary bytes. BeverlyFlow parses actual PNG chunk headers (`caBX`, `jumb`, and `iTXt XML:com.adobe.xmp`) and JPEG APP segments locally in your browser before anything is uploaded.',
    },
    { type: "h2", text: "3. Honest limits of pixel-level watermark disruption" },
    {
      type: "p",
      text: "Re-encoding an image onto an HTML5 canvas cleanly removes container headers (C2PA, XMP, EXIF) with zero server round-trips. Disrupting pixel-level statistical watermarks requires re-synthesizing micro-textures via a low-strength diffusion pass.",
    },
    {
      type: "p",
      text: `We are transparent about what that means in practice: ${BRAND.honestDisclaimer} Because detector models evolve independently, no tool can honestly promise "100% undetected" or "pixel-for-pixel identical" results after a diffusion pass.`,
    },
    { type: "h2", text: "4. Choosing the right pass for your workflow" },
    {
      type: "p",
      text: "If you only need to strip provenance headers from an edited asset you own, use BeverlyFlow's free [Metadata & C2PA Remover](/tools/metadata-remover)—it preserves PNG losslessly and never uploads your file. For visible corner sparkles, use our [Gemini Corner Logo Remover](/tools/gemini-logo-remover) or our [SynthID Disruption tool](/tools/synthid-remover) and [20-image Batch Cleaner](/tools/batch). Developers can automate via [REST API (/api/v1)](/developers) or our [MCP Server](/mcp).",
    },
  ],
  faqs: [
    {
      question: "What is the difference between C2PA metadata and SynthID?",
      answer:
        "C2PA is a signed metadata manifest stored in file headers (like PNG `caBX` or JPEG `APP11`). SynthID embeds imperceptible statistical patterns directly in image pixels. Stripping metadata removes C2PA; disrupting SynthID requires pixel regeneration.",
    },
    {
      question: "Does taking a screenshot remove AI Info labels?",
      answer:
        "A screenshot drops container metadata like C2PA and EXIF, but it degrades resolution, breaks PNG transparency, and does not reliably remove pixel-level watermarks like SynthID.",
    },
    {
      question: "Does BeverlyFlow upload my image during metadata inspection?",
      answer:
        "No. Both [Metadata Inspector](/tools/metadata-inspector) and [Metadata Remover](/tools/metadata-remover) run 100% locally in your browser.",
    },
    {
      question: "Can I clean multiple AI images at once?",
      answer:
        "Yes. Use the [Batch Cleaner](/tools/batch) to process up to 20 PNG, JPG, or WebP images and export them as a single ZIP archive.",
    },
  ],
};

export const BLOG_POSTS: BlogPostV2[] = [...BLOG_POSTS_V2, LEGACY_POST].sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt)
);

export function getBlogPostBySlug(slug: string): BlogPostV2 | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getBlogPostByPath(path: string): BlogPostV2 | undefined {
  return BLOG_POSTS.find((p) => p.path === path);
}

export function getBlogOgImage(post: BlogPostV2): string {
  if (post.ogImage) return post.ogImage;
  if (post.heroImage?.src.endsWith("-hero.webp")) {
    return post.heroImage.src.replace(/-hero\.webp$/, "-og.webp");
  }
  return "/og-image.png";
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function stripInlineMarkdown(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Safe inline-markdown renderer supporting only:
 * - [label](/path) or [label](https://...)
 * - **bold**
 * - `code`
 */
export function renderInlineMarkdownHtml(input: string): string {
  const escaped = escapeHtml(input);
  return escaped
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      (_m, label: string, rawHref: string) => {
        const href = rawHref.trim();
        const isSafe =
          href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
        if (!isSafe) return label;
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        const rel = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${href}"${rel} class="text-[#c4b5fd] underline hover:text-white">${label}</a>`;
      }
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded bg-[#6c47ff]/25 px-1.5 py-0.5 text-[0.9em] text-[#e9d5ff]">$1</code>'
    );
}

export function getBlogWordCount(post: BlogPostV2): number {
  const chunks: string[] = [post.h1, post.description];
  if (post.tldr) chunks.push(stripInlineMarkdown(post.tldr));
  for (const b of post.blocks) {
    if (b.type === "h2" || b.type === "h3" || b.type === "p" || b.type === "cta") {
      chunks.push(stripInlineMarkdown(b.text));
    } else if (b.type === "ul" || b.type === "ol") {
      for (const it of b.items) chunks.push(stripInlineMarkdown(it));
    } else if (b.type === "table") {
      chunks.push(...b.header.map(stripInlineMarkdown));
      for (const row of b.rows) chunks.push(...row.map(stripInlineMarkdown));
    } else if (b.type === "image" && b.caption) {
      chunks.push(stripInlineMarkdown(b.caption));
    }
  }
  for (const faq of post.faqs) {
    chunks.push(stripInlineMarkdown(faq.question), stripInlineMarkdown(faq.answer));
  }
  return chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
}
