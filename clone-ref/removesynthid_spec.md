# RemoveSynthID.io — Clone Spec for BeverlyFlow (beverlyflow.xyz)

Prepared 2026-12-05 (Asia/Dhaka). Source: public pages only (no sign-up, no logged-in areas). Everything below was fetched live from https://removesynthid.io.
Raw material: `/workspace/beverlyflow/clone/raw/` (HTML, CSS, JS chunks, OpenAPI JSON, text dumps, brand assets). Screenshots: `/workspace/beverlyflow/clone/shots/`.

> **Rules for the coding agent**
> 1. Rebuild the *UX, layout, feature set and design system*. **Paraphrase all copy** (the copy below is for understanding structure; rewrite in BeverlyFlow voice). Do not hotlink or copy their images/logos; use BeverlyFlow logo + favicon everywhere (`logo` in header, `mark` in footer, favicon.ico 16/32 + icon.png 512).
> 2. Do **not** invent social-proof numbers (their "40,000+ creators", "1.8M+ images", "9/10 slip past checks", fake avatars from Unsplash). Use honest placeholders or remove the sections.
> 3. Keep BeverlyFlow's own product truth: our SynthID removal is diffusion-regeneration (Workers AI) + metadata/C2PA stripping. Don't claim "pixel-for-pixel identical" or "100% cleared" if it isn't true; keep claims accurate.

---

## 0. TL;DR — how the original is built

| Item | Finding |
|---|---|
| Framework | **Next.js App Router** (React 19-era chunks), `_next/static`, `_next/image` |
| CSS | **Tailwind CSS v4.3.3** (CSS-first `@theme`), tiny custom utility layer; `tailwindcss-animate`-style `enter/exit` keyframes (Radix/shadcn) |
| UI primitives | Radix UI (Accordion, Tabs, Dialog) + shadcn-style components, lucide icons |
| Font | **Inter** (variable 100–900, Google/next-font), mono = `ui-monospace, SFMono-Regular, Menlo` |
| Auth | **Clerk** (custom-styled `/login`, Google + email), `/sso-callback` route |
| Payments | **Stripe** (subscriptions, $1 1-day trial, billing portal, pause/resume/cancel, retention offer) |
| Storage | Presigned PUT to **Cloudflare R2** (S3-style `r2.cloudflarestorage.com` URL), hosted behind Cloudflare |
| Analytics / ops | PostHog (proxied at `/ingest`), Sentry, GA + Mixpanel (per Terms), **Crisp** live-chat bubble (blue, bottom-right) |
| Docs | `/docs` = **Scalar API Reference** (v1.77) loading `/api/v1/openapi.json`, accent `#6c47ff` |
| MCP | Remote Streamable-HTTP MCP at `/api/mcp`, OAuth (via Clerk) or Bearer API key |
| Theme | **Light only** (`color-scheme: light`). White + very pale lavender sections, purple brand `#6c47ff` |

### Full route table (from their Next build manifest, `main-app` chunk)
`/`, `/pricing`, `/login`, `/dashboard`, `/sso-callback`, `/auth/preview`, `/blog`, `/blog/[slug]`, `/mcp`, `/docs`, `/humanize-ai-image`, `/remove-ai-info-from-instagram-post|story|reels`, `/remove-ai-generated-content-from-tiktok`, `/terms`, `/privacy-policy`, `/refund-policy`, `/cancellation-policy`, `/fulfillment-policy`, `/healthcheck`, `/ingest/[...path]` (PostHog proxy), `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource/api/mcp`.

Internal (site) API routes: `/api/users/me`, `/api/synthid-remover/{uploads,operations,operations/[id],operations/[id]/result,premium,results/[sha256],feedback}`, `/api/feedback/image`, `/api/surveys/*` (PostHog), `/api/subscription-details`, `/api/billing-portal`, `/api/billing-history`, `/api/checkout-confirm`, `/api/pause-subscription`, `/api/resume-subscription`, `/api/cancel-subscription`, `/api/retention-offer`, `/api/stripe/webhook`, `/api/preview-login`, `/api/internal/jobs/[job]`, `/api/mcp`, and public `/api/v1/*`.

---

## 1. URL inventory (title / H1 / purpose)

Fetched with HTTP 200 unless noted. robots.txt: `User-agent: * / Allow: /` + sitemap link. sitemap.xml lists 16 URLs.

| URL | `<title>` | H1 | Purpose |
|---|---|---|---|
| `/` | Remove SynthID: Delete AI Watermarks Without Quality Loss | Stop Platforms [YT·FB·TikTok·IG icons] Flagging Your AI Images & Videos | Main tool (Image/Video/Audio tabs) + long marketing + SEO article + 19-item FAQ |
| `/pricing` | Plans & Pricing \| Remove SynthID | Stop getting flagged as **AI content.** | 2 plans, monthly/yearly toggle, credits explainer, comparison table, who-uses, CTA, FAQ |
| `/login` | Login \| RemoveSynthID | Remove SynthID watermarks | Custom 2-col sign-in/sign-up (email + Google). `/signin /sign-in /signup /sign-up /register` → **404**; `/dashboard` → redirects to `/login?redirect_uri=dashboard` |
| `/dashboard` | (auth-gated) | — | Account: recent removals, credits, subscription (`#subscription`), API keys (`#api-keys`) |
| `/mcp` | MCP server and API \| RemoveSynthID | Remove SynthID from inside [Claude Code]. | MCP + REST API landing with tabs: Claude Code / Codex / Cursor / REST API |
| `/docs` | API docs \| RemoveSynthID | (Scalar UI) | Interactive OpenAPI reference |
| `/humanize-ai-image` | AI Image Humanizer: Make AI Images Look Like Real Photos | Clear the **AI image watermark** (squiggle underline) | SEO landing + dropzone (image only, 50 MB) |
| `/remove-ai-info-from-instagram-post` | How to Remove AI Info From an Instagram Post (2026) | How to remove **AI Info** from an Instagram post | SEO landing + tool (Image/Video tabs, C2PA-first flow) |
| `/remove-ai-info-from-instagram-story` | How to Remove AI Info From an Instagram Story (2026) | Remove AI Info from an Instagram Story before sharing | same pattern |
| `/remove-ai-info-from-instagram-reels` | Remove AI Info from Instagram Reels Before Uploading | Remove AI Info from Instagram Reels before posting | same pattern (Image/Video/Audio tabs) |
| `/remove-ai-generated-content-from-tiktok` | Remove AI Generated Content from TikTok Before Posting | Remove AI generated content signals from TikTok uploads | same pattern |
| `/blog` | RemoveSynthID Blog: AI Info and Watermark Guides | Guides for AI Info labels and hidden AI signals | Blog index (1 post) |
| `/blog/what-does-ai-info-mean-on-instagram` | What Does AI Info Mean on Instagram? AI Label Guide | What Does AI Info Mean on Instagram? Why It Appears and How to Fix It | 13-min article, BlogPosting JSON-LD |
| `/terms` | Terms & Conditions | Terms & Conditions | Legal |
| `/privacy-policy` | Privacy Policy | Privacy Policy | Legal (checkbox-icon bullet lists) |
| `/refund-policy` | Refund Policy | Refund Policy | 3-day money-back, $1 trial, free credits |
| `/cancellation-policy` | Cancel Your RemoveSynthID Subscription \| Cancellation Policy | RemoveSynthID Cancellation Policy | How to cancel from `/dashboard#subscription` (Cancel trial/subscription, optional reason, "No thanks, continue canceling", "Ends <date>") |
| `/fulfillment-policy` | Fulfillment Policy | Fulfillment Policy | Instant access, confirmation email, dashboard mgmt |
| `/404` | Not found page (custom `not-found`) | — | see `shots/notfound_*` |
| `/api`, `/app`, `/developers`, `/api-docs`, `/humanizer`, `/account`, `/auth/*` | 404 | — | not present |
| `/api/mcp` | JSON-RPC 401 w/ `WWW-Authenticate: Bearer resource_metadata=…, scope="profile email"` | — | MCP endpoint |

**Header nav (all pages):** logo (left) · `Blog` · `Pricing` · pill button **`MCP & API`** (with 3 tiny icons: Claude, OpenAI/Codex, Cursor, purple-tinted pill) · `Sign up` (primary purple, small). Signed-in: avatar menu (Subscription, etc.).

**Footer (all pages), 4 link columns + brand block:**
- Brand: `mark` image + wordmark "removesynthid .io" + one-line tagline.
- **Tools:** SynthID remover (`/#tool`), AI Image Humanizer, IG Post, IG Story, IG Reels, TikTok.
- **Learn:** Blog, What is SynthID (`/#what`), How it works (`/#how`), Pricing, FAQ (`/#faq`).
- **Developers:** MCP server (`/mcp`), REST API (`/mcp#rest-api`), API docs (`/docs`), API keys (`/dashboard#api-keys`).
- **Company:** Privacy Policy, Terms & Conditions, Cancellation Policy, Contact (mailto, Cloudflare-obfuscated).
- Bottom line: `© 2026 removesynthid.io · Not affiliated with Google. Use on content you own or have the rights to.`
- Column headings: 12px, bold, uppercase, `#8a8a93`.

---

## 2. Design tokens

### 2.1 Colors (Tailwind v4 `@theme` variables, literal)
```css
:root{
  --color-brand:       #6c47ff;  /* primary buttons, links, icons, focus accents */
  --color-brand-light: #9e7aff;  /* gradient mid-stop, dark-mode accent, chart line 2 */
  --color-brand-pale:  #b794ff;
  --color-brand-hover: #5a36e6;  /* button hover */
  --color-brand-soft:  #f2efff;  /* icon-tile bg, active tab bg, soft hover */
  --color-brand-line:  #e7e1ff;  /* soft borders */
  --color-brand-tint:  #faf9ff;  /* page-section tint, dropzone gradient top, card header tint */
  --color-ink:         #0d0d0d;  /* body text / headings */
  --color-ink-muted:   #6b6b73;  /* paragraphs, subheads */
  --color-ink-faint:   #8a8a93;  /* captions, footer headings, table headers */
  --color-line:        #ebebeb;  /* default borders (cards, header bottom, tabs) */
  --color-dropzone-line:#d9d4ee; /* dashed dropzone border */
  --color-auth-ink:    #0f0a2e;  /* auth pages dark text */
  --color-checker:     #f3f1f9;  /* transparency checkerboard (image preview bg) */
  --color-checker-alt: #eae7f4;
  --background:#fff; --foreground:#0d0d0d; --border:#ebebeb; --destructive:#dc2626; --radius:.5rem;
}
```
Semantic extras seen in markup: success green chips (`bg ~#ecfdf3`, text `#15803d / #16a34a`, border green-200), danger red chips (`bg ~#fef2f2`, text `#b91c1c`, border red-200), star orange `#f59e0b/#fa7e1e`, check-circle blue `#2563eb`-ish on the dark comparison table, dark panel `#0a0b0d`–`#0d0d0d`. Platform brand colours: YouTube `#FF0000`, Facebook `#1877F2`, TikTok `#010101`, Instagram gradient `linear-gradient(45deg,#feda75,#fa7e1e 30%,#d62976 60%,#962fbf 80%,#4f5bd5)`, Google blue `#4285f4`, chat-bubble blue ≈ `#1972f5` (Crisp).

**Where used**
- Page bg: `#fff`; alternate sections: `#faf9ff` (brand-tint) with 1px `#ebebeb` top/bottom borders.
- Cards: white, 1px `#ebebeb`, radius 16px, soft shadow.
- Eyebrow labels: `#6c47ff`, 11–12px, uppercase, letter-spacing ~.08em, semibold.
- Primary button: bg `#6c47ff`, text white; hover `#5a36e6`.
- Secondary/outline button: white bg, 1px `#ebebeb`, ink text.
- Gradients: text-gradient `linear-gradient(92deg,#6c47ff,#9e7aff 60%,#5a36e6)` (used on "AI content." in pricing H1 and "AI Info" in IG H1); hero grid `linear-gradient(#6c47ff0d 1px,transparent 0),linear-gradient(90deg,#6c47ff0d 1px,transparent 0)` masked with `radial-gradient(70% 60% at 50% 0,#000,transparent 75%)` (faint lavender graph-paper behind hero, ~48px cells); pricing hero has a soft lavender radial glow behind the badge; final pricing CTA = deep blue→black noisy gradient image (`cta-bg.png`) with white H2 and a white pill button with purple text.

### 2.2 Typography (custom utilities, exact)
```css
.text-display { font-size:clamp(34px,4.6vw,56px); line-height:1.08; letter-spacing:-1.6px; font-weight:700 } /* H1 */
.text-title   { font-size:clamp(28px,4vw,46px);   line-height:1.06; letter-spacing:-.5px;  font-weight:700 } /* H2 */
.text-heading { font-size:clamp(18px,2.2vw,22px); line-height:1.2;  letter-spacing:-.3px;  font-weight:700 } /* H3 */
.text-lead    { font-size:clamp(17px,1.6vw,20px); line-height:1.6 }   /* hero/subhead, color ink-muted, text-balance, max-w ~820px */
.text-body    { font-size:15px; line-height:1.7 }
.text-small   { font-size:14px; line-height:1.6 }
.text-caption { font-size:12px; line-height:1.5 }
```
H1/H2 are `text-wrap:balance`, centered. Eyebrow: 11px/12px uppercase tracking-wide brand colour. Mono bits (detector-report tab label, chart axis labels, step numbers `01..04`, "frame 1-240", tool names in MCP table): `ui-monospace` 11–12px.

### 2.3 Radii / shadows / spacing
- `rounded-control` **10px** (buttons, inputs, MCP pill) · `rounded-panel` **14px** (tab bar) · `rounded-2xl` **16px** (cards, dropzone, hero card) · `rounded-3xl` 24px (big panels, dark table) · pills `rounded-full` (badges, chips, avatars).
- `shadow-hairline`: `0 1px 2px #0d0d0d0a` · `shadow-card-raised`: `0 24px 60px -38px #0d0d0d4d` (hero tool card has this big soft drop) · `shadow-outline-white`: `0 0 0 .09em #fff` (white ring around overlapping platform icons in H1).
- Focus: `.ui-focus:focus-visible{outline:2px solid #0d0d0d;outline-offset:2px}`.
- Spacing base `0.25rem`; containers: content max-w ~**1152px** (`max-w-6xl`) for card grids, ~**760px** for hero tool card (`max-w-190`), ~**720px** for H2/lead blocks, blog/long text ~**640–700px**. Section vertical padding ≈ 96–112px desktop, 64px mobile.
- Header: height 56px mobile / 64px desktop (`h-14 sm:h-16`), white, bottom border `#ebebeb`, not sticky-blurred (plain). Logo height ≈ 28–32px.
- Breakpoints = Tailwind defaults (`sm 640 / md 768 / lg 1024`); there is also a `max-[640px]` and `max-[400px]` tweak.

### 2.4 Buttons
| Variant | Spec |
|---|---|
| **Primary (header)** | 36px high, padding 0 14px, 13px/600, white on `#6c47ff`, radius 10px |
| **Primary (CTA)** | 48px high, padding 0 20px, 15px/600, optional trailing arrow icon (lucide `arrow-right` 16px), gap 8px |
| **Secondary** | same sizes, white bg, `1px #ebebeb`, ink text, hover bg `#f4f4f6` |
| **MCP pill** | 36px, `inline-flex gap-2`, bg `#faf9ff`, border `#ebebeb`, radius 10px, text `#6c47ff` 14/600, left padding 6px with 3 tiny circular icons; hover: border `#e7e1ff`, bg `#f2efff` |
| Disabled | `opacity-50`, `pointer-events-none` |
| Transition | 150ms on background/border/color |

### 2.5 Animations (from CSS)
- `synScan` — vertical scan line sweeping `translateY(-100%)→100%` (used over the image preview while "scanning/removing").
- `stepSweep` — a highlight bar sweeping `translateX(-100%)→290%` (progress shimmer on steps).
- `cxl-pop` — pop-in `opacity 0, translateY(6px) scale(.985)` → normal (cancel/survey modal & toasts).
- `spin` (loaders), `pulse` (skeleton/"Loading your files").
- Radix `enter/exit` keyframes (fade/zoom/slide) for dialogs, accordions (FAQ chevron rotates), tooltips.
- Landing demos are CSS/SVG-driven (dots grid, falling-confidence line chart, chat bubble typing), see §3.

---

## 3. Landing page `/` — section by section (desktop 1440; screenshots `shots/home_desktop1440.png`, `home_mobile390.png`)

Sections alternate white / `#faf9ff` backgrounds. All section headers are centered: eyebrow → H2 (balanced, 2 lines) → lead paragraph (muted, max-w ~620px).

1. **Header** (see §1).
2. **Hero** (white, faint lavender grid bg, ~48px cells fading out at the edges).
   - Eyebrow text: "SynthID Remover" (small, ink, medium weight, no uppercase).
   - **H1**: "Stop Platforms [overlapping circular icons: YouTube red, Facebook blue, TikTok black, Instagram gradient — each `0.92em` circle, `-0.24em` overlap, white 5px ring (`shadow-outline-white`)] Flagging Your AI Images & Videos" — 2 lines centered.
   - Lead: "Strip invisible AI watermarks like **SynthID** from any AI-generated image or video, so social platforms like Instagram and TikTok won't flag your content as AI." (SynthID bold/ink).
   - **Tool card** (max-w 760px, white, 1px border, radius 16, `shadow-card-raised`, padding 18px, `mt-10`):
     - **Media tabs** centered: segmented control `Image | Video | Audio` (lucide `image`, `video`, `music` icons; container radius 14, padding 5px, border; active = `#f2efff` bg + `#6c47ff` text/icon). Tab changes dropzone copy: Image "Drop images — We remove the invisible SynthID watermark, pixel for pixel. click to choose up to 10 or paste one · PNG · JPG · WebP"; Video/Audio analog (MP4/MOV; MP3/WAV/M4A).
     - **Dropzone** = single `<button>`: `min-h-72.5` (290px), `border-2 border-dashed #d9d4ee`, radius 16, bg vertical gradient `#faf9ff → #fff`, padding 48/24. Content centered: 38px **purple rounded-square icon tile** (`#6c47ff`, white lucide `upload` icon, radius ~10, subtle shadow) → title "Drop images" (18px/600) → description (13px muted) → hint line (12px faint). Hover/drag-over: border becomes brand, bg tint deepens. Also accepts **paste** (Ctrl+V) and drag/drop; input `multiple` (up to **10** images, **200 MB** batch cap).
     - Below dropzone: lock icon + "Previews stay in your browser · image & video · original quality" (12px faint, centered).
   - **"Clears the hidden watermark from"** (tiny uppercase caption) then a row of 7 rounded-full **chips** (white/`#f4f4f6` bg, small purple vendor icon + label): ChatGPT, GPT Image 2, Gemini, Nano Banana 2, Nano Banana Pro, Gemini Omni, Seedance 2.5 (icons: openai/gemini/google/bytedance in purple SVGs; some chips bold). Wraps to 2–3 rows on mobile.
   - Floating **Crisp** chat bubble (blue circle, bottom-right).
3. **"What's hidden inside"** (tint bg). Eyebrow; H2 "The watermark that survives the eraser."; lead. Two equal cards (2-col grid, gap 16, `max-w-6xl`): each has a small mono eyebrow ("GOOGLE · SYNTHID" / "C2PA · CONTENT CREDENTIALS"), 32px icon tile (lucide `eye` / `shield`), H3 ("An invisible signal baked into the pixels." / "A provenance tag that follows the file."), 14px body. Below, a full-width **callout bar** (white, border, radius 16): purple check tile + bold "We remove both, on images and video." + text.
4. **"Before & after"** (white). H2 "What everyone else reads in your file." Then the **detector-report window** (max-w ~1000, rounded-2xl, border, shadow): title bar with macOS traffic-light dots (red/amber/green) + mono label `detector-report · your_file`; table with sticky-looking header row (bg `#faf9ff`, 11px uppercase faint): `DETECTOR | HIDDEN SIGNAL | ORIGINAL FILE | AFTER REMOVESYNTHID`. 4 rows (name bold, signal muted, then pills):
   | Detector | Hidden signal | Original | After |
   |---|---|---|---|
   | Google SynthID checker | Pixel watermark | ✕ Detected (red pill) | ✓ Clean (green pill) |
   | C2PA verifier | Content Credentials | ✕ Present | ✓ Removed |
   | AI image detector | AI probability | ✕ 99% AI | ✓ Not flagged |
   | Platform upload scan | "Made with AI" | ✕ Labeled | ✓ No label |
   Footer row: left "Original = your unedited Gemini/Veo export · After = RemoveSynthID output", right "Both image & video" (11px faint).
   - (**BeverlyFlow: keep structure but make the "After" claims honest/measured.**)
5. **"You made it"** (tint). 2-col: left = card stack of 6 signal rows (icon tile + bold name + faint sub + green "✓ Removed" pill): SynthID pixel signal / Woven into every pixel; C2PA Content Credential / Signed "AI-made" record; Per-frame video tag / Embedded across all frames; Generator metadata block / Model provenance data; "Made with AI" flag / Platform-readable marker; EXIF AI marker / Hidden in the file header. Right = pill "You made it", H2 "You generated it. You should own it, visibly and invisibly." (left-aligned, 3 lines), paragraph, primary CTA "Clean my file →" (`#tool`).
6. **"The whole picture"** (white). H2 "Hidden everywhere. Removed completely." Then one large **bento card** (rounded-2xl, border, 2×2 grid with 1px dividers, bottom cell full-width):
   - Cell A "Read on every platform" (eye icon): bold heading "Detectors everywhere pull the hidden signal back out."; **dot-matrix** (~25×12 grid of small lavender dots, a few randomly larger/brand-purple dots pulsing) with a floating tooltip chip "Flagged on TikTok, IG & YouTube".
   - Cell B (tinted bg) "Both marks, gone" (shield icon): heading "Clean to every scanner that checks."; mini **chat UI**: small label "Upload scan"; white bubble "Checking this file for SynthID & Content Credentials…"; purple right-aligned bubble "Nothing found. SynthID and C2PA already removed. ✓" with "now" timestamp.
   - Cell C (full-width) "Detection score, live" (chart icon): heading "Watch the confidence fall to nothing." (+muted "From flagged to clean in one pass."); **area/line chart** (SVG): two curves (SynthID signal `#6c47ff` filled with gradient fade; C2PA credential `#9e7aff`) falling from top-left to ~0, x-axis mono labels `Original · Scan · Lift · Rewrite · Verify · Clean`, faint horizontal gridlines, final dot at right; green pill top-right "✓ 0% detected"; legend bottom-left with 2 dots.
7. **"How it works"** (`#how`, white). H2 "Three steps, both watermarks gone." (actually 4 cards); lead "No uploads to a server. Scan and remove for free, then create a free account to download." 4-col grid of small cards (border, radius 16, padding 20) each with mono number `01–04`, H3, 13px muted text: **Drop your file** / **We locate the signal** (frequency-domain pattern + C2PA tag) / **We rewrite it out** (reconstruct marked regions) / **Download clean**. Mobile: stacked.
8. **"Free and Premium"** (tint). H2 "Start free. Go Premium when it has to be perfect." Two cards side-by-side (max-w ~800): **Free** ($0 "no card needed"; bullets ✓ One free SynthID removal, ✓ Free C2PA metadata removal, ✓ Scan and preview every file, ✓ Image downloads, ✗(greyed) Video downloads, ✗ Credits for ongoing removals; outline button "Start free →"). **Premium** (brand-colored 1px border + purple glow shadow, floating pill "Pixel-perfect" on the top edge, eyebrow "Premium", "Credits *monthly or yearly*", bullets ✓ Credits for ongoing removals, ✓ Images and video, ✓ SynthID + C2PA removed, ✓ Every video frame cleaned, ✓ Pixel-for-pixel quality, ✓ Batch up to 10 images at once; primary button "See Premium plans →" → `/pricing`). Caption under: "Scanning and previews are always free, on both plans."
9. **"Under the hood"** (white→tint). H2 "Built for clean files, not guesswork." 3 cards (3-col) with icon tile, H3, text and a **mini visual** each: (a) *Every frame cleaned* — 5 gradient purple thumbnails with check badges + mono "frame 1-240" / green "all clean"; (b) *Nothing leaves your device* — centered lock tile with three grey pills "0 uploads · 0 stored · In-browser"; (c) *Pixel-for-pixel quality* — split image preview (Original | Cleaned labelled chips, purple gradient art, diagonal vertical divider) + mono "1080×1920 · 30fps" / green "identical".
10. **"Who it's for"** (white). H2 "For anyone who made it, and wants to own it." 3 cards (icon tile camera / trending-up / image): *You deliver client work*, *You publish for a living*, *You just want your files*.
11. **"Our community"** (white). Pill "Our community"; H2 with two inline circular **avatar photos** inside the heading: "Built for the [avatar] creators and the [avatar] teams who want their work back." Under it a rounded 4-segment **stat strip** (tint bg, dashed dividers, each = icon tile + label: Signal / Privacy / Marks / Coverage). **Hover reveals** value: "100% of SynthID cleared", "0 files stored", "2 SynthID + C2PA gone", "Every video frame cleaned". Hovering the avatars shows testimonial popovers: **Maya R. · UGC creator** — "The hidden tag was quietly throttling my Veo clips. Cleaned, they post fine. My reach came right back." / **Theo L. · studio lead** — "We run every client deliverable through it before handoff. No 'Made with AI' flags, no awkward questions." Caption "Hover a card to see what it means · hover an avatar to read their take".
12. **SEO article block** (`#what`, white, narrow ~700px, left-aligned, H2 28–32px, 15px paragraphs): "What Are SynthID & Nano Banana?", "Understanding How SynthID Is Detected", "SynthID vs Metadata-Based Watermarking Systems", "Best Practices for Using a SynthID Remover", "Limitations and Technical Considerations" (H3s: Watermark Robustness and Variability · Detection Systems May Evolve · Not All AI Detection Is Watermark-Based · File Size and Resolution Constraints · Browser and Device Limitations · Edited or Heavily Processed Media · No Visual Confirmation of Success · Responsible and Compliant Use). Full text in `raw/text_home.txt`. (Write our own version.)
13. **FAQ** (`#faq`) — Radix accordion, 19 items, each: bold question row + chevron, answer 14–15px muted. Questions: *Is this tool guaranteed to work? · Does Gemini use SynthID to watermark images? · How does the Gemini Image Watermark Remover work? · What image formats does the tool support? · Does this tool support video and audio SynthID removal? · How long does SynthID watermark removal take? · Is my data uploaded to any server? · How can I tell if the SynthID watermark was removed? · Will removing SynthID watermarks affect my image quality? · Can I process multiple Gemini images at once? · How effective is SynthID watermark removal? · What browsers are supported? · Can I use this tool offline? · What is the difference between SynthID and C2PA watermarks? · Are there file size limitations? · Is watermark removal legal? · Can I remove watermarks from edited Gemini images? · Can I undo the watermark removal? · Will cleaned images still be detectable as AI-generated?* (Heading oddly says "…About Alhumanize" — a copy leftover; don't replicate.) Answers are honest/hedged (results may vary, legal responsibility on user, keeps original).
14. **Final CTA band**: tiny label "REMOVE", H2 "Your content. No invisible tags." , one line "Drop an image or video, watch the SynthID signal lift off, and download a clean file. One free removal, no card needed.", button "Remove SynthID now" (`#tool`).
15. **Footer** (see §1).

**Mobile (390):** single column; header = logo + hamburger-less compact (logo, `Sign up`); nav links collapse; H1 34px; tool card full-width with tabs + shorter dropzone; chips wrap; all grids → 1 col; bento stacks; stat strip becomes 2×2/stack (`max-[640px]` removes dividers).

### 3.1 Tool state machine (extracted from client JS; replicate this UX)
States/strings (paraphrase): `Loading your files` → **Reading credentials** ("runs in your browser, file not uploaded") → **Scanning for SynthID watermarks** ("takes a few seconds") → result summary panel per file with rows:
- *C2PA / Content Credentials* — "Checking in your browser" → "No Content Credentials in this file" | "Signed by <issuer>" | "Removed by RemoveSynthID" | error "Could not read / remove the credentials".
- *SynthID (invisible watermark from Google AI)* — "Looking for the watermark" → verdict; **locked** rows: "Unlocks when you sign up", "Unlocks with the free trial or any plan".
- Video row notes: "About 5 to 15 minutes", "Output is up to 720p" (free version), "You can leave; it finishes under Recent removals."
- Verdict banners: ✓ "Your file is clean — C2PA and SynthID are removed." / "SynthID removed. Your file is ready to download." / ⚠ "SynthID may still be detectable. The premium version removes it." / "SynthID stays embedded — X, Instagram and TikTok can still flag it as AI-generated." / "You downloaded this file from us. Nothing is left to remove." / "Already processed by RemoveSynthID" (they fingerprint outputs: SHA-256 lookup at `/api/synthid-remover/results/<sha256>`).
- Gating: anonymous users can scan + remove C2PA fully in-browser (images: re-encode via canvas; video: strip ISO-BMFF `uuid`/C2PA boxes) and see preview, then CTA **"Sign up to download"** / **"Sign up to continue"** ("Create an account to process your images"). Logged-in without plan: "Choose a plan to process this image" / **"Unlock with free trial"** / **free version** (lower-quality, may leave SynthID, `quality:"free"`, video ≤720p). Premium: credits shown on the button ("5 credits").
- Premium pipeline: client → `POST /api/synthid-remover/uploads` (presigned PUT, XHR upload progress, "Uploading your file — Removal starts as soon as the upload finishes") → `POST /api/synthid-remover/operations` → poll `GET /api/synthid-remover/operations/[id]` → "Removing the watermark" → result via `/operations/[id]/result`. A result is held ≥ a minimum visible time so progress feels real.
- **Batch**: up to 10 images, "Processing your images… / Processing complete", per-image remove (X) and per-image download, **Download all N** (zip via JSZip), "1 was already processed by RemoveSynthID and is left out", note "Watermark presence has not been verified. Processing runs on the whole set." Pending selection persists across the signup redirect (IndexedDB, ≤1 h; "Your saved selection could not be restored. Please upload it again.").
- Validation messages: unsupported format (images JPEG/PNG/WebP; video MP4/MOV(/M4V); audio MP3/WAV/M4A), animated PNG/WebP rejected ("cleaning would remove their animation"), >50 MP or >40 MP resize hint, size limits **50 MB image / 30 MB audio / 100 MB video**, 200 MB batch.
- After result: **feedback widget** — "How was the output quality?" 👍/👎 with reasons chips (*Processing was slow · Result looks different · Watermark still visible*) + optional comment → `POST /api/synthid-remover/feedback`, `/api/feedback/image`; toast "Thanks for your feedback".
- Result preview: before/after slider with checkerboard bg (`#f3f1f9/#eae7f4`) for transparent PNGs; Web Share API "Share" on mobile.
- Account object (`/api/users/me`): email, workspace.credits, workspace.subscription {stripeId, status, trialEnd, price{amount,interval}, collectionPaused, retentionOffer, discounts}, premiumTrialOffered/Used, freeVersionOffered/freeVersionsLeft, trialTaken.

---

## 4. Pricing page `/pricing` (screenshot `shots/pricing_desktop1440.png`)

1. **Hero**: pill "Pricing"; H1 "Stop getting flagged as **AI content.**" (gradient on "AI content."); lead "Remove the hidden SynthID watermark and C2PA data from your images and videos."; row of 3 trust items with small coloured icons: 🎁 "First removal free" · 🛡 "Full refund within 3 days" · ↻ "Cancel anytime".
2. **Toggle**: pill segmented control `Monthly | Yearly` (**Yearly default**, active = `#f2efff`/purple text).
3. **Plan cards** (2 cards, Grow wider/taller with purple 1px border + glow and a floating "✦ Most popular" pill on the top border):
   | | Starter | Grow (most popular) |
   |---|---|---|
   | Trial | **$1** "1-day trial" | **$1** "1-day trial" |
   | Then (monthly toggle) | **$9**/month | **$19**/month |
   | Then (yearly toggle) | **$7**/month (billed yearly) | **$14**/month (billed yearly) |
   | Credits | **500 / month** | **1,000 / month** |
   | CTA | "Get started" (outline) | "Get started →" (purple) |
   | Fine print | lock icon + "Cancel anytime · refund within 3 days" / "Billed yearly · cancel anytime · refund within 3 days" | same |
   | Badges | lavender "1-day free trial" + green "🛡 3-day money-back" | same |
   | Features | ✓ 500 credits / month · Removes SynthID watermarks · Image & video support · Video clips up to 30 seconds · Every video frame cleaned · Pixel-for-pixel quality · Email support | "Everything in Starter, plus:" ✓ 1,000 credits / month · ✓ Priority processing; blurb "Higher volume across images and video, for serious publishing and client work." |
   | Social proof (Grow, bottom) | avatar stack, ★★★★★ **4.9** "Loved by 40,000+ creators", lock tile "Private, in-browser" | |
   Below cards: "Every plan starts with a $1, 1-day trial · cancel before it ends to avoid renewal charges." Stripe Checkout hosts payment; annual plan credits arrive in monthly installments.
4. **"Good to know — How the credits work."** (tint bg, narrow 900px) 3 cards with icon tiles (zap/tag/lock): *5 credits per image or minute of audio* (audio 5/started minute up to 5 min; video 15 credits/second up to 30 s; first image or ≤1 min audio free) · *Credits reset at renewal* (unused monthly credits reset; annual credits monthly installments, reset at annual renewal) · *No card to start* (new workspace gets one free image removal or audio ≤1 min; payment method only when subscribing). CTA "Clean your first file free →".
5. **Comparison table "RemoveSynthID vs. Others"** — **dark panel** (`#0a0b0d`, radius 24, padding ~40, white 11px uppercase headers, row dividers `#ffffff1a`): columns `Feature | RemoveSynthID | ChromaStudio | GptCleanup | Web-Based Tools`; rows: Works On Images (✓✓✓ Varies) · Works On Videos (✓ ✕ ✕ ✕) · 100% Local Processing (✓✓✓✕) · SynthID Removal Accuracy (★5 orange / ★4 / ★3 / ★2 grey) · No Quality Loss (✓✓✓✕) · Fast GPU Acceleration (✓ "Limited" ✕ ✕). Check = blue filled circle w/ white tick; cross = grey circle w/ ✕ (SVGs `icons/check.svg`, `cross.svg`, stars `assets/images/*star*.svg`).
6. **"Who Uses RemoveSynthID?"** — H2 left-aligned + lead "Your audience wants a human, not a robot…"; 3 photo cards (image on top, radius 16, title + paragraph): Creators and Designers / Businesses and Agencies / Everyday Users. (Use our own illustrations/product shots instead of stock people.)
7. **CTA band** (blue-black noisy gradient, radius 16): H2 "Try RemoveSynthID Free / Clean Your Content Instantly", small white copy, white button "Try RemoveSynthID Now".
8. **FAQ (4)**: What is included in the Free plan? (one free premium removal) · Can I upgrade or downgrade? (immediate, prorated) · What payment methods? (cards via Stripe) · Is there a refund policy? (3-day money-back).
9. Footer.

**Credit costs (site + API + MCP, all identical):** Image 5 credits · Audio 5 per started minute (1 s–5 min) · Video 15 per started second (1–30 s). Failed removal → refunded automatically. Results kept 7 days.

---

## 5. MCP & API

### 5.1 `/mcp` landing page (screenshot `shots/mcp_desktop1440.png`)
- Top: tab pill `Claude Code | Codex | Cursor | </> REST API` (each with small brand icon; active = lavender). H1 dynamically becomes "Remove SynthID / from inside [icon tile] Claude Code." (Codex / Cursor variants).
- Lead: "Ask Claude Code to remove SynthID from an image, video or audio file. The clean copy lands in your project."
- **Code box** (black rounded `#0d0d0d`, white mono 12px, copy button top-right): per-tab command:
  - Claude Code: `claude mcp add --transport http --scope user removesynthid https://removesynthid.io/api/mcp` → "Then run /mcp in Claude Code, pick removesynthid, and sign in."
  - Codex: `codex mcp add removesynthid --url https://removesynthid.io/api/mcp` (+ `codex mcp login removesynthid` if no browser opens)
  - Cursor: JSON `"removesynthid": { "url": "https://removesynthid.io/api/mcp" }` in `~/.cursor/mcp.json` (also an install deeplink `https://cursor.com/install-mcp?...`)
  - REST API: anchor `#rest-api`.
- Buttons: primary "Create an account" (→/login) + outline "API docs" (→/docs).
- **"What to ask"** (3 white cards): "Remove SynthID from hero.png — 1 image · 5 credits" · "Clean every PNG in ./renders and save them in ./clean — 24 images · 120 credits" · "Remove the watermark from launch.mp4, keep the filename — 8 s video · 120 credits".
- **"What happens"**: 2-col — left: table of 5 tools (mono name | description; `remove_watermark` has a yellow-outlined badge "asks you"); right: dark **terminal mock** (traffic-light dots, title `~/launch · claude`, colored bullet lines: `● removesynthid · get_account → Pro plan · 1,240 credits`, `create_upload video/mp4 · 8.4 MB`, `Bash(curl -X PUT --data-binary @renders/launch.mp4 …)`, approval prompt box "Allow removesynthid · remove_watermark? 8 s video, 120 credits  › Yes  No", `remove_watermark running · 120 credits reserved`, `get_removal succeeded`, `Bash(curl -o renders/launch.clean.mp4 …)`, "Saved renders/launch.clean.mp4. 120 credits used, 1,120 left.").
- **"No agent? Use the REST API."** (`#rest-api`): buttons "Create an API key" (→/dashboard#api-keys), "Read the docs"; 3-step curl snippet (below).
- **"Same prices as the website"** (5 / 5 per min / 15 per sec, refunds on failure, website free removal doesn't apply).
- **Questions (4)**: Which assistants work? (Claude Code, Codex, Cursor + any MCP host that can run shell — agent uploads with curl; claude.ai & ChatGPT can't pass chat attachments yet) · Can my agent spend credits without asking? (No, host asks before every `remove_watermark`; free tools may be auto-allowed) · Do I need an API key? (Not for MCP — browser sign-in; keys for CI) · How long do you keep results? (7 days; MCP download links 1 hour).
- Bottom banner: "Add the server once. Then just ask." + `https://removesynthid.io/api/mcp` copy box.

### 5.2 MCP server details
- **URL:** `https://removesynthid.io/api/mcp` — **Streamable HTTP** transport (JSON-RPC over POST; unauthenticated call returns `401` JSON-RPC error code `-32001`: *"Unauthorized. Connect RemoveSynthID by signing in, or send an API key from https://removesynthid.io/dashboard as 'Authorization: Bearer <key>'."*). Response headers: `WWW-Authenticate: Bearer resource_metadata="https://removesynthid.io/.well-known/oauth-protected-resource/api/mcp", scope="profile email"`, `access-control-expose-headers: WWW-Authenticate, Mcp-Protocol-Version`, CORS `*`.
- **Auth:** OAuth 2 (MCP authorization spec: `/.well-known/oauth-protected-resource/api/mcp` + `/.well-known/oauth-authorization-server`, backed by Clerk) **or** `Authorization: Bearer rsid_…` API key.
- **5 tools:** (parameters inferred from the REST schema; they gave only descriptions)
  | Tool | Description | Params (inferred) | Costs credits |
  |---|---|---|---|
  | `get_account` | Email, plan, credits remaining | none | no |
  | `create_upload` | Presigned upload for one file + the ready-made `curl` command that PUTs it; accepts aliases like `image/jpg` | `contentType`, `size`, `name?` | no |
  | `remove_watermark` | Starts removal & charges credits (idempotent per upload) | `upload` receipt/id | **yes** (host approval prompt each time) |
  | `get_removal` | Status; when done, download link valid 1 hour | `id` | no |
  | `list_removals` | Account's removals newest-first (includes website ones) | `cursor?` | no |
- Telemetry on usage: they tag operations with `channel` ∈ `web|api|mcp` and `mcp_tool`.

### 5.3 REST API v1 (full spec: `raw/openapi.json`, readable digest: `raw/openapi_condensed.txt`)
- Base `https://removesynthid.io`; docs `/docs` (Scalar) + spec `/api/v1/openapi.json` (OpenAPI 3.1.0, title "RemoveSynthID API", version "1").
- **Auth:** `Authorization: Bearer rsid_<key>` (HTTP bearer; "A key is shown once, when you create it… If one leaks, delete it and create another"). Keys are created at **Dashboard → `/dashboard#api-keys`**.
- **Envelope:** success `{ "success": true, "data": … }`; error `{ "success": false, "message": "<human>", "code": "<STABLE_CODE>" }`. `Retry-After` seconds on waits; 405 `METHOD_NOT_ALLOWED` + `Allow`.
- **Rate limit:** **60 uploads / 10 min / account** → 429 `UPLOAD_RATE_LIMITED`. Result retention 7 days. Presigned upload valid 15 min.
- **Endpoints**
  | Method | Path | Notes |
  |---|---|---|
  | GET | `/api/v1/account` | `{email, plan|null, credits:{remaining, isUnlimited}}` (cheap key check) |
  | POST | `/api/v1/uploads` | body `{contentType, size, name?}`; `contentType` ∈ image/jpeg, image/png, image/webp, audio/mpeg, audio/wav, audio/x-wav, audio/mp4, audio/x-m4a, video/mp4, video/quicktime → `{id(uuid), uploadUrl(presigned R2 PUT), method:"PUT", headers:{Content-Type}, receipt(signed token), expiresAt}`; errors 400 `UNSUPPORTED_FORMAT/INVALID_REQUEST/FILE_EMPTY`, 401, 402 `INSUFFICIENT_CREDITS`, 413, 429 |
  | POST | `/api/v1/removals` | header **`Idempotency-Key: <upload id>`** (required) body `{upload: <receipt>}`; **202** started / **200** retry of settled; errors 400 (`INVALID_REQUEST`, `UPLOAD_INVALID`, `INVALID_MEDIA`, `IMAGE_UNREADABLE`), 401, 402, 403 `UPLOAD_FORBIDDEN`, 409 (`UPLOAD_MISSING`, `UPLOAD_MISMATCH`, `REMOVAL_STARTING`), 410 `UPLOAD_EXPIRED`, 429 `UPLOAD_REUSE_LIMITED` (receipt checked 3× w/o starting), 503 `REMOVAL_UNAVAILABLE` (paused, nothing charged) |
  | GET | `/api/v1/removals?cursor=` | `{operations:[Removal], nextCursor?}` 30/page, includes website removals |
  | GET | `/api/v1/removals/{id}` | id = upload id; poll until `succeeded|failed` (audio seconds, image ≤2 min, video several) |
  | GET | `/api/v1/removals/{id}/result` | binary file; `Content-Disposition`; audio returns WAV, MOV returns MP4; 409 `RESULT_NOT_READY`, 410 `RESULT_EXPIRED`, 404 |
- **Removal object:** `{id, status: queued|running|succeeded|failed|expired, fundingState: reserved|charged|refunded, usedTrial(bool; false for API), credits(int), quality?: "free", filename?, createdAt, resultUrl?, resultExpiresAt?, error?:{code,message}}`.
- **Flow (their quickstart curl):**
```bash
KEY=rsid_...
up=$(curl -s https://removesynthid.io/api/v1/uploads -H "Authorization: Bearer $KEY" -H 'content-type: application/json' \
  -d "{\"contentType\":\"image/png\",\"size\":$(wc -c < in.png),\"name\":\"in.png\"}")
id=$(echo "$up" | jq -r .data.id)
curl -sf -X PUT -H 'Content-Type: image/png' --data-binary @in.png "$(echo "$up" | jq -r .data.uploadUrl)"
curl -s https://removesynthid.io/api/v1/removals -H "Authorization: Bearer $KEY" -H "Idempotency-Key: $id" \
  -H 'content-type: application/json' -d "{\"upload\":\"$(echo "$up" | jq -r .data.receipt)\"}"
until curl -s https://removesynthid.io/api/v1/removals/$id -H "Authorization: Bearer $KEY" \
  | jq -e '.data.status == "succeeded" or .data.status == "failed"' > /dev/null; do sleep 5; done
curl -s -o out.png https://removesynthid.io/api/v1/removals/$id/result -H "Authorization: Bearer $KEY"
```
- **Limits table:** Image JPEG/PNG/WebP ≤50 MB → 5 credits · Audio MP3/WAV/M4A ≤30 MB, 1 s–5 min → 5 per started minute · Video MP4/MOV ≤100 MB, 1–30 s → 15 per started second. Same credits/checks/refunds as website; website free removal doesn't apply to API/MCP.
- **Dashboard API-keys UI** (not publicly viewable; inferred from docs + footer deep link `/dashboard#api-keys`): list of keys (name, `rsid_…` prefix, created, last used), "Create key" → modal shows the full key **once** with copy button, delete/revoke button. Hash keys at rest.

### 5.4 BeverlyFlow mapping suggestion
- Cloudflare Worker route `/api/mcp` implementing MCP Streamable HTTP (use `@modelcontextprotocol/sdk` or `agents` McpAgent); auth = Better Auth OAuth provider or Bearer `bf_…` key (store SHA-256 in D1 `api_keys(id,user_id,name,prefix,hash,created_at,last_used_at,revoked_at)`).
- Uploads: R2 presigned PUT (R2 is currently not enabled on the account — enable it first) or Worker-streamed upload endpoint; receipts = HMAC-signed `{uploadId,userId,size,type,exp}`.
- `Idempotency-Key` semantic = upload id; D1 `removals` table with `status`, `funding_state`, `credits`, `expires_at`; refund credits on failure; 7-day R2 lifecycle rule.
- Public OpenAPI at `/api/v1/openapi.json` + Scalar page at `/docs` (accent = brand).

---

## 6. Other tool pages

### 6.1 `/humanize-ai-image` (image-only; `shots/humanize_ai_image_*`)
- Hero (no header-eyebrow): H1 "Clear the **AI image watermark**" with a hand-drawn purple squiggle underline under the highlighted words; lead; **bare dashed dropzone** (no tabs card: max-w ~490px, upload-cloud icon tile in `#f2efff`, "**Click to upload** or drag and drop", "PNG · JPG · WebP, up to 50 MB", green shield "Checked in your browser"); under it avatar-stack + ★★★★★ "1.8M+ Images humanized" + ⚡ "~6s per image · no prompts".
- **"Works with output from" strip** (full-width, 1px borders top/bottom): chips Midjourney, Nano Banana, Gemini, Imagen, DALL·E, Stable Diffusion, Flux, Seedream (each with coloured logo tile).
- Sections: *The idea* (pill + H2 "What an AI image humanizer actually does", 3 mini-cards SynthID / C2PA / Pixel-identical) → *How it works* ("Four steps, about six seconds", 01–04) → *The problem* ("Where the hidden watermark gets you labelled", grid of 6 platform chips IG/TT/YT/in/f/G each "no label") → *Before & after* ("Two things change. Your picture doesn't.": interactive **flip/slider preview** + 4-row status table SynthID watermark Embedded→Removed, C2PA Attached→Cleared, AI-detector flag Flagged→Passes clean, How the image looks Original→Identical) → *Loved by makers* (3 testimonial cards w/ avatar: Mara R. Brand designer, Théo L. Content creator, Priya S. Ecommerce lead) → *Why it works* (4 feature cards: Grain that matches the frame · Fixes the four AI tells · Clears the hidden tags · Private by default) → *Compared* ("Why a screenshot won't clear it": table Screenshot / Metadata tool / **Humanizer ★** with ✓/✕) → big stat row (1.8M+, ~6s, 9/10, 0) → *Who uses it* (Brand & client work, Social & short-form, Ecommerce, Editorial & blogs) → *Our promise* (3 cards) → FAQ (8) → *Related tools* grid (links to all other tool pages) → final CTA "Clear the hidden watermark from your next image".

### 6.2 Instagram Post / Story / Reels + TikTok pages (identical template, different copy)
- Hero: pill with shield icon ("Instagram AI Info remover · image & video"), H1 with gradient highlight ("AI Info"), lead, **same tool card** as the homepage but with **fewer tabs** (Post/Story: Image+Video; Reels: Image+Video+Audio; TikTok: Image+Video) and a **C2PA-first inspector**: drop → "We check for C2PA Content Credentials and strip them" → then "continue to SynthID on the homepage" (3-step: *1 Upload and inspect → 2 Remove and verify C2PA → 3 Continue to SynthID*).
- Stat chips row (e.g. "3 signal groups checked · <60s typical pass on a still · 0 files sent to a server · 1 file ready for reposting"; Reels: "2 reel asset types · 6 formats · 50 MB max per run").
- Sections (Post page, longest): *Why the label appears* (3 cards) → *What gets read* ("The four signals Instagram reads": SynthID / C2PA & XMP / AI metadata in header / PNG text chunks + outbound links to Meta/C2PA docs) → *Common causes* (bulleted list: Generative Fill, AI sky replacement, Lightroom AI Denoise, CapCut covers, background removers/upscalers, Gemini/Imagen/Veo edits) → *There is no toggle* (explainer) → *Inspect before you clean* (+CTA "Inspect your file") → *What we clean* (with a small result table `instagram-post.jpg: SynthID Detected→Clean, AI metadata Present→Removed…`) → *How to hide AI info* 3 steps → *Stop it at export* → *After posting* → *Who gets rid of AI info tags* (Creators/Brands/Photographers/Agencies) → *Where we draw the line* (responsible-use) → FAQ (8) → *Related tools* → final CTA band.
- Each page includes honest disclosure language ("AI info is context, not a verdict", "Use the remover without hiding required disclosure"). Keep that tone.
- Template to implement once: `ToolLanding({title, h1Highlight, lead, tabs, sections[], faqs[], related[]})` driven by data files.

### 6.3 Audio & video
No separate pages — they are **tabs inside the shared tool card** (`Image | Video | Audio`). Video: MP4/MOV ≤100 MB, 1–30 s, 15 credits/s, "About 5 to 15 minutes", free version output ≤720p, per-frame processing, SynthID + C2PA. Audio: MP3/WAV/M4A ≤30 MB, ≤5 min, 5 credits/started minute, output WAV, "takes seconds". (Audio SynthID = Google Lyria; video = Veo.)

### 6.4 Blog
- Index `/blog`: eyebrow pill "RemoveSynthID blog", H1 "Guides for AI Info labels and hidden AI signals", lead; list of post cards (date "July 9, 2026", H2 title, excerpt, "Read guide →").
- Post template: "← Back to blog" link, eyebrow "RemoveSynthID guide", H1, lead, meta "July 9, 2026 · 13 min read", article body (max ~720px, H2/H3, bullet lists, FAQ accordion, related-tools CTA), BlogPosting JSON-LD, sticky-less TOC absent.

### 6.5 Legal pages
Plain white pages: H1 + H2 sections; Privacy/Refund/Cancellation use a small purple-check "checkbox.svg" bullet icon before each list item. Content is boilerplate (Stripe payments, GA + Mixpanel, 3-day money-back, $1 trial, cancel from dashboard). Need for BeverlyFlow: Terms, Privacy, Refund, Cancellation(if subscription), plus fulfillment (NOWPayments crypto → note refunds policy differs).

---

## 7. Auth page `/login` (screenshot `shots/login_desktop1440.png`)
- **Single page for sign in + sign up** (Clerk-backed, custom UI), 2-column, bg `#fdfcff`-ish white, vertically centered, no header/footer chrome (just a floating Crisp bubble).
- **Left column** (~460px): H1 in **brand purple** (`#6c47ff`, 40–44px/700, 2 lines) "Remove SynthID watermarks"; lead (muted); 3 **checklist items** with purple check icon, bold title + 12–13px muted description: *Your first premium removal is free* (credit cost explainer) · *Premium processing* ("Choose a plan for additional removals and batch processing.") · *Review your result* ("Download the processed file and check the result."); then an **avatar stack** (10 overlapping circular faces) + caption "Every account gets one free removal. Paid plans add credits for more."
- **Right column**: white card (max-w ~410px, radius 16, 1px `#ebebeb`, big soft shadow), padding 32: logo centered (wordmark lockup, ~110px) → label "Email Address" (13px/600) → input (`Type your email`, 40px, radius 10, 1px border) → checkbox "I accept the **terms & conditions**" (link purple → `/terms`; required) → full-width primary button **"Continue with Email"** (44px, purple) → divider "—— or ——" → full-width outline button with Google "G" logo **"Continue with Google"**.
- Flow: email → Clerk sends a **one-time code / magic link** (no password field); Google OAuth → `/sso-callback`; after auth redirect to `redirect_uri` (e.g. `?redirect_uri=dashboard`) or back to the tool with the pending files. On mobile the left column collapses (hide or stack above the card).
- For BeverlyFlow (Better Auth): implement email OTP/magic link + Google, same layout; keep terms checkbox gating the buttons.

---

## 8. Dashboard (not publicly visible — inferred; someone else is capturing it logged-in)
From route/strings/policies: `/dashboard` with hash sections — **Recent removals** (list, status, download, "You can leave; it finishes under Recent removals"), **credits/plan card**, **`#subscription`** (plan, price, interval, status, trial end, "Ends <date>", Cancel trial/subscription, pause/resume collection, retention offer/discount modal, billing history, "Manage billing" → Stripe portal; cancel survey with optional reason via PostHog surveys), **`#api-keys`** (create/list/delete `rsid_` keys), avatar menu (Subscription, Sign out). Use the same tokens (white cards, `#ebebeb` borders, purple accent, 10/16px radii, Inter).

---

## 9. Assets (downloaded to `raw/assets/`)
`logo.png` (header lockup ~241 KB), `mark.png` (footer mark), vendor icon SVGs (`openai-purple`, `gemini-purple`, `google-purple`, `bytedance-purple`), `check.svg`, `cross.svg`, star SVGs, `person/all_peoples.png` (avatar stack), `who-for/1–3.png` (stock photos), `cta-bg.png` (blue noise gradient). **Reference only — do not ship; create BeverlyFlow equivalents.** Favicon: `favicon.ico` (16+32 px) and `icon.png` (512×512) → replace with BeverlyFlow's.

## 10. Implementation checklist for BeverlyFlow (priority order)
1. Tailwind v4 theme tokens (§2) + Inter; swap brand color only if BeverlyFlow brand differs (keep contrast ≥ 4.5 on white).
2. Shared layout: Header (Blog · Pricing · MCP & API pill · Login/Sign up), Footer (4 columns), 404, Crisp-style chat bubble optional.
3. Landing page sections 1–15 (§3) with honest copy; shared `ToolCard` (tabs, dropzone, batch ≤10, paste, state machine §3.1).
4. `/pricing` (toggle, 2 plans + free, credits explainer, comparison table, FAQ). Our payments: NOWPayments (crypto) + Creem later — adapt "$1 trial / Stripe" language; credit costs same as table.
5. `/login` (2-col) + `/dashboard` (recent removals, credits, plan, API keys).
6. `/mcp` + `/docs` + `/api/v1/*` + `/api/mcp` (§5).
7. SEO tool pages from one template (humanizer, IG post/story/reels, TikTok) + `/blog` + legal pages + sitemap.xml/robots.txt + JSON-LD (HowTo on home, WebPage on pricing, BlogPosting).
8. Mobile pass at 390px using `shots/*_mobile390.png`.
