# Admin Peak Chart pack (clone-ref reference only)

Copy `peak-chart.tsx` into the app at `src/web/components/ui/peak-chart.tsx`. Do not ship this folder or `demo.tsx` as a public route. `demo.tsx` is the official 21st.dev usage example (two cards, period morph) for study only.

## Attribution

Peak Chart is by **Louis Studios**, published under the **MIT license** on [21st.dev](https://21st.dev/@louisstudios/components/peak-chart). More of the library: [studios.lou15.com](https://studios.lou15.com/?ref=21st-code). Keep the header comment in the TSX file.

The official shadcn registry entry is `https://21st.dev/r/louisstudios/peak-chart` (API key required). This pack contains the **complete official source**, not a reconstruction: it was retrieved from a public MIT-licensed GitHub mirror that is byte-identical to the owner's paste through the truncation point (the data-morph `useEffect` at `ys[x] = L.from.ys[x]`). SHA-256 of `peak-chart.tsx`: `93bc888b39981c7478794349d4d17f216fa0813aeb3e22a8138f16bf5365dd91` (965 lines). It typechecks under `tsc --strict` (plus `noUnusedLocals` / `noUnusedParameters`) in a scratch React + TypeScript setup.

## Props the admin job should use

- `data`, `labels`, `value`, `valueSuffix`, `decimals`, `title`, `caption`, `updatedText`
- `trend`: `"up"` | `"down"` | `"none"` (vs the previous period)
- `period` + `onPeriodChange` with `periods={["Weekly","Monthly","Yearly"]}`
- `accent="#6633ee"` (site black-to-purple `#63e` glow)
- `width` from a ResizeObserver on the card; `loop={0}`
- Always pass `data` (even zeros). Do not fall back to the built-in demo series on the live admin page.

## Wire-up target (main)

- UI: `src/web/pages/admin/AdminBento.tsx` (overview hero), routed from `src/web/pages/admin/AdminApp.tsx` at `/admin`. Gate stays in `src/web/pages/AdminPage.tsx` (`GET /api/admin/me`).
- API: `src/worker/routes/admin.ts` — extend `GET /api/admin/stats` or add `GET /api/admin/kpis` with `period=Weekly|Monthly|Yearly`. The existing `adminRoutes.use("*")` 404-guard must remain. Owner: `sadmanmubassir@gmail.com` (`OWNER_EMAIL` in `src/shared/rbac.ts`).
- Data (D1): `payments` (NOWPayments, `amount` is USD cents, paid = `completed|finished|confirmed`), `users.createdAt` (sign-ups), `jobs` + `v1Removals` (images processed), paid conversion = unique paying users / new sign-ups in the window.
