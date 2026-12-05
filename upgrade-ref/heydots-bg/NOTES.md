# HeyDots.com background — how it actually works

Captured from the live site on 6 Dec 2026 (Vercel, SPA shell ~10 KB, bundles `/assets/index-BHTpd7G7.js` + CSS `/assets/index-0Zgx7XHY.css`). No Unicorn Studio, Paper Shaders, Three.js, OGL, Spline, or Framer embed. The CloudFront preconnect (`d2ol7oe51mr4n9.cloudfront.net`) is unused leftover.

The look the owner wants is two layers, used in different places. Do not confuse them.

## 1. Site-wide colour — CSS “void” (this is the background)

Every route wraps content in `bg-black` / `--bg-primary: #0a0d14` and pins a full-viewport layer:

```html
<div class="fixed inset-0 z-0 pointer-events-none overflow-hidden">
  <div class="w-full relative h-screen">
    <div class="absolute inset-0 -z-10 h-full w-full
      [background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#0523cc_90%,#0c38ff_100%)]">
    </div>
  </div>
</div>
```

- Ellipse: **125% × 125%**, origin **50% 10%** (near the top centre of the viewport).
- Stops: `#000000` to 40%, `#0523cc` at 90%, `#0c38ff` at 100%.
- Because it is `position: fixed`, the blue bloom always sits on the **bottom and lower corners of the screen** as you scroll. Mid-page and inner pages (blog, about) are a black void with that electric-blue edge — see `refs/heydots-1440-mid.webp`, `refs/heydots-blog-1440-top.webp`, `refs/heydots-1440-bottom.webp`.
- Sampled from a 1440×900 shot: centre `#000000`, mid-sides `~#000626`, bottom corners `~#03178a` (the 100% stop is only reached at the extreme edge of the ellipse).
- No animation, no grain, no WebGL on this layer. Motion on the page comes from section content, not the background.
- Body / theme: `theme-color #0a0d14`, text `#edf0f5` / muted `#aeb5c0` / dim `#858b94`, selection `#66bcd3` at 30%. Cards use translucent navy gradients (`#181c2af5 → #0b0e17fa`), not solid page fills, so the void shows around them.

`<ShaderBackground variant="void" mode="fixed" />` reproduces this exactly. On dashboards pass `intensity={0.4}` so tables stay readable.

## 2. CTA “shader” — custom WebGL2 Gradient Blinds

Used only inside the final CTA banner (`.fcb-banner`), not as the page background. Iridescent vertical slats with a mouse spotlight, grain, gentle sway, click ripples, and an intro settle. See `refs/heydots-1440-cta.webp`.

Library: **none** — a first-party WebGL2 program (`#version 300 es`), one fullscreen triangle, `alpha: false`, `antialias: false`. React wrapper class names: `gradient-blinds-container` / `gradient-blinds-canvas`.

Default colour ramp (also the CTA default):

`#38bdf8, #6366f1, #8b5cf6, #c084fc, #231955, #090d1a`

CTA uniforms (copy these for BeverlyFlow CTA bands):

| Uniform / prop | Value |
| --- | --- |
| angle | 20° |
| blindCount | 16 (capped by `blindMinWidth: 60`) |
| spotlightRadius / softness / opacity | 0.54 / 1 / 1 |
| shine / relief / glow / sway | 0.44 / 0.5 / 0.45 / 0.35 |
| hoverTilt | 0.6 |
| noise | 0.24 |
| shineDirection | left |
| lightColor | `#dbeafe` |
| idle | `"drift"` (spotlight wanders when the pointer leaves) |
| clickEffect | `"ripple"` (up to 4 waves, life 1.6 s) |
| mouseDampening | 0.15 |
| mixBlendMode | normal |
| lightMode | false |
| intro | true (1.8 s) |
| gradientSpeed / distort / perspective / mirror | 0 / 0 / 0 / false |
| DPR cap on the live site | 2 (use **1.5** here, per brief) |

Mouse: a spring damper follows the pointer; when idle and `drift`, it orbits around centre. `prefers-reduced-motion` freezes sway, drift, ripples, and intro (already settled). Offscreen / hidden tabs cancel `requestAnimationFrame`.

`<ShaderBackground variant="blinds" mode="fill" />` already defaults to the CTA values above. Fallback with no WebGL2 or reduced motion: a static CSS repeating-linear-gradient of the same stops.

Banner chrome around the shader (optional, documented so it can be matched): card `aspect-ratio: 2.4 / 1`, `min-height: 23rem`, radius `~1.5rem`, border `rgba(255,255,255,0.14)`, void fill `#070a14`, plus a left-weighted scrim:

```css
linear-gradient(105deg, rgba(7,10,20,0.86) 0%, rgba(7,10,20,0.56) 44%, rgba(7,10,20,0.22) 100%),
radial-gradient(90% 80% at 78% 50%, rgba(124,92,252,0.24), transparent 64%);
```

## 3. Hero only (do not port to BeverlyFlow landing)

The HeyDots home hero is a **separate** full-viewport treatment that covers the void:

```css
.aph-hero {
  background:
    radial-gradient(85% 65% at 50% 42%, #143ef56b, #0520c600 70%),
    radial-gradient(65% 55% at 50% 100%, #103af080, #0418a800 72%),
    linear-gradient(180deg, #0522c7, #0523cc 52%, #041eb4 82%, #03158a);
}
```

On top: a Canvas 2D pixel night — twinkling stars (`rgba(235,244,255)` fringe, `rgba(147,197,253)` sky), a two-layer pixel skyline with blinking windows, mouse parallax, and CSS floaters (hearts / chat / sparkles). A 98 px bottom fade (`transparent → #000000b8 → #000`) hands off to the void. See `refs/heydots-1440-top.webp` and `refs/heydots-375-top.webp`.

This fights LANDING V3’s emperor hero art. **Do not** put the pixel city or the solid blue hero gradient on BeverlyFlow.

## 4. Other effects (not the page background)

- Card hover **spotlights**: a `radial-gradient(340px circle at x y, accent, transparent 72%)` that follows the pointer. Accents like `rgba(139,92,246,0.14)` / `rgba(56,189,248,0.16)`.
- Integration-strip vignette, Framer Motion section reveals, a top `scroll-progress-bar` (`#5b3df5 → #a78bfa → #3b82f6`).
- A separate 2D canvas network graph in a mid-page illustration. Not a background.

## Tokens to keep when applying this to BeverlyFlow

Keep the void stops exactly (`#000 / #0523cc / #0c38ff`) — they already match the moon-logo electric blue. Secondary accent `#6c47ff` can stay on focus rings, links, and blinds highlights; do not retint the void toward purple. Body / text tokens above are compatible with LANDING V3’s navy theme.

## Files

- `ShaderBackground.tsx` — copy into the app. Gzip ~8 KB.
- `demo.html` — standalone preview of void + blinds (no React).
- `refs/` — compressed live screenshots, study only, do not ship in `public/`.
