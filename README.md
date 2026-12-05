# BeverlyFlow (`beverlyflow.xyz`)

Production-ready AI image & text cleaning SaaS deployed **100% on Cloudflare** (single Worker with Static Assets, D1 + Drizzle ORM, private R2 with 24h Cron purge, Workers AI, Better Auth, and Turnstile).

## Stack

- **Runtime & Hosting:** Cloudflare Workers (Static Assets + Hono TypeScript API)
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui (Radix primitives)
- **Database:** Cloudflare D1 (SQLite) + Drizzle ORM + SQL migrations (`migrations/`)
- **Storage:** Private Cloudflare R2 (`beverlyflow-files`) + HMAC-SHA256 signed URLs + hourly Cron Trigger (`0 * * * *`) auto-deleting files after 24h
- **AI Models (swappable in `src/shared/config.ts`):**
  - Image-to-image regeneration: `@cf/runwayml/stable-diffusion-v1-5-img2img`
  - Visible logo inpainting: `@cf/runwayml/stable-diffusion-v1-5-inpainting`
  - Text rewrite primary: OpenRouter `nvidia/nemotron-3.5-lightning:free`
  - Text rewrite fallback: Cloudflare Workers AI `@cf/meta/llama-3.1-8b-instruct-fp8`
  - *(Note: `src/worker/lib/ai-image.ts` also supports `@cf/black-forest-labs/flux-2-klein-4b` if you swap the model ID in `src/shared/config.ts` or via `AI_IMG2IMG_MODEL` / `AI_INPAINT_MODEL` env vars.)*
- **Auth:** Better Auth (D1 Drizzle adapter) — Google OAuth + Email Magic Link via Resend
- **Bot Protection:** Cloudflare Turnstile on uploads & sign-up
- **Payments (OFF by default via `PAYMENTS_ENABLED=false`):** Creem + NOWPayments crypto checkout & signed webhooks; waitlist capture to D1 when disabled

---

## 1. Local Development

```bash
# Install dependencies
npm install

# Create local dev secrets (never commit .dev.vars)
cp .dev.vars.example .dev.vars

# Apply Drizzle/D1 migrations to local SQLite
npm run db:migrate:local

# Build frontend & run full Worker + Static Assets locally on http://localhost:8787
npm run dev:worker

# Or run Vite HMR (5173) + Wrangler Worker (8787) side-by-side:
npm run dev
```

> **Local dev note:** `.dev.vars.example` sets `AI_LOCAL_MOCK=true` and Cloudflare's official always-pass Turnstile test keys so you can test the full R2/D1/UI flow locally without being logged into Cloudflare. Magic links are printed directly to the Wrangler terminal when `RESEND_API_KEY` is blank.

---

## 2. Cloudflare Provisioning & Production Deploy

### Step 1: Log in to Wrangler & create D1 + R2
```bash
npx wrangler login
npx wrangler d1 create beverlyflow-db
npx wrangler r2 bucket create beverlyflow-files
```

Copy the `database_id` UUID printed by `wrangler d1 create beverlyflow-db` into `wrangler.jsonc` under `d1_databases[0].database_id`.

### Step 2: Run D1 migrations (local & remote)
```bash
npm run db:migrate:local
npm run db:migrate:remote
```

### Step 3: Set production secrets (TODOs — keep out of code)
```bash
# Generate random 32-byte hex secrets: openssl rand -hex 32
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put FILE_SIGNING_SECRET

# Optional: Google OAuth (redirect URI: https://beverlyflow.xyz/api/auth/callback/google)
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET

# Optional: Resend magic-link email delivery
npx wrangler secret put RESEND_API_KEY

# Cloudflare Turnstile (also update TURNSTILE_SITE_KEY in wrangler.jsonc vars)
npx wrangler secret put TURNSTILE_SECRET_KEY

# Optional: OpenRouter free Nemotron model (falls back to Workers AI Llama automatically if omitted or 429)
npx wrangler secret put OPENROUTER_API_KEY

# Optional: Creem payments (enable by setting PAYMENTS_ENABLED="true" in wrangler.jsonc)
npx wrangler secret put CREEM_API_KEY
npx wrangler secret put CREEM_WEBHOOK_SECRET
npx wrangler secret put CREEM_PRODUCT_STARTER
npx wrangler secret put CREEM_PRODUCT_PRO
npx wrangler secret put CREEM_PRODUCT_STUDIO
npx wrangler secret put CREEM_PRODUCT_MONTHLY

# Optional: NOWPayments crypto payments
npx wrangler secret put NOWPAYMENTS_API_KEY
npx wrangler secret put NOWPAYMENTS_IPN_SECRET
```

Also update `ADMIN_EMAIL` and `TURNSTILE_SITE_KEY` in `wrangler.jsonc` (`vars`).

### Step 4: Build & Deploy
```bash
npm run build
npm run deploy
```

---

## 3. Attach Custom Domain (`beverlyflow.xyz`)

1. Ensure `beverlyflow.xyz` is added to your Cloudflare account DNS.
2. Open **Cloudflare Dashboard → Workers & Pages → `beverlyflow` → Settings → Domains & Routes**.
3. Click **Add → Custom Domain**, enter `beverlyflow.xyz`, and confirm.
4. Optionally add `www.beverlyflow.xyz` (or a Redirect Rule from `www` → apex).
5. Verify `https://beverlyflow.xyz/api/health`, `https://beverlyflow.xyz/sitemap.xml`, and `https://beverlyflow.xyz/robots.txt`.

---

## 4. Push to GitHub & Connect Cloudflare Workers Builds (Auto-Deploy)

```bash
# Create repo `beverlyflow` on GitHub (via gh CLI or github.com/new), then:
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/beverlyflow.git
git push -u origin main
```

To enable automatic deploys on every push to `main`:
1. In **Cloudflare Dashboard → Workers & Pages → `beverlyflow` → Settings → Build**.
2. Click **Connect** under Git Repository and select `<YOUR_GITHUB_USERNAME>/beverlyflow` (branch `main`).
3. Set:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Non-production branch deploy command (optional):** `npx wrangler versions upload`
4. Save — every push to `main` now builds and deploys automatically to Cloudflare.

---

## 5. Click-Through Test Checklist

- [ ] **Home (`/`)**: Hero drag-and-drop upload works; click **Try Demo Gemini Sample** → Free Scan report card flags Google AI metadata, C2PA markers, and likely bottom-right sparkle.
- [ ] **Metadata Strip (No Login)**: Click **Metadata Strip** → **Strip All Metadata Now — Free** → before/after slider renders, PNG + JPG (95%) download cleanly, and anonymous quota decrements from 3/day.
- [ ] **Auth (`/login`)**: Submit email magic link (check terminal in local dev or inbox with Resend) or Google OAuth → redirected to `/dashboard` with **5 signup credits + 1 daily free refill**.
- [ ] **Visible Logo Remove**: Upload an image → adjust Corner % slider and paint with brush → run Logo Remove (1 credit) → slider + PNG/JPG downloads work.
- [ ] **Deep Clean**: Select Low / Medium / High strength → run Deep Clean (3 credits) → original resolution preserved + PNG/JPG downloads work.
- [ ] **AI Text Rewriter (`/ai-text-rewriter`)**: Paste text (click **Load Sample Draft**), verify word count & credit estimator, rewrite, toggle **Diff View** vs **Clean Output**, and copy.
- [ ] **Dashboard (`/dashboard`)**: Verify credit balance, 30-day job history, signed PNG/JPG re-download links, and **Delete Now** immediately purges R2 files.
- [ ] **Pricing (`/pricing`)**: With `PAYMENTS_ENABLED=false`, submit an email to the waitlist → saved to D1 `waitlist` table.
- [ ] **Admin (`/admin`)**: Sign in with `ADMIN_EMAIL` → view stats, users, grant credits, view jobs and waitlist. Non-admin receives `403`.
- [ ] **SEO**: Visit `/gemini-watermark-remover`, `/nano-banana-watermark-remover`, `/c2pa-metadata-remover`, `/ai-image-metadata-remover`, `/ai-text-rewriter`, `/chatgpt-image-metadata`, `/sitemap.xml`, and `/robots.txt`.
