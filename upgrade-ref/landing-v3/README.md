# Landing v3 pack (clone-ref reference only)

Copy production files into the app; do not ship this folder as a public route.

## art/

Optimized stills at 2560 / 1600 / 960 widths, AVIF + WebP. Copy into `public/landing/` (or similar). Use `<picture>` with AVIF first, then WebP, `srcset` + `sizes`, and `width`/`height` to avoid CLS.

| Stem | Use | Notes |
| --- | --- | --- |
| `hero-bg-*` | Full-bleed hero | Blue dither emperor, back view, hand raised; army on the **right**; empty sky on the **left** for the headline. Preload 1600w (prefer AVIF, ~289KB). 1600 WebP is 341KB (budget ≤350KB). Lazy-load nothing in the hero. |
| `statues-clouds-*` | Mid-page split / tab section | Marble statues in clouds with a torn-paper eye peek. Lazy-load. |
| `torn-moon-*` | Final CTA band | Day sky left, torn-paper rip to a night starfield and moon on the right. Lazy-load. |
| `card-dither-*` | Feature / bento card backgrounds | Dark navy dither Colosseum texture. Can be a CSS `background-image`. Lazy-load. |

Masters were 1280×720 (hero, torn-moon) and 1152×864 (statues, card). 2560/1600 are upscales; 2× uses nearest-neighbor to keep the dither sharp.

## refs/

Design screenshots to **study only** (`orbit.webp`, `nelson.webp`, `blog-list-ref.png`, `blog-post-ref.png`). Do not copy them into `public/` or deploy them.

## Footer

- `ridgeline-dither-footer.tsx` — copy **verbatim** to `components/ui/ridgeline-dither-footer.tsx`.
- `ridgeline-demo.tsx` — usage reference only (Northwall / glacier demo). Do not ship demo names, fake socials, or the Basecamp Studio credit.

For production: `name="BeverlyFlow"`, brand-v2 logo `img` as `logo`, real tagline and hrefs, `credit={null}`, `copyright={`© ${year} BeverlyFlow`}`, only real socials (or `socials={[]}`), palette matching the logo blues (or `preset="glacier"` plus overrides).

Logo assets live in `upgrade-ref/brand-v2/`.
