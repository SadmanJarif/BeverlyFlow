import { useState } from "react";
import { Link } from "react-router-dom";
import { BRAND } from "../../shared/config";
import { SEO_PAGES } from "../../shared/seo";
import { SeoHead } from "../components/SeoHead";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { useAuth } from "../lib/auth-context";

function LegalShell({
  title,
  description,
  path,
  children,
}: {
  title: string;
  description: string;
  path: string;
  children: React.ReactNode;
}) {
  const seo = SEO_PAGES[path];
  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead
        title={seo?.title ?? `${title} | ${BRAND.name}`}
        description={seo?.description ?? description}
        path={path}
        seoConfig={seo}
      />
      <div className="mx-auto max-w-[780px] px-5 pt-14 pb-20">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#a78bfa]">
          Legal &amp; Policies
        </span>
        <h1 className="bf-title mt-2 text-left text-white">{title}</h1>
        <p className="mt-2 text-[13px] text-slate-400">
          Last updated: December 5, 2026 · {BRAND.domain} · Not affiliated with Google, Meta,
          ByteDance, or OpenAI.
        </p>
        <div className="bf-card mt-8 p-6 sm:p-9 space-y-5 text-[15px] leading-[1.75] text-slate-300 [&_h2]:pt-3 [&_h2]:text-[18px] [&_h2]:font-semibold [&_h2]:text-white [&_strong]:text-white [&_a]:text-[#c4b5fd] [&_code]:rounded [&_code]:bg-[#6c47ff]/25 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[#e9d5ff]">
          {children}
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <LegalShell
      title="Terms of Service"
      description="Terms of Service for BeverlyFlow image cleaning, API, MCP server, and credit plans."
      path="/terms"
    >
      <p>
        By accessing or using <strong>{BRAND.name}</strong> ({BRAND.domain}), including our web application, REST API (<code>/api/v1</code>), and MCP server (<code>/api/mcp</code>), you agree to these Terms of Service.
      </p>
      <h2>1. Ownership &amp; Lawful Use</h2>
      <p>
        You represent and warrant that you own or hold all necessary rights and permissions for every file or text you process through {BRAND.name}. You retain full ownership of your inputs and outputs. You may not use {BRAND.name} for fraud, impersonation, non-consensual intimate imagery, copyright infringement, or evading legally mandated disclosures.
      </p>
      <h2>2. Honest Service Capabilities</h2>
      <p>
        Browser-side metadata stripping removes embedded C2PA, XMP, EXIF, and PNG metadata chunks directly on your device. Server-side cleaning uses mask-respecting corner logo removal and Cloudflare Workers AI diffusion regeneration. <em>{BRAND.honestDisclaimer}</em>
      </p>
      <h2>3. Accounts, Credits &amp; API Keys</h2>
      <p>
        New accounts receive 3 free credits with no payment method required. Paid plans and $1 one-day trials are billed in cryptocurrency via NOWPayments. Keep your personal <code>bf_</code> API keys confidential; you are responsible for activity authenticated with your keys.
      </p>
      <h2>4. Suspension</h2>
      <p>
        We may rate-limit, suspend, or terminate accounts that abuse free quotas, attempt to bypass security controls, or violate these Terms.
      </p>
      <h2>5. Contact</h2>
      <p>
        Questions regarding these Terms can be sent to{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#6c47ff] hover:underline">
          {BRAND.supportEmail}
        </a>
        .
      </p>
    </LegalShell>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      description="How BeverlyFlow handles uploaded files, local browser scans, private storage, and retention."
      path="/privacy-policy"
    >
      <p>
        <strong>{BRAND.name}</strong> runs on Cloudflare&apos;s global edge network and is designed for minimal data retention.
      </p>
      <h2>1. Local Browser Scanning &amp; Metadata Stripping</h2>
      <p>
        Initial credential inspection (C2PA, XMP, EXIF, and corner sparkle checks) and free metadata stripping execute locally inside your browser. Files processed locally are not uploaded to our servers.
      </p>
      <h2>2. Private Server Storage &amp; Automatic Deletion</h2>
      <p>
        Files submitted for server-side cleaning, REST API jobs, or MCP tool calls are stored privately (never publicly listed) and accessed only via short-lived signed URLs. Website job files auto-delete after 24 hours via an hourly Cloudflare Cron Trigger; API/MCP results auto-delete after 7 days.
      </p>
      <h2>3. Account, Billing &amp; Security Data</h2>
      <p>
        We store your email address, hashed API keys (SHA-256), session records, credit ledger, payment references, and job metadata in Cloudflare D1. Cryptocurrency payments are processed by NOWPayments; we do not store private wallet keys or card numbers.
      </p>
      <h2>4. Account Deletion</h2>
      <p>
        You may permanently delete your account, active API keys, and stored job artifacts at any time from your{" "}
        <Link to="/dashboard" className="text-[#6c47ff] hover:underline">
          Account page
        </Link>{" "}
        or by emailing{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#6c47ff] hover:underline">
          {BRAND.supportEmail}
        </a>
        .
      </p>
    </LegalShell>
  );
}

export function RefundPage() {
  return (
    <LegalShell
      title="Refund Policy"
      description="Automatic credit refunds for failed jobs and eligibility for plan and trial refunds."
      path="/refund-policy"
    >
      <h2>1. Automatic Refunds for Failed Jobs</h2>
      <p>
        If any website, REST API, or MCP cleaning job fails due to a server or upstream model error, {BRAND.name} automatically refunds the deducted credits to your account ledger.
      </p>
      <h2>2. Plan &amp; Trial Refund Requests</h2>
      <p>
        You may request a refund within <strong>3 days</strong> of a plan or $1 trial payment if you have not substantially consumed the granted credits. Email{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#6c47ff] hover:underline">
          {BRAND.supportEmail}
        </a>{" "}
        with your account email and NOWPayments order ID.
      </p>
      <h2>3. Cryptocurrency Settlement Note</h2>
      <p>
        Approved refunds for cryptocurrency payments are issued in the USD-equivalent value at the time of settlement, minus non-recoverable network gas fees where applicable.
      </p>
    </LegalShell>
  );
}

export function CancellationPage() {
  return (
    <LegalShell
      title="Cancellation Policy"
      description="How BeverlyFlow trials and monthly/yearly billing cycles can be canceled anytime."
      path="/cancellation-policy"
    >
      <h2>1. Cancel Anytime</h2>
      <p>
        Because {BRAND.name} processes plan billing via explicit NOWPayments cryptocurrency invoices, we never auto-debit a card or bank account without your approval. You can stop renewing at any time without penalty.
      </p>
      <h2>2. $1 One-Day Trials</h2>
      <p>
        A $1 trial grants immediate plan access and credits for 24 hours. If you choose not to continue to a full monthly or yearly cycle, simply do not pay a renewal invoice—your account reverts automatically without recurring charges.
      </p>
      <h2>3. Account Closure</h2>
      <p>
        You can delete your account and revoke all API keys immediately from{" "}
        <Link to="/dashboard" className="text-[#6c47ff] hover:underline">
          Account settings
        </Link>
        , or contact{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#6c47ff] hover:underline">
          {BRAND.supportEmail}
        </a>
        .
      </p>
    </LegalShell>
  );
}

export function FulfillmentPage() {
  return (
    <LegalShell
      title="Fulfillment Policy"
      description="Instant digital delivery of BeverlyFlow credits, API access, and plan trials."
      path="/fulfillment-policy"
    >
      <h2>1. Instant Digital Delivery</h2>
      <p>
        {BRAND.name} is a 100% digital software service. Credits, plan upgrades, and API/MCP access are fulfilled automatically as soon as NOWPayments confirms your cryptocurrency payment via our verified HMAC-SHA512 IPN webhook.
      </p>
      <h2>2. Confirmation Timing</h2>
      <p>
        Most transactions confirm within 1–10 minutes depending on the selected blockchain network. Refresh your{" "}
        <Link to="/dashboard" className="text-[#6c47ff] hover:underline">
          Account page
        </Link>{" "}
        to see your updated credit balance.
      </p>
      <h2>3. Missing Credits Support</h2>
      <p>
        If your transaction is confirmed on-chain and credits have not appeared after 15 minutes, email{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#6c47ff] hover:underline">
          {BRAND.supportEmail}
        </a>{" "}
        with your order ID and transaction hash.
      </p>
    </LegalShell>
  );
}

export function ContactPage() {
  const { me } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          body,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not send message.");
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <LegalShell
      title="Contact BeverlyFlow"
      description="Reach BeverlyFlow support for billing, API/MCP questions, or account requests."
      path="/contact"
    >
      <p>
        Send us a message below or email{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-[#6c47ff] hover:underline">
          {BRAND.supportEmail}
        </a>{" "}
        directly. Include your account email (and NOWPayments order ID for billing inquiries).
      </p>

      {sent ? (
        <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/60 p-5 text-[14px] text-emerald-200">
          Thanks! Your message has been received. We&apos;ll reply by email soon.
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4 rounded-2xl border border-white/10 bg-black/45 p-5 sm:p-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-white">Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-1 h-10 w-full rounded-[10px] border border-white/15 bg-black/60 px-3 text-[14px] text-white placeholder:text-slate-500 focus:border-[#a78bfa] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-white">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 h-10 w-full rounded-[10px] border border-white/15 bg-black/60 px-3 text-[14px] text-white placeholder:text-slate-500 focus:border-[#a78bfa] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12.5px] font-semibold text-white">Subject</label>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Billing, API/MCP, or support question"
              className="mt-1 h-10 w-full rounded-[10px] border border-white/15 bg-black/60 px-3 text-[14px] text-white placeholder:text-slate-500 focus:border-[#a78bfa] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-semibold text-white">Message</label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="How can we help?"
              className="mt-1 w-full rounded-[10px] border border-white/15 bg-black/60 p-3 text-[14px] text-white placeholder:text-slate-500 focus:border-[#a78bfa] focus:outline-none"
            />
          </div>
          {me?.turnstileSiteKey && (
            <TurnstileWidget siteKey={me.turnstileSiteKey} onToken={setTurnstileToken} />
          )}
          {error && (
            <div className="rounded-[10px] border border-rose-400/35 bg-rose-950/60 px-3.5 py-2 text-[13px] text-rose-200">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="btn-gradient inline-flex h-11 items-center justify-center rounded-[10px] px-6 text-[14px] font-semibold text-white disabled:opacity-60 cursor-pointer"
          >
            {busy ? "Sending..." : "Send message"}
          </button>
        </form>
      )}
    </LegalShell>
  );
}
