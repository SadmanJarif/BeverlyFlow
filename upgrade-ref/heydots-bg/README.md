# HeyDots background pack (clone-ref reference only)

Copy `ShaderBackground.tsx` into the app (e.g. `src/components/ShaderBackground.tsx`). Do not ship this folder, `refs/`, or `demo.html` as a public route.

Read `NOTES.md` for the live-site breakdown (colours, layers, uniforms). Open `demo.html` locally to preview the void and the Gradient Blinds CTA.

- `variant="void"` `mode="fixed"` — site-wide background (black centre, electric-blue bloom at the bottom of the viewport).
- `variant="blinds"` `mode="fill"` — WebGL2 slat shader for contained CTA banners. Defaults already match the HeyDots CTA.
- Dashboards: `intensity={0.4}`.
- `refs/` are study screenshots only.
