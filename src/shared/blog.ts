import { BRAND } from "./config";

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: { lead: string; text: string }[];
}

export interface BlogPost {
  slug: string;
  path: string;
  title: string;
  h1: string;
  description: string;
  category: string;
  publishedAt: string;
  publishedLabel: string;
  readTime: string;
  sections: BlogSection[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "ai-info-labels-and-synthid-guide",
    path: "/blog/ai-info-labels-and-synthid-guide",
    title: "How AI Info Labels, C2PA & SynthID Work | BeverlyFlow Blog",
    h1: "How Social Platforms Detect AI Images: C2PA, XMP & SynthID Explained",
    description:
      "A technical breakdown of how Instagram, TikTok, and Google detect AI images using C2PA manifests, XMP headers, and SynthID pixel patterns—and how cleaning works.",
    category: "Technical Guide",
    publishedAt: "2026-12-05",
    publishedLabel: "December 5, 2026",
    readTime: "5 min read",
    sections: [
      {
        heading: "1. Three distinct layers of AI provenance",
        paragraphs: [
          "When an image leaves a modern generator such as Gemini, Imagen, or GPT Image, it can carry up to three independent markers. Treating them as a single problem is why simple screenshot tricks or EXIF strippers often behave inconsistently:",
        ],
        bullets: [
          {
            lead: "Container metadata (C2PA, XMP, EXIF):",
            text: 'Structured headers embedded alongside pixel data—such as PNG caBX / JUMBF boxes, JPEG APP11 manifests, and iTXt XML:com.adobe.xmp packets. Social platforms inspect these headers directly when deciding whether to attach an "AI Info" badge.',
          },
          {
            lead: "Visible corner marks:",
            text: "Semi-transparent sparkles or badges composited in the bottom-right corner of preview exports.",
          },
          {
            lead: "Imperceptible pixel watermarks (SynthID-class):",
            text: "Statistical perturbations spread across frequency bands of the image pixels themselves. They survive cropping, JPEG re-compression, and EXIF stripping.",
          },
        ],
      },
      {
        heading: "2. Why strict C2PA & XMP detection matters",
        paragraphs: [
          'Naive web scanners search a raw file buffer for the ASCII string "c2pa" or "xmp", which triggers false positives on normal PNG tEXt comments or unrelated binary bytes. BeverlyFlow parses actual PNG chunk headers (caBX, jumb, and iTXt XML:com.adobe.xmp) and JPEG APP segments locally in your browser before anything is uploaded.',
        ],
      },
      {
        heading: "3. Honest limits of pixel-level watermark disruption",
        paragraphs: [
          "Re-encoding an image onto an HTML5 canvas cleanly removes container headers (C2PA, XMP, EXIF) with zero server round-trips. Disrupting pixel-level statistical watermarks requires re-synthesizing micro-textures via a low-strength diffusion pass.",
          `We are transparent about what that means in practice: ${BRAND.honestDisclaimer} Because detector models evolve independently, no tool can honestly promise "100% undetected" or "pixel-for-pixel identical" results after a diffusion pass.`,
        ],
      },
      {
        heading: "4. Choosing the right pass for your workflow",
        paragraphs: [
          "If you only need to strip provenance headers from an edited asset you own, use BeverlyFlow's free Metadata & C2PA Remover (/tools/metadata-remover)—it preserves PNG losslessly and never uploads your file. For visible corner sparkles, use our Gemini Corner Logo Remover (/tools/gemini-logo-remover) or our SynthID Disruption tool (/tools/synthid-remover) and 20-image Batch Cleaner (/tools/batch). Developers can automate via REST API (/developers) or our MCP Server (/mcp).",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getBlogPostByPath(path: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.path === path);
}
