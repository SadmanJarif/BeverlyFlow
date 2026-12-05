# Pricing unification + HeyDots-style nav / footer / cards (clone-ref reference only)

Captured 6 Dec 2026 from https://www.heydots.com (bundles /assets/index-BHTpd7G7.js, /assets/index-0Zgx7XHY.css; Tailwind utility classes read straight from the live DOM). Do NOT copy HeyDots text, logo, Pacifico wordmark or links. Reference only; do not ship this folder or refs/ in public/.

## BeverlyFlow today (main @ 983c312)
- `/pricing` = `src/web/pages/PricingPage.tsx` -> `<PricingSection redirectAfterLogin="/pricing" />` from `src/web/components/ui/pricing-section.tsx` (light #faf9ff band, violet glow, big heading with dashed "content" chip, pill Monthly/Yearly switch with NumberFlow prices + "Save 26%", 3 white cards (popular = violet ring), plan feature icons, "Includes" checklist, "$1 1-day trial" link, Pro row below, TimelineContent blur reveals).
- Landing pricing = hand-written teaser in `src/web/pages/HomePage.tsx` (~lines 517-585, "7. PRICING TEASER"): dark cards from `PLANS.slice(0,3)`, no switch, no Pro, no trial, each button is `<Link to="/pricing">Choose X</Link>` (navigation only, no checkout).
- Checkout lives only in PricingSection.handleCheckout: logged-out -> `navigate('/login?redirect_uri=<redirectAfterLogin>')` (login, not signup, no plan remembered, no auto-resume); logged-in -> `api.startNowPaymentsCheckout(planId, interval, trial)` -> `window.location.href = checkoutUrl`.
- `LoginPage.tsx` safeRedirect only checks `startsWith("/")`, so `//evil.com` passes. Harden it.
- Nav + footer both live in `src/web/components/Layout.tsx` (floating TOP glass pill, 4-column footer).

## HeyDots navigation (two parts)
1. Top bar `header.aph-topbar`: only the centred wordmark, not sticky (flex, justify-center, max-w-[1200px], padding-top clamp(1rem,2.4vh,1.85rem)).
2. Floating DOCK pill, fixed at the BOTTOM centre of the viewport (see heydots-raw/dock-nav.html, refs/heydots-nav-1440.webp):
   `fixed inset-x-0 bottom-4 sm:bottom-5 z-40 flex justify-center px-4 pointer-events-none`; nav = `pointer-events-auto relative flex w-full max-w-[440px] items-center justify-between gap-2 rounded-full border border-white/10 bg-[#0c1018]/80 py-1.5 pl-4 pr-1.5 backdrop-blur-xl shadow-[0_18px_50px_-22px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] md:w-auto md:max-w-none md:gap-1 md:pl-2`.
   Top-edge accent: `span.absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#a78bfa]/80 to-transparent`.
   Links: `h-9 rounded-full px-3.5 text-[13px] text-[#aeb6c4] hover:text-white`. CTA: `h-9 rounded-full bg-[#8b5cf6] px-3.5 text-[13px] font-medium text-white shadow-[0_8px_22px_-10px_rgba(139,92,246,0.9)]` (BeverlyFlow uses its .btn-donate blue gradient instead). Mobile: logo + CTA + 40px round hamburger (aria-expanded, aria-controls, aria-haspopup="dialog").
   Mobile sheet (heydots-raw/mobile-menu.html, refs/heydots-mobile-menu-375.webp): role="dialog" aria-modal, `mb-2.5 rounded-[24px] border border-white/10 bg-[#0c1018]/92 backdrop-blur-xl`, mono "MENU" eyebrow `text-[10px] tracking-[0.18em]`, rows `min-h-[52px] rounded-[16px] gap-3` each with a numbered 32px circle (01..05, bg-white/5, mono 11px), full-width CTA at the bottom in `border-t border-white/[0.06] p-2`, opens upward from the dock.

## HeyDots footer (heydots-raw/footer.html, refs/heydots-footer-1440.webp)
- Wrapper `w-full max-w-[1200px] mx-auto px-4 sm:px-5 pt-4 pb-24 md:pb-28` (bottom padding clears the dock).
- Footer is ONE rounded glass card: `rounded-[24px] sm:rounded-[28px] border border-white/[0.18] bg-[#0b0d14] shadow-[0_30px_90px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden`.
- Layers: 1px top highlight line inset-x-10 (gradient transparent -> white/55 -> rgba(186,230,253,.65) -> white/55 -> transparent); background `radial-gradient(75% 45% at 50% 0%, rgba(255,255,255,.067), transparent 65%), radial-gradient(50% 42% at 88% 100%, rgba(167,139,250,.09), transparent 62%), radial-gradient(50% 42% at 12% 100%, rgba(56,189,248,.08), transparent 62%), linear-gradient(#131622 0%, #0c0e16 52%, #08090e 100%)`; dot grid at the bottom `radial-gradient(rgba(255,255,255,.45) 1px, transparent 1px) 22px 22px`, h-52, opacity-15, mask-image linear-gradient(to top, black .85, transparent).
- Grid `p-6 sm:p-10 lg:p-12 grid lg:grid-cols-12 gap-9 lg:gap-10`: left col-span-5 = wordmark + status pill (`rounded-full bg-white/[0.06] border border-white/[0.12] text-[11px]` with a green glowing dot), tagline `text-[14.5px] text-[#a1aab8] leading-[1.65] max-w-[380px]`, two buttons (solid white `rounded-xl min-h-[42px]` with mail icon; ghost `bg-white/[0.07] border-white/[0.14]` "Book a Call ↗"; both `hover:-translate-y-0.5`). Right col-span-7 = `grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8` link columns; columns 2-3 get `sm:border-l sm:border-white/[0.07] sm:pl-6`.
- Column heading: mono `text-[11px] uppercase tracking-[0.16em] text-[#94a3b8] mb-4`. Links: `min-h-[36px] sm:min-h-[32px] text-[13.5px] text-[#a9b7d0] hover:text-white` with the label `group-hover:translate-x-0.5`; external links get a small blue "↗".
- Giant ghost wordmark below the grid: `clamp(3.2rem,13.5vw,8.25rem)`, `linear-gradient(rgba(255,255,255,.22), rgba(226,232,240,.11) 56%, rgba(255,255,255,.02))` clipped to the text, aria-hidden, select-none.
- Bottom bar `mx-6 sm:mx-10 lg:mx-12 py-4 sm:py-5 border-t border-white/[0.09] text-[12px]`: copyright (#cbd5e1), mono domain chip with glowing sky dot, "Top ↑" button (`rounded-md border-white/[0.14] bg-white/[0.05]`).

## HeyDots cards (heydots-raw/cards-computed.json, refs/heydots-cards-1440.webp)
- Bento `.hm-card`: radius ~18-22px, `border 1px rgba(255,255,255,.11)`, `box-shadow inset 0 1px #ffffff1c, 0 14px 36px #00000085`, `backdrop-filter blur(18px)`, translucent navy gradients (e.g. `linear-gradient(168deg,#10172c,#151b38 46%,#1d1e48 78%,#251f58)`), hover `border-color #a78bfa73` + `box-shadow inset 0 1px #ffffff29, 0 18px 44px #5b3df533, 0 10px 28px #0000009e`, transition .3s cubic-bezier(.22,1,.36,1).
- Service cards: `rounded-[17px] border border-white/[0.08] group-hover:border-white/[0.15] bg-gradient-to-b from-[#121524] via-[#0d101b] to-[#090b13] p-6`.
- Feature cards: `rounded-[18px] border border-white/[0.08] hover:border-[#8b5cf6]/45 bg-gradient-to-b from-[#13141b]/95 via-[#0e0f14]/98 to-[#090a0e]/98 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]`.
- Highlight cards: `linear-gradient(#070814 0%, #1d1654 38%, #5b3df5 78%, #a78bfa 100%)`, `border-[#8b5cf6]/50 hover:border-[#a78bfa]`, `shadow-[0_24px_65px_rgba(109,40,217,0.35)]`, hover `0_28px_75px_rgba(124,58,237,0.48)`, radius 18-22px.
- Type: mono eyebrows (JetBrains Mono) for small caps labels; text #edf0f5 / #aeb5c0 / #858b94. BeverlyFlow: use its own mono stack, not Pacifico.

## Files in this folder
- `BeverlyDock.tsx` - React/Tailwind reference for the BeverlyFlow dock nav + mobile sheet (adapt into Layout.tsx).
- `BeverlyFooter.tsx` - reference footer with BeverlyFlow links (adapt; ridgeline art optional backdrop).
- `bf-card.css` - `.bf-card` utility + hover glow tokens.
- `refs/` - webp screenshots (study only). `bf-*` = BeverlyFlow today at 1440/375.
