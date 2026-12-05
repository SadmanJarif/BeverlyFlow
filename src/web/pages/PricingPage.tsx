import { useState } from "react";
import { Link } from "react-router-dom";
import { Bitcoin, Check, Loader2, Sparkles } from "lucide-react";
import { BRAND, CREDIT_COSTS, PRICING_PACKS, type PackId } from "../../shared/config";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export function PricingPage() {
  const { me } = useAuth();
  const [checkoutBusy, setCheckoutBusy] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const oneTimePacks = PRICING_PACKS.filter((p) => p.billing === "one_time");
  const monthlyPlans = PRICING_PACKS.filter((p) => p.billing === "monthly");

  const handleCryptoCheckout = async (packId: PackId) => {
    setCheckoutBusy(packId);
    setCheckoutError(null);
    try {
      const res = await api.startNowPaymentsCheckout(packId);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Could not start crypto checkout.");
      setCheckoutBusy(null);
    }
  };

  return (
    <div className="bf-hero-radial">
      <SeoHead
        title="Pricing & Crypto Credit Packs — BeverlyFlow"
        description="Free 3 credits on signup. Pay-as-you-go Starter ($4.99), Plus ($14.99), and Max ($49) credit packs that never expire, plus monthly crypto passes via NOWPayments."
        path="/pricing"
      />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Free scan. Pay only for the pixel pass.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">
            Start with <strong className="text-white">3 free credits on signup</strong> (no card
            needed) plus +1 free daily refill. Pay with 150+ cryptocurrencies via NOWPayments with
            instant automatic credit delivery.
          </p>
        </div>

        {checkoutError && (
          <div className="max-w-2xl mx-auto rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
            {checkoutError}
          </div>
        )}

        {/* One-Time Credit Packs (Never Expire) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">One-Time Credit Packs</h2>
              <p className="text-xs text-zinc-400">
                Pay once with crypto. Credits never expire and unlock 10-image batch processing.
              </p>
            </div>
            <Badge variant="success">Live · NOWPayments Crypto</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {oneTimePacks.map((pack) => (
              <Card
                key={pack.id}
                className={`flex flex-col justify-between ${
                  pack.id === "plus" ? "border-blue-500/50" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-white">{pack.name}</h3>
                    {pack.badge && <Badge>{pack.badge}</Badge>}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-white">
                      ${pack.priceUsd.toFixed(2)}
                    </span>
                    <span className="text-xs text-zinc-400">USD · one-time</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#3B82F6]">
                    {pack.credits} credits · never expire
                  </p>
                  <p className="mt-2 text-xs text-zinc-400">{pack.description}</p>

                  <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                    {pack.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  {!me?.authenticated ? (
                    <Button className="w-full" asChild>
                      <Link to="/login?mode=signup">Sign in to Pay with Crypto</Link>
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      disabled={checkoutBusy !== null}
                      onClick={() => void handleCryptoCheckout(pack.id)}
                    >
                      {checkoutBusy === pack.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Bitcoin className="h-4 w-4" />
                      )}
                      Pay with Crypto (${pack.priceUsd.toFixed(2)})
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Monthly Plans (Billed 1 month at a time via crypto invoice; card auto-billing coming soon) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Monthly Plans (1-Month Crypto Pass)</h2>
              <p className="text-xs text-zinc-400">
                Bill one month at a time via NOWPayments crypto invoice—no recurring card lock-in.
                Card subscriptions coming soon.
              </p>
            </div>
            <Badge variant="secondary">1-Month Crypto Invoice Live</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {monthlyPlans.map((plan) => (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between ${
                  plan.id === "pro" ? "border-blue-500/40" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                    {plan.badge && <Badge variant="secondary">{plan.badge}</Badge>}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-white">
                      ${plan.priceUsd.toFixed(0)}
                    </span>
                    <span className="text-xs text-zinc-400">/ month</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#3B82F6]">
                    {plan.credits} credits / month
                  </p>
                  <p className="mt-2 text-xs text-zinc-400">{plan.description}</p>

                  <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  {!me?.authenticated ? (
                    <Button variant="secondary" className="w-full" asChild>
                      <Link to="/login?mode=signup">Sign in to Buy 1-Month Pass</Link>
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      className="w-full"
                      disabled={checkoutBusy !== null}
                      onClick={() => void handleCryptoCheckout(plan.id)}
                    >
                      {checkoutBusy === plan.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Bitcoin className="h-4 w-4 text-amber-400" />
                      )}
                      Pay 1 Month with Crypto (${plan.priceUsd.toFixed(0)})
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Credit Cost Table */}
        <Card className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-[#3B82F6]" />
            <h3 className="text-base font-semibold text-white">Transparent Credit Costs</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="rounded-xl bg-zinc-950 p-3 border border-white/8">
              <p className="text-zinc-400">Scan &amp; Metadata</p>
              <p className="mt-1 text-lg font-bold text-emerald-400">0 cr</p>
            </div>
            <div className="rounded-xl bg-zinc-950 p-3 border border-white/8">
              <p className="text-zinc-400">Visible Logo Remove</p>
              <p className="mt-1 text-lg font-bold text-white">{CREDIT_COSTS.logo_remove} cr</p>
            </div>
            <div className="rounded-xl bg-zinc-950 p-3 border border-white/8">
              <p className="text-zinc-400">Deep Clean</p>
              <p className="mt-1 text-lg font-bold text-white">{CREDIT_COSTS.deep_clean} cr</p>
            </div>
            <div className="rounded-xl bg-zinc-950 p-3 border border-white/8">
              <p className="text-zinc-400">AI Text Rewrite</p>
              <p className="mt-1 text-lg font-bold text-white">
                {CREDIT_COSTS.text_per_500_words} cr / 500w
              </p>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-zinc-500">
            Failed jobs refund credits automatically. {BRAND.honestDisclaimer}
          </p>
        </Card>
      </section>
    </div>
  );
}
