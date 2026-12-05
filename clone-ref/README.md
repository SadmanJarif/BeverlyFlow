# BeverlyFlow clone-ref — RemoveSynthID.io reference pack

Private reference materials so we can rebuild BeverlyFlow (https://beverlyflow.xyz) to match the UI/UX and feature set of https://removesynthid.io, using **our** name, logo, and paraphrased copy.

**Do not ship their images, logos, or verbatim copy.** Do not invent social-proof stats. See `removesynthid_spec.md` for the rules.

## Read in this order
1. `removesynthid_spec.md` — pages, design tokens, tool state machine, API/MCP, checklist. Section 8 (dashboard) was written before a logged-in pass; **prefer the screenshots in `ui/` and the notes below** for `/dashboard`, header signed-in state, and the tool paywall.
2. Every PNG in `shots/` (public full-page, desktop 1440 and mobile 390).
3. Every PNG in `ui/` (logged-in account, modals, tool states) and `ui/sections/` (viewport close-ups of landing, pricing, login, MCP, humanize).
4. `computed_styles.json` + `main.css` — tokens and utilities.
5. `openapi.json` (and `openapi_condensed.txt`) — REST contract to rebrand (`bf_` keys, BeverlyFlow title, our host).
6. `text/*.txt` — structure and topic order only; paraphrase all copy.
7. `brand/beverlyflow-logo.png` — 364×378, light/white house mark on transparent. Sit it on a dark or brand-violet (`#6c47ff`) rounded tile on light backgrounds. Generate favicons and the OG image from this file.

Also browse the live site: `/`, `/pricing`, `/mcp`, `/docs`, `/login`, `/humanize-ai-image`, the Instagram and TikTok tool pages, `/blog`, and the legal pages.

## Logged-in facts (from a real account; not in the original public-only spec)
- `/dashboard` is one centered **Account** page ~360px wide, not a sidebar.
  - Plan card: Free + credits left; Monthly/Yearly toggle (Yearly “Save 26%”); four plans — Starter $9 (100 images or 33s video / 500 credits), Grow $19 (200 / 1 min 6s / 1,000, most popular, “Try Grow for $1”), Scale $39 (400 / 2 min 13s / 2,000), Pro $79 (800 / 4 min 26s / 4,000). $1 one-day trial, cancel anytime.
  - API keys card: up to 10; name modal; “Copy your key” modal once (Claude Code + curl tabs). Prefix on their site is `rsid_`; ours must be `bf_`, stored hashed.
  - MCP server card: Claude Code / Codex / Cursor tabs with install snippets.
  - Member-since row + red Delete account.
- Header signed-in: logo, Blog, Pricing, “MCP & API” pill, credits pill (“No credits” when 0), avatar menu (Account, Log Out).
- Login is email one-time 6-digit code or Google, on one two-column `/login` page.
- Removal can run at 0 credits; the **download** then locks behind a trial/plan paywall. See `ui/home-scan-result.png`, `ui/home-removing.png`, `ui/home-result-locked.png`.

## `ui/` screenshot index
- `dashboard-full.png` — full Account page (empty keys, Claude Code MCP tab, footer).
- `dashboard-avatar-menu.png` — Account page with avatar menu open and one named key listed (prefix redacted).
- `dashboard-api-keys-mcp-cursor.png` — keys list + Cursor MCP tab + delete-account row (prefix redacted).
- `modal-create-api-key.png` — “Create API key” name modal.
- `login-otp.png` — 6-digit verification-code step.
- `home-logged-in.png` — signed-in homepage dropzone, “No credits” pill.
- `home-scan-result.png` — in-browser scan: no C2PA, SynthID still in pixels, Remove button.
- `home-removing.png` — removal in progress with scan overlay.
- `home-result-locked.png` — “SynthID-free” result, download locked (“Unlock with free trial”).
- `sections/` — first-pass viewport shots of landing sections, pricing, login, MCP, humanize.

A “Copy your key” modal (shown once, Claude Code + curl tabs) was not captured; implement it from the description above and from their docs copy.

## Not included (on purpose)
Raw JS chunks, their brand/asset images, HTML dumps, or any file containing a real API key. Two dashboard screenshots had a truncated test-key prefix; that prefix was redacted before commit.
