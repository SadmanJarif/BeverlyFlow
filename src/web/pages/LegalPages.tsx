import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Check, Loader2, Mail, Send } from "lucide-react";
import { BRAND } from "../../shared/config";
import { SeoHead } from "../components/SeoHead";

const EFFECTIVE_DATE = "December 6, 2026";
const OPERATOR_NAME = "HeyDots";
const OWNER_NAME = "Sadman Mubassir Jarif";
const CONTACT_EMAIL = "sadmanmubassir@gmail.com";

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
  return (
    <div className="bg-transparent text-[#edf0f5]">
      <SeoHead title={`${title} — ${BRAND.name}`} description={description} path={path} />
      <div className="mx-auto max-w-3xl px-5 pt-12 pb-24">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
          Legal · {BRAND.name}
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-xs text-slate-300">
          Effective Date: {EFFECTIVE_DATE} · Operated by {OPERATOR_NAME} ({OWNER_NAME}, Bangladesh)
        </p>
        <article className="bf-card mt-8 p-6 sm:p-9 space-y-5 text-[15px] leading-[1.78] text-slate-200 [&_h2]:pt-4 [&_h2]:text-[19px] [&_h2]:font-bold [&_h2]:text-white [&_h3]:pt-2 [&_h3]:text-[16px] [&_h3]:font-semibold [&_h3]:text-white [&_strong]:text-white [&_a]:text-[#c4b5fd] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_code]:rounded [&_code]:bg-[#6c47ff]/25 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[#e9d5ff]">
          {children}
        </article>
        <nav
          aria-label="Legal navigation"
          className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300"
        >
          <Link to="/terms" className="hover:text-white underline">Terms</Link>
          <Link to="/privacy" className="hover:text-white underline">Privacy</Link>
          <Link to="/refund-policy" className="hover:text-white underline">Refund Policy</Link>
          <Link to="/fulfillment-policy" className="hover:text-white underline">Fulfillment</Link>
          <Link to="/cookie-policy" className="hover:text-white underline">Cookies</Link>
          <Link to="/acceptable-use" className="hover:text-white underline">Acceptable Use</Link>
          <Link to="/dmca" className="hover:text-white underline">DMCA</Link>
          <Link to="/disclaimer" className="hover:text-white underline">Disclaimer</Link>
          <Link to="/about" className="hover:text-white underline">About</Link>
          <Link to="/contact" className="hover:text-white underline">Contact</Link>
        </nav>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <LegalShell
      title="Terms of Service"
      description="Terms of Service governing accounts, prepaid credits, NOWPayments crypto billing, user ownership, and acceptable use of BeverlyFlow."
      path="/terms"
    >
      <p>
        Welcome to <strong>{BRAND.name}</strong> ({BRAND.url}), a digital image utility and developer
        API operated by <strong>{OPERATOR_NAME}</strong>, owned by <strong>{OWNER_NAME}</strong>{" "}
        (Bangladesh). By creating an account, accessing the website, or calling our REST API or MCP
        server, you agree to these Terms of Service and our{" "}
        <Link to="/acceptable-use">Acceptable Use Policy</Link>.
      </p>

      <h2>1. Accounts &amp; Eligibility</h2>
      <p>
        You must be at least 13 years old (or 16 years old in the European Economic Area) to create
        an account. You are responsible for safeguarding your login credentials and any{" "}
        <code>bf_</code> API keys issued under your account. Promptly notify{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> if you suspect unauthorized access.
      </p>

      <h2>2. Plans, Prepaid Periods &amp; Credits</h2>
      <p>
        New accounts receive 3 free starter credits plus browser-local C2PA/EXIF metadata inspection
        and stripping. Paid plans (Starter, Grow, Scale, Pro) and one-time credit packs operate as{" "}
        <strong>prepaid periods</strong> settled via <strong>NOWPayments</strong> cryptocurrency
        checkout. A confirmed payment activates or extends your prepaid period and credits your
        account ledger immediately. Because crypto transfers are one-off payments, plans do not
        auto-debit without your action; you may renew manually, cancel at period end, or switch
        plans anytime inside <Link to="/dashboard/billing">Billing</Link>.
      </p>

      <h2>3. User Content Ownership &amp; Limited Processing License</h2>
      <p>
        <strong>You retain 100% ownership and copyright</strong> of every file you upload, process,
        or export. You grant {OPERATOR_NAME} only a temporary, non-exclusive, revocable license to
        store, transform, and deliver your file back to you for the sole purpose of fulfilling your
        requested job. We never sell your images or use them to train AI models.
      </p>

      <h2>4. Prohibited Uses</h2>
      <p>
        You may only process images, text, or media that you own or have legal permission to edit.
        Removing watermarks to infringe copyright, pass off synthetic media deceptively, create
        disinformation, impersonate individuals, harass others, or process unlawful content is
        strictly prohibited under our <Link to="/acceptable-use">Acceptable Use Policy</Link>.
      </p>

      <h2>5. Intellectual Property</h2>
      <p>
        All BeverlyFlow branding, interface code, API specifications, documentation, and underlying
        software remain the exclusive property of {OPERATOR_NAME} ({OWNER_NAME}).
      </p>

      <h2>6. Disclaimers &amp; Limitation of Liability</h2>
      <p>
        BeverlyFlow is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties
        of merchantability, fitness for a particular purpose, or guaranteed outcomes against
        third-party AI detection systems. To the maximum extent permitted by law, {OPERATOR_NAME}&apos;s
        aggregate liability arising out of or relating to the service will not exceed the total fees
        you paid to BeverlyFlow during the three (3) months preceding the claim.
      </p>

      <h2>7. Termination</h2>
      <p>
        You may cancel your plan or delete your account at any time. We may suspend or terminate
        accounts that violate these Terms, abuse API rate limits, or engage in fraud or copyright
        infringement.
      </p>

      <h2>8. Governing Law &amp; Changes</h2>
      <p>
        These Terms are governed by the laws of <strong>Bangladesh</strong>, without regard to
        conflict-of-law principles. We may update these Terms periodically; material changes will be
        reflected by an updated effective date at the top of this page.
      </p>

      <h2>9. Contact</h2>
      <p>
        Questions regarding these Terms may be directed to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalShell>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      description="How BeverlyFlow collects, processes, retains, and protects your account data and uploaded files."
      path="/privacy"
    >
      <p>
        <strong>{BRAND.name}</strong> (operated by <strong>{OPERATOR_NAME}</strong>, owner{" "}
        <strong>{OWNER_NAME}</strong>, Bangladesh) is designed around minimal data collection and
        short file retention. This Privacy Policy explains what we collect, how your files are
        processed, and the rights available to you.
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>
          <strong>Account Data:</strong> Name, email address, hashed password (or Google OAuth
          identifier), and authentication session cookies.
        </li>
        <li>
          <strong>Uploaded Files:</strong> Browser-local metadata scans and C2PA stripping run
          entirely inside your browser without uploading files. Server-side cleaning jobs upload
          your image temporarily to Cloudflare Workers / private storage solely to process your job.
        </li>
        <li>
          <strong>Billing &amp; Payment Status:</strong> Plan tier, credit ledger entries, invoice
          numbers, and NOWPayments transaction statuses. We never collect or store credit card
          numbers or private crypto wallet keys.
        </li>
        <li>
          <strong>Operational &amp; Security Logs:</strong> IP address for rate-limiting and abuse
          prevention, API key prefixes (SHA-256 hashed), and essential cookies.
        </li>
      </ul>

      <h2>2. How Images Are Processed &amp; 24-Hour Auto-Deletion</h2>
      <p>
        Server-side image passes are processed via <strong>Cloudflare Workers</strong> and{" "}
        <strong>Cloudflare Workers AI</strong>. Uploaded inputs and cleaned outputs are stored
        privately behind time-limited signed URLs and are{" "}
        <strong>automatically deleted within 24 hours</strong> by our hourly cleanup worker (or
        immediately when you click Delete in your dashboard).{" "}
        <strong>We never use your images to train AI models.</strong>
      </p>

      <h2>3. Sub-Processors</h2>
      <ul>
        <li>
          <strong>Cloudflare, Inc.</strong> — Edge hosting, D1 database, Workers AI inference, and
          temporary private file storage.
        </li>
        <li>
          <strong>NOWPayments</strong> — Cryptocurrency invoice creation and HMAC-SHA512 IPN
          settlement notifications.
        </li>
        <li>
          <strong>Google LLC</strong> — Optional Google OAuth sign-in.
        </li>
        <li>
          <strong>Resend</strong> — Optional transactional email delivery (verification codes and
          renewal notices when configured).
        </li>
      </ul>

      <h2>4. Retention &amp; Your Rights (GDPR / CCPA)</h2>
      <p>
        Account records and billing invoices are retained while your account is active and as
        required for tax and accounting compliance. Regardless of where you reside (including the EU,
        UK, and California), you have the right to access, correct, export, or delete your personal
        data. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> to exercise any privacy
        right; we respond within 30 days.
      </p>

      <h2>5. Children&apos;s Privacy</h2>
      <p>
        BeverlyFlow is not intended for children under 13 years of age (or under 16 in the EU/EEA).
        We do not knowingly collect personal information from children. If you believe a minor has
        created an account, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> for
        immediate removal.
      </p>
    </LegalShell>
  );
}

export function PrivacyPolicyRedirect() {
  return <Navigate to="/privacy" replace />;
}

export function RefundPage() {
  return (
    <LegalShell
      title="Refund & Cancellation Policy"
      description="BeverlyFlow's 7-day unused-credits refund policy, crypto refund handling, and prepaid plan cancellation rules."
      path="/refund-policy"
    >
      <p>
        BeverlyFlow sells digital credits and prepaid plan periods settled via NOWPayments
        cryptocurrency checkout. We keep our refund and cancellation rules clear and fair.
      </p>

      <h2>1. 7-Day Refund Window on Unused Credits</h2>
      <p>
        <strong>Unused credits are refundable within 7 days of purchase.</strong> If you purchased a
        plan or top-up pack and have not spent the credits granted by that payment, contact us
        within 7 calendar days for a refund review.
      </p>

      <h2>2. Used Credits &amp; Technical Failures</h2>
      <p>
        Once credits have been consumed on completed AI inference jobs, they are non-refundable
        because third-party GPU compute has already been incurred. However, if a job fails due to a
        technical error on our side, credits are{" "}
        <strong>automatically refunded to your balance</strong>. If a billing or technical failure
        was not automatically credited, email us and we will restore the credits or issue a refund.
      </p>

      <h2>3. Cryptocurrency Refund Method</h2>
      <p>
        Because NOWPayments settles on-chain crypto transactions, approved refunds are returned to
        your original wallet address (or an equivalent USDT/USDC address you confirm via your
        account email), <strong>minus standard blockchain network gas fees</strong>.
      </p>

      <h2>4. Prepaid Plan Cancellation</h2>
      <p>
        You can cancel your active plan anytime from{" "}
        <Link to="/dashboard/billing">Dashboard → Billing</Link>. Canceling sets{" "}
        <code>cancel_at_period_end = true</code>: you retain full access and remaining credits until
        the end of your current prepaid period, and you can resume your plan anytime prior to
        expiry.
      </p>

      <h2>5. How to Request a Refund</h2>
      <ol>
        <li>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the email address on
          your BeverlyFlow account.
        </li>
        <li>Include your invoice number (e.g. <code>BF-2026...</code>) and NOWPayments reference.</li>
        <li>Provide the wallet address and network for crypto return if requesting a wallet refund.</li>
      </ol>
      <p>We review all refund requests within 2 business days.</p>
    </LegalShell>
  );
}

export function RefundRedirect() {
  return <Navigate to="/refund-policy" replace />;
}

export function CancellationPage() {
  return <Navigate to="/refund-policy" replace />;
}

export function FulfillmentPage() {
  return (
    <LegalShell
      title="Fulfillment Policy"
      description="Digital delivery timing for BeverlyFlow credits, prepaid plans, API keys, and cleaned image exports."
      path="/fulfillment-policy"
    >
      <p>
        All BeverlyFlow plans, credit packs, API access, and cleaned media downloads are delivered
        100% digitally—no physical goods are shipped.
      </p>
      <h2>1. Instant Credit &amp; Plan Delivery</h2>
      <p>
        Once NOWPayments broadcasts a confirmed or finished status to our HMAC-SHA512 verified IPN
        webhook, credits and your prepaid plan period are applied automatically to your account
        (typically within 1–5 minutes depending on blockchain confirmation speed).
      </p>
      <h2>2. Output Delivery &amp; 24-Hour Download Window</h2>
      <p>
        Browser-local metadata stripping exports instantaneously on your device. Server-side image
        cleaning outputs are available immediately in the workspace and in{" "}
        <Link to="/dashboard/jobs">Dashboard → Jobs</Link> for 24 hours before automatic deletion.
      </p>
      <h2>3. Delayed Settlement Support</h2>
      <p>
        If your crypto transfer has confirmed on-chain but your balance has not updated within 30
        minutes, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your invoice ID
        for manual verification.
      </p>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell
      title="Cookie Policy"
      description="How BeverlyFlow uses essential authentication cookies and local storage preferences."
      path="/cookie-policy"
    >
      <p>
        BeverlyFlow uses minimal cookies and browser local storage to keep your account secure and
        remember interface preferences. We do not run invasive third-party advertising trackers.
      </p>
      <h2>1. Essential &amp; Authentication Cookies</h2>
      <p>
        Better Auth sets an HTTP-only, Secure session cookie when you sign in so you stay logged in
        across page loads and API calls. Disabling essential cookies will prevent signing in.
      </p>
      <h2>2. Functional Preferences</h2>
      <p>
        We store lightweight keys in browser <code>localStorage</code> to remember whether you
        dismissed the quick-start tip or accepted this cookie notice.
      </p>
      <h2>3. Controlling Cookies</h2>
      <p>
        You can clear or block cookies at any time through your browser settings (Chrome, Safari,
        Firefox, Edge). For privacy questions, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalShell>
  );
}

export function AcceptableUsePage() {
  return (
    <LegalShell
      title="Acceptable Use Policy"
      description="Responsible-use rules for processing images, metadata, and media on BeverlyFlow."
      path="/acceptable-use"
    >
      <p>
        BeverlyFlow is built for legitimate metadata hygiene, privacy protection, and cleaning
        creative assets you own or are licensed to modify. By using BeverlyFlow, you agree to abide
        by the following rules.
      </p>
      <h2>1. Ownership &amp; Rights Required</h2>
      <p>
        You may only upload and process images, text, or future video files that{" "}
        <strong>you created, own, or hold explicit legal permission to edit</strong>.
      </p>
      <h2>2. Strictly Prohibited Conduct</h2>
      <ul>
        <li>
          Removing watermarks, credits, or provenance data from copyrighted stock photos, artwork,
          or third-party media without authorization.
        </li>
        <li>
          Passing off synthetic or AI-generated content deceptively in journalism, legal evidence,
          financial documents, or regulated contexts where disclosure is required by law or platform
          policy.
        </li>
        <li>
          Creating or distributing disinformation, deepfake impersonation, harassment, non-consensual
          intimate imagery, or any illegal content.
        </li>
        <li>
          Circumventing rate limits, scraping endpoints, probing admin routes, or automating abuse.
        </li>
      </ul>
      <h2>3. Enforcement</h2>
      <p>
        Violations of this Acceptable Use Policy result in immediate account suspension or permanent
        termination without refund. Report abuse to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalShell>
  );
}

export function DmcaPage() {
  return (
    <LegalShell
      title="DMCA & Copyright Policy"
      description="How copyright holders can submit a DMCA takedown notice or counter-notice to BeverlyFlow."
      path="/dmca"
    >
      <p>
        {OPERATOR_NAME} respects intellectual property rights and complies with the Digital
        Millennium Copyright Act (DMCA) and applicable international copyright laws. Note that
        user-uploaded files are private and automatically deleted within 24 hours; we do not host
        public galleries of user uploads.
      </p>
      <h2>1. Submitting a DMCA Takedown Notice</h2>
      <p>
        Send a written notice to our designated copyright contact at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> containing:
      </p>
      <ol>
        <li>Your physical or electronic signature and full contact details.</li>
        <li>Identification of the copyrighted work claimed to have been infringed.</li>
        <li>Specific URLs or identifiers of the material you believe is infringing.</li>
        <li>
          A statement of good-faith belief that the disputed use is not authorized by the copyright
          owner, its agent, or the law.
        </li>
        <li>
          A statement under penalty of perjury that the information is accurate and you are
          authorized to act on behalf of the copyright owner.
        </li>
      </ol>
      <h2>2. Counter-Notice Procedure</h2>
      <p>
        If your account or material was removed by mistake, you may send a written counter-notice to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> identifying the material, stating
        under penalty of perjury that removal was a mistake, and providing your consent to
        jurisdiction.
      </p>
    </LegalShell>
  );
}

export function DisclaimerPage() {
  return (
    <LegalShell
      title="Disclaimer"
      description="Important technical and legal disclaimers regarding BeverlyFlow watermark removal and metadata tools."
      path="/disclaimer"
    >
      <h2>1. No Guarantee of Third-Party Detection Outcomes</h2>
      <p>
        AI provenance standards (such as C2PA), invisible watermarking algorithms (such as Google
        SynthID), and platform-side classifiers evolve continuously. While BeverlyFlow removes
        embedded metadata headers cleanly in your browser and applies controlled pixel-level
        cleaning passes, <strong>we do not guarantee 100% undetectability</strong> or specific
        outcomes on any third-party social network, marketplace, or automated detector.
      </p>
      <h2>2. Not Legal Advice</h2>
      <p>
        Guides, blog articles, and tool descriptions on BeverlyFlow are provided for general
        informational purposes only and do not constitute legal advice. You are solely responsible
        for complying with copyright laws, platform disclosure policies, and local regulations.
      </p>
      <h2>3. Service Availability</h2>
      <p>
        Features labeled &ldquo;Coming soon&rdquo; are in active
        development and are not part of current live service commitments.
      </p>
    </LegalShell>
  );
}

export function AboutPage() {
  return (
    <LegalShell
      title="About BeverlyFlow"
      description="BeverlyFlow is a metadata inspector and privacy cleaner by HeyDots (Bangladesh): check C2PA, XMP and EXIF in your own files free in your browser, clean before sharing."
      path="/about"
    >
      <p>
        <strong>BeverlyFlow</strong> helps creators, photographers and teams see exactly what
        metadata their own images and videos carry — C2PA Content Credentials, XMP packets, EXIF
        headers and GPS location — and remove private metadata before sharing. Scanning runs
        locally in your browser; cleaning is credit-based with honest limits.
      </p>
      <h2>Who operates BeverlyFlow?</h2>
      <p>
        BeverlyFlow is operated by <strong>{OPERATOR_NAME}</strong> ({OWNER_NAME}, Bangladesh).
        Support is at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or via the{" "}
        <Link to="/contact">contact page</Link>; billing questions should include your account
        email and transaction ID.
      </p>
      <h2>What does BeverlyFlow do, exactly?</h2>
      <p>
        It inspects your own files for C2PA, XMP and EXIF metadata in the browser for free, strips
        private metadata before sharing, and offers credit-based cleaning tools, a REST API and an
        MCP server. Use it only for media you own or have permission to edit; AI disclosure duties
        still apply.
      </p>
      <h2>How much does it cost?</h2>
      <p>
        Every new account gets 3 free credits with no card needed. One-time packs cost $4.90 for 80
        credits, $9.90 for 250, or $19.90 for 600 with no subscription; monthly plans start at $9.
        Payment is by cryptocurrency via NOWPayments. See <Link to="/pricing">pricing</Link>.
      </p>
      <h2>Honest limits</h2>
      <p>
        Metadata stripping removes credentials and headers stored in the file, but invisible
        watermarks and platform classifiers evolve, so no outcome on any third-party platform is
        guaranteed. Keep your original file and follow each platform&rsquo;s AI disclosure rules.
        Start with the free <Link to="/tools/metadata-inspector">metadata inspector</Link>.
      </p>
    </LegalShell>
  );
}

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, body }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Could not send message.");
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setBody("");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not send message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <LegalShell
      title="Contact Support"
      description="Contact BeverlyFlow (HeyDots) for billing, refunds, API/MCP questions, privacy requests, or DMCA notices."
      path="/contact"
    >
      <p>
        Need help with billing, refunds, API integration, or privacy requests? Reach{" "}
        <strong>{OPERATOR_NAME}</strong> directly at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1 font-semibold">
          <Mail className="h-4 w-4" />
          {CONTACT_EMAIL}
        </a>{" "}
        or send a message below.
      </p>

      {sent ? (
        <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-sm text-emerald-100 flex items-center gap-2.5">
          <Check className="h-5 w-5 text-emerald-300 shrink-0" />
          <span>Message received! We typically reply within 1–2 business days.</span>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          {err && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
              {err}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Your name
              </label>
              <input
                id="c-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                placeholder="Alex Rivera"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-semibold text-slate-200 mb-1.5">
                Email address
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div>
            <label htmlFor="c-subject" className="block text-xs font-semibold text-slate-200 mb-1.5">
              Subject
            </label>
            <input
              id="c-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
              placeholder="Billing question, refund request, API help…"
            />
          </div>
          <div>
            <label htmlFor="c-body" className="block text-xs font-semibold text-slate-200 mb-1.5">
              Message
            </label>
            <textarea
              id="c-body"
              required
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 p-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#a78bfa] focus:outline-none"
              placeholder="Tell us how we can help…"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="btn-gradient inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send message
          </button>
        </form>
      )}
    </LegalShell>
  );
}
