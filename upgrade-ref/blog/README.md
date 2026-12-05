# BeverlyFlow blog content package (Dec 2026)

12 long-form, sourced articles plus covers for https://beverlyflow.xyz/blog. Built for Google and for answer engines (ChatGPT, Perplexity, Gemini, AI Overviews): answer-first intros, question H2s, definitions, tables, a sourced stats card, FAQ (FAQPage schema) and a Sources list in every post. All external URLs were checked with curl on 2026-12-05.

## Posts

| Date | Slug | Title | Category | Words* | Read |
|---|---|---|---|---|---|
| 2026-11-03 | `what-is-synthid` | What Is SynthID? How Google's Invisible AI Watermark Works (2026 Guide) | Watermarks | 2214 | 10 min |
| 2026-11-06 | `gemini-sparkle-watermark-explained` | The Gemini Sparkle Watermark Explained: What It Is, When It Appears, and How to Turn It Off | Watermarks | 1860 | 9 min |
| 2026-11-10 | `c2pa-content-credentials-explained` | C2PA and Content Credentials Explained: How Signed Image Provenance Works | Provenance | 1803 | 8 min |
| 2026-11-13 | `how-to-check-if-an-image-is-ai-generated` | How to Check If an Image Is AI-Generated: A 7-Step Method That Actually Works (2026) | Detection | 1833 | 9 min |
| 2026-11-17 | `remove-ai-image-metadata-exif-xmp-c2pa` | How to Remove AI Image Metadata (EXIF, IPTC, XMP and C2PA): A Complete Guide | Guides | 1816 | 9 min |
| 2026-11-20 | `ai-image-detectors-compared` | AI Image Detectors Compared: Why They Disagree and When to Trust Them | Detection | 1815 | 8 min |
| 2026-11-24 | `invisible-vs-visible-watermarks` | Invisible vs Visible Watermarks: How AI Images Are Marked in 2026 | Watermarks | 1802 | 9 min |
| 2026-11-27 | `eu-ai-act-ai-content-labeling` | The EU AI Act and AI Image Labeling: What Article 50 Requires (Plain-English Guide) | Policy | 1904 | 9 min |
| 2026-11-30 | `image-quality-psnr-ssim-guide` | PSNR and SSIM Explained: How to Measure Image Quality After Editing or Cleaning | Guides | 1823 | 9 min |
| 2026-12-01 | `beverlyflow-api-developer-guide` | BeverlyFlow API Developer Guide: Clean AI Image Watermarks and Metadata from Your Code | Developers | 1828 | 10 min |
| 2026-12-03 | `beverlyflow-mcp-claude-cursor` | Use BeverlyFlow Inside Claude Code, Cursor, Codex and VS Code with MCP | Developers | 1814 | 9 min |
| 2026-12-05 | `batch-image-processing-for-agencies` | Batch Image Processing for Agencies: A Repeatable Workflow for Cleaning, Checking and Delivering AI Assets | Workflows | 1819 | 9 min |

*Prose words: body + TL;DR + FAQ, excluding code blocks and URLs.

## Files

- `posts/<slug>.mdx`: MDX with YAML frontmatter.
- `covers/<slug>-1600.webp` (1600x900), `covers/<slug>-800.webp` (800x450), `covers/<slug>-og.jpg` (1200x630). Copy to `public/blog/covers/` (frontmatter paths assume `/blog/covers/...`).
- `covers/og-default-*.{webp,jpg}`: default OG image for /blog, category pages and any page without its own image.
- Covers contain no text; titles are rendered in HTML. Generated at 1280x720 and resized (1600w is a light Lanczos upscale).

## Frontmatter

`title, seoTitle (<=60 chars, use for <title> with " | BeverlyFlow" suffix when it fits), slug, description (<=155 chars), category, tags[], author, date, updated, readTime, cover, coverSmall, coverAlt, ogImage, tldr, relatedTools[] (tool slugs under /tools/), faq[] ({q, a})`

Categories: Watermarks, Provenance, Detection, Guides, Policy, Developers, Workflows.
Author: "BeverlyFlow Team" (organization author, no fake bios).

## MDX components the renderer must provide

| Component | Props | Render |
|---|---|---|
| `<StatGrid>` + `<Stat>` | `value, label, source, href` | Dark navy rounded card, 3x2 grid of stat tiles; each tile shows value (big), label, and a small linked source |
| `<Definition term>` | children | Light lavender card: bold term + definition (use `<dfn>`) |
| `<Callout type title>` | `type`: note, tip, warning | Light rounded box with icon and color per type |
| `<InlineCTA title body href button>` | | Full-width navy/blue gradient band with a button to the tool |
| `<ResponsibleUse />` | none | Fixed note (text below) |
| `<FAQ />` | none | H2 "Frequently asked questions" + accordion from frontmatter `faq`; same data feeds FAQPage JSON-LD |
| GFM tables | | Light rounded cards, horizontal scroll on mobile |
| Ordered lists | | Numbered step badges |

`<ResponsibleUse />` text: "**Responsible use.** Use BeverlyFlow only on images you own or have the rights to modify. Follow the rules of the platforms where you publish and any laws that apply to you, including AI disclosure and labeling requirements. Removing a watermark or metadata does not change how an image was made: don't use cleaned images to deceive people, impersonate anyone, or pass AI content off as real photography. BeverlyFlow does not guarantee any detector or platform outcome."

## Accuracy notes for the build

- Product facts (bf_ keys, /api/v1 endpoints, 15-minute upload slots, 60 uploads per 10 min, 7-day results, auto-refunds, MCP at /api/mcp with 5 tools) match `main` as of 2026-12-05. Re-check against `src/shared/config.ts`, `src/worker/routes/v1.ts` and `mcp.ts` before publishing and edit the copy if anything changed.
- Posts mention tool pages from the upgrade (`/tools/metadata-remover`, `metadata-inspector`, `gemini-logo-remover`, `synthid-remover`, `ai-detection-cleaner`, `ai-image-scan`, `image-resizer-converter`, `quality-report`, `batch`). If a tool is not live, keep the link only if its page exists ("coming soon" is fine) and soften any sentence that describes behaviour the tool does not have.
- No testimonials, ratings, traffic numbers or undetectability claims. Keep it that way.
