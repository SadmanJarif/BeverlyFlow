import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Bitcoin, Check, CreditCard, Loader2, Mail, Sparkles } from "lucide-react";
import { CREDIT_COSTS, PRICING_PACKS, type PackId } from "../../shared/config";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";

export function PricingPage() {
  const { me } = useAuth();
  const paymentsEnabled = Boolean(me?.paymentsEnabled);

  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistStatus, setWaitlistStatus] = useState<string | null>(null);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [waitlistBusy, setWaitlistBusy] = useState(false);

  const [checkoutBusy, setCheckoutBusy] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistBusy(true);
    setWaitlistError(null);
    setWaitlistStatus(null);
    try {
      const res = await api.joinWaitlist(waitlistEmail);
      setWaitlistStatus(res.message);
      setWaitlistEmail("");
    } catch (err) {
      setWaitlistError(err instanceof Error ? err.message : "Could not join waitlist.");
    } finally {
      setWaitlistBusy(false);
    }
  };

  const handleCheckout = async (packId: PackId, provider: "creem" | "nowpayments") => {
    setCheckoutBusy(`${packId}:${provider}`);
    setCheckoutError(null);
    try {
      const res =
        provider === "creem"
          ? await api.startCreemCheckout(packId)
          : await api.startNowPaymentsCheckout(packId);
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout could not be started.");
      setCheckoutBusy(null);
    }
  };

  return (
    <div className="bf-hero-radial">
      <SeoHead
        title="Pricing & Credit Packs — BeverlyFlow"
        description="Transparent pay-as-you-go credit packs that never expire, plus a Creator Monthly plan. Start with 5 free credits and +1 free daily refill."
        path="/pricing"
      />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Pay only for what you clean
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">
            Every account starts with <strong className="text-white">5 free credits</strong> plus{" "}
            <strong className="text-white">+1 free daily refill</strong>. Metadata stripping is
            always 0 credits. One-time credit packs never expire.
          </p>
        </div>

        {/* Waitlist banner when PAYMENTS_ENABLED=false */}
        {!paymentsEnabled && (
          <Card className="mt-8 max-w-2xl mx-auto border-blue-500/30 bg-blue-950/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Badge className="mb-2">Payments Coming Soon</Badge>
                <h2 className="text-lg font-semibold text-white">
                  Join the waitlist for Credit Packs &amp; Batch Queue
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                  Paid checkout (Creem + NOWPayments crypto) is currently paused during early
                  access. Drop your email and we&apos;ll notify you the moment packs open.
                </p>
              </div>
            </div>
            <form onSubmit={handleJoinWaitlist} className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <Input
                type="email"
                required
                placeholder="you@domain.com"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
              />
              <Button type="submit" disabled={waitlistBusy} className="shrink-0">
                {waitlistBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                Join Waitlist
              </Button>
            </form>
            {waitlistStatus && (
              <p className="mt-2.5 text-xs text-emerald-400">{waitlistStatus}</p>
            )}
            {waitlistError && <p className="mt-2.5 text-xs text-red-400">{waitlistError}</p>}
          </Card>
        )}

        {checkoutError && (
          <div className="mt-6 max-w-2xl mx-auto rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
            {checkoutError}
          </div>
        )}

        {/* Pricing Cards */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRICING_PACKS.map((pack) => (
            <Card
              key={pack.id}
              className={`flex flex-col justify-between ${
                pack.id === "pro" ? "border-blue-500/45" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-white">{pack.name}</h3>
                  {pack.badge && <Badge>{pack.badge}</Badge>}
                </div>

                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">
                    ${pack.priceUsd.toFixed(2)}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {pack.billing === "monthly" ? "/ month" : "USD"}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#3B82F6]">
                  {pack.credits} credits {pack.neverExpires ? "· never expire" : "/ month"}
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

              <div className="mt-6 space-y-2">
                {!paymentsEnabled ? (
                  <Button variant="secondary" className="w-full" disabled>
                    Coming Soon — Join Waitlist Above
                  </Button>
                ) : !me?.authenticated ? (
                  <Button className="w-full" asChild>
                    <Link to="/login">Sign in to Purchase</Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      className="w-full"
                      disabled={checkoutBusy !== null}
                      onClick={() => void handleCheckout(pack.id, "creem")}
                    >
                      {checkoutBusy === `${pack.id}:creem` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CreditCard className="h-4 w-4" />
                      )}
                      {pack.billing === "monthly" ? "Subscribe via Creem" : "Pay with Card (Creem)"}
                    </Button>
                    {pack.billing === "one_time" && (
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={checkoutBusy !== null}
                        onClick={() => void handleCheckout(pack.id, "nowpayments")}
                      >
                        {checkoutBusy === `${pack.id}:nowpayments` ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Bitcoin className="h-4 w-4 text-amber-400" />
                        )}
                        Pay with Crypto
                      </Button>
                    )}
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Credit Cost Breakdown */}
        <Card className="mt-10 max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-[#3B82F6]" />
            <h3 className="text-base font-semibold text-white">Credit Cost Table</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="rounded-xl bg-zinc-950 p-3 border border-white/8">
              <p className="text-zinc-400">Metadata Strip</p>
              <p className="mt-1 text-lg font-bold text-emerald-400">{CREDIT_COSTS.metadata} cr</p>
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
        </Card>
      </section>
    </div>
  );
}
