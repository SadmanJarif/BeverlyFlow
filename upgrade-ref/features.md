# Upgrade reference: twotensors.ai + synthideraser.com (researched Dec 5, 2026, Asia/Dhaka)

Read-only research of public pages. No sign-up, no payment. Neither site publishes an MCP server or MCP docs (checked sitemaps, nav, footer, /api_docs, llms.txt). BeverlyFlow's MCP is therefore a differentiator, not a clone.
Screenshots (desktop 1000px wide, some mobile) are in `upgrade-ref/screenshots/`. Pages that did not load: twotensors.ai/users/sign_in (404; real login is /login and /create-account, behind Google OAuth), the in-app dashboard (/app?page=inference, sign-in required).
EXCLUDED on purpose (user: "no AI image generator"): everything under Two Tensors "AI Image Generator" (prompt/edit/inpaint/multi-reference generation, 1k-4k, /realistic-ai-image-generator, /ai-human-generator, /ai-person-generator, /ai-selfie-generator, /ai-influencer-generator, /change-clothes-ai, /ai-christmas-photo-generator, /ai-photo-prompts, /nano-banana-alternative, /most-realistic-ai-image-generator, POST /image_generations*, /image_generations/options, the "Tensor Image" gallery). Do not build any of these.

## 1. Two Tensors (https://twotensors.ai/) "Forensic Cleaner"
### Tools / stages (sources: /, /synthid-remover, /gemini-watermark-remover, /remove-image-metadata, /ai-detection-remover, /chatgpt-watermark-remover, /how-to-remove-ai-detection)
| # | Tool | What it does | In / out / limits | Cost |
|---|------|--------------|-------------------|------|
| 1 | Detector Bypass ("Forensic Cleaner") | Reprocesses pixels to lower statistical signals AI-image detectors score. Strong (all plans) or Quality (gentler, paid). Claims ~90% across 3 detectors in internal tests, "no guarantee". | PNG/JPG/WEBP in, one cleaned image out, ~2 MP max, 768px free / 1024px paid, 15 MB API max, optional 1024px downscale | normal clean cost (API example: 3 credits base) |
| 2 | SynthID Removal stage | Optional stage run before the cleaner, 4 strengths: low, medium (default), high, x_high. Can run alone (detector_bypass=false). Honest limits: not reliable on every image; try 1024px downscale or another source image. | same | +3 credits (alone: 3) |
| 3 | Visible Gemini sparkle remover | Detects and removes the bottom-right Gemini sparkle automatically at validation. | same | 0 credits (API: remove_gemini_watermark=true; alone = free) |
| 4 | AI Metadata / C2PA remover | Every export is rewritten from decoded pixels: no EXIF, IPTC (DigitalSourceType), XMP edit history, C2PA manifest, Content Credentials. Page /remove-image-metadata is its own SEO landing. | same | 0 extra |
| 5 | Validation + "AI slop score" | Free pre-check: dimensions/safety checks, estimated difficulty to clean, shown before credits are spent. | | free |
| 6 | ChatGPT watermark remover page | Same pipeline, SynthID off (SynthID is Google-only); strips OpenAI C2PA/XMP. | | |
| 7 | Account history | Cleaned outputs kept per account: download, copy, favorite, rerun at another strength, delete. No bulk upload in the web app; concurrent jobs per plan. | | |
Also: Meta-label guides (/remove-ai-label, /instagram-ai-content-label, /real-photo-labeled-ai), "Are detectors accurate?" (/why-ai-image-detector-bypass), before/after proof (/ai-detection-before-and-after: two pairs, "SynthID Detected AI 99% -> None AI 1%").
### API (https://twotensors.ai/api_docs)
Base `https://twotensors.ai/api/v1`, JSON, `Authorization: Bearer tt_live_...` (shown once; 401 invalid_api_token; 403 api_access_required if plan lacks API). Async pattern: POST returns 202 + `status_url`; poll every 2-3 s; download URL expires in 5 min.
GET /me (account, plan, credits, concurrent limit) | POST /uploads/presign (S3 form, 15 min) | POST /validations (multipart `image`, `image_url` HTTPS-only public, or `upload_id`; Idempotency-Key) | GET /image_uploads/:uuid | POST /bypasses (api_image_upload_id, strength strong|medium (aliases balanced/subtle), detector_bypass, remove_synthid_watermark, synthid_strength, remove_gemini_watermark, downscale_to_longest_side) | GET /bypasses/:uuid | GET /bypasses/:uuid/download (303 to presigned URL) | DELETE /images/:uuid.
Errors: 402 insufficient_credits (required/available/missing), 404 not_found, 409 idempotency_conflict / busy_credits / job_active, 422 invalid_request, 429 concurrent_job_limit, 500 enqueue_failed (auto refund). Pro and Scale only.
### Pricing / credits (https://twotensors.ai/pricing)
Free $0: 10 credits/mo, 768px, 1 job. Starter $29/mo: 350 credits. Pro $49/mo: 1,500 credits, 2 jobs, API. Scale $149/mo: 5,000, 4 jobs, API. Monthly/Yearly toggle. Credit packs (never expire, no plan perks): 200 for $29, 1,250 for $65, 3,000 for $149. Pay with card or crypto (Lightning, ETH, SOL, USDT, USDC). 60-day Lightning pass. Cancel at period end from Profile. Affiliate: 25% commission, 90-day first-touch, manual payouts (/affiliate_program).
### Signup / UX
Google sign-in or email; free account = 10 credits; landing drop zone carries the file into the app after sign-in. Credit balance top right. Flow chips: Upload > Validate > Clean > Export.
### SEO footprint (https://twotensors.ai/sitemap.xml, 47 URLs)
~12 English tool/guide pages + 17 localized (ES, PT, ID, TR, JA, KO, DE) + legal (/safety, /privacy_policy, /terms). Pattern: one long-form page per intent, FAQ with FAQPage schema, internal links grid "More tools and guides".

## 2. SynthID Eraser (https://www.synthideraser.com/)
(sources: /, /pricing, /guides, /guides/*, /llms.txt, /sitemap.xml, /terms, /refund-policy)
- Tool: one upload box ("Drag and drop or click", PNG/JPG/WebP up to 25 MB, "Scan" button). Stages shown: spectral analysis, "diffusion resynthesis", verification report. Also a free SynthID scan ("is a hidden pixel signal present?"). Also video (Veo) mentioned on /pricing. Pricing page says processing runs in the browser; home page says encrypted upload and delete after 30 min. They contradict each other, so do NOT copy either claim; state only what BeverlyFlow really does.
- Do NOT copy unverifiable claims: ">50 dB PSNR signed report", "100% pass guarantee", "1.8M files cleaned", "4.9/5 2,400+ reviews". BeverlyFlow may show a PSNR/SSIM report only if actually computed.
- Pricing: one plan, $4.99 for a 24 h trial then $84/yr (annual) or monthly toggle, Stripe, 3-day money-back, cancel in one click.
- Content: before/after slider with preset tabs (Photorealistic Portrait, Landscape, Digital Art, Legal Contract), comparison table vs "metadata stripping" vs "Photoshop/filters", FAQ accordion (10 Qs), 4 guides (SynthID video results; PSNR/SSIM; missing Content Credentials; "No SynthID detected" meaning), industry report article with sources, "Works on Midjourney, ChatGPT, Nano Banana", EN/ES/KR.
- Nav: SynthID Eraser, How it works, Comparison, Guides, Pricing, FAQ, language, Scan, Sign in. Footer: product, learn, policies (Privacy, Terms, Refund, Cancellation, Fulfillment), "Not affiliated with Google or DeepMind".

## 3. BeverlyFlow build map (what is honestly buildable on Cloudflare Workers)
Tool slug | Implementation | Credits (suggested) | Label
- /tools/metadata-remover: decode and re-encode with the Cloudflare Images binding (metadata none) or a WASM codec | 0-1 | live
- /tools/metadata-inspector (EXIF/IPTC/XMP/C2PA viewer): parse JPEG APPn, PNG chunks (eXIf, iTXt XMP, caBX), WEBP chunks, detect JUMBF/C2PA; read-only | 0 | live
- /tools/gemini-logo-remover: reverse alpha-blend of the known bottom-right sparkle with a mask fallback via Workers AI inpainting | 0-1 | live, "works on the standard sparkle only"
- /tools/synthid-remover: existing BeverlyFlow pipeline, strengths low/medium/high/x_high | 3 | live (existing), no 100% claims
- /tools/ai-detection-cleaner: pixel pass (resample, grain, frequency shaping, re-encode); Strong/Quality | 3-6 | live, "reduces signals, no guarantee"
- /tools/ai-image-scan: C2PA/IPTC/XMP provenance check + heuristic score (Workers AI classifier); state clearly it cannot read SynthID | 0-1 | live as "provenance and heuristic scan"
- /tools/image-resizer-converter: PNG/JPG/WEBP convert, resize, 1024px/2MP downscale, compress | 0-1 | live
- /tools/quality-report: real PSNR/SSIM between original and result, side-by-side slider | 0 | live
- /tools/batch (ZIP up to 10) | per image | live or "coming soon"
- /tools/video-watermark-remover | | coming soon (not faked)
All tools: SEO route + long-form copy + FAQ schema, credit cost shown before running, history in dashboard, /api/v1/<tool>, MCP tool, 15 MB cap, PNG/JPG/WEBP.
