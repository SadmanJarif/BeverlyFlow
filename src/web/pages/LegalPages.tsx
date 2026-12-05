import { BRAND } from "../../shared/config";
import { SeoHead } from "../components/SeoHead";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";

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
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14">
      <SeoHead title={`${title} — ${BRAND.name}`} description={description} path={path} />
      <Card className="p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-zinc-300">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{title}</h1>
        <p className="text-xs text-zinc-500">
          Last updated: December 2026 · {BRAND.domain} · Not affiliated with Google or OpenAI
        </p>
        {children}
      </Card>
    </div>
  );
}

export function TermsPage() {
  return (
    <LegalShell
      title="Terms of Service"
      description="BeverlyFlow Terms of Service governing image cleaning, text rewriting, credits, and user obligations."
      path="/terms"
    >
      <p>
        By accessing or using <strong>{BRAND.name}</strong> ({BRAND.domain}), you agree to these
        Terms of Service and our Acceptable Use Policy.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">1. Ownership &amp; Rights</h2>
      <p>
        You represent and warrant that you own or hold all necessary rights and permissions for
        every image or text you upload or process through {BRAND.name}. You retain full ownership of
        your inputs and outputs.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">2. Honest Service Capabilities</h2>
      <p>
        Metadata Strip removes embedded container metadata (C2PA, EXIF, XMP, PNG chunks) in your
        browser. Deep Clean runs a light AI regeneration pass: <em>{BRAND.honestDisclaimer}</em>
      </p>
      <h2 className="text-base font-semibold text-white pt-2">3. Credits &amp; Refunds</h2>
      <p>
        One-time credit packs never expire. Failed processing jobs automatically refund credits to
        your ledger. See our Refund Policy for purchase refund eligibility.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">4. Suspension</h2>
      <p>
        We reserve the right to rate-limit, suspend, or terminate accounts that violate our
        Acceptable Use Policy, abuse free quotas, or attempt to bypass security controls.
      </p>
    </LegalShell>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      description="How BeverlyFlow protects uploaded images with private storage, signed URLs, and 24-hour auto-deletion."
      path="/privacy"
    >
      <p>
        <strong>{BRAND.name}</strong> is built for minimal data retention on Cloudflare&apos;s
        global network.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">1. Browser-Only Metadata Strip</h2>
      <p>
        Free Metadata Strip runs exclusively inside your browser&apos;s HTML5 canvas engine.
        Stripped pixel data is never uploaded to our servers.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">2. Private Storage &amp; 24h Purge</h2>
      <p>
        Server-side AI jobs store files privately (never publicly listed) and serve downloads only
        via short-lived HMAC-signed URLs. An hourly Cloudflare Cron Trigger permanently deletes all
        stored files after 24 hours, and you can purge any job immediately from Dashboard History or
        delete your entire account in Settings.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">3. Account &amp; Billing Data</h2>
      <p>
        We store your email, session tokens, credit ledger, payment records, and 30-day job metadata
        in Cloudflare D1. Crypto payments are processed by NOWPayments.
      </p>
    </LegalShell>
  );
}

export function RefundPage() {
  return (
    <LegalShell
      title="Refund Policy"
      description="BeverlyFlow Refund Policy for failed jobs, credit packs, and crypto payments."
      path="/refund"
    >
      <h2 className="text-base font-semibold text-white">1. Automatic Credit Refunds</h2>
      <p>
        If any paid server-side job (Visible Logo Remove, Deep Clean, or AI Text Rewrite) fails to
        complete, {BRAND.name} automatically refunds the exact credit cost back to your account
        balance immediately.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">2. Unused Credit Packs</h2>
      <p>
        If you purchased a credit pack and have not used any credits from that purchase, contact{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#3B82F6] hover:underline">
          {BRAND.supportEmail}
        </a>{" "}
        within 7 days with your payment ID to request a review. Because blockchain transactions are
        irreversible, approved crypto refunds are issued in USDT/USDC minus network fees.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">3. No Guarantee on Invisible Signals</h2>
      <p>{BRAND.honestDisclaimer} Please test with your 3 free signup credits before purchasing.</p>
    </LegalShell>
  );
}

export function AcceptableUsePage() {
  return (
    <LegalShell
      title="Acceptable Use Policy"
      description="Acceptable Use Policy for BeverlyFlow: content ownership, anti-fraud, no deepfakes, and legal disclosure compliance."
      path="/acceptable-use"
    >
      <p>
        <strong>{BRAND.name}</strong> is intended strictly for legitimate creative workflows,
        privacy hygiene, and post-production on assets you have the legal right to edit.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">Mandatory Requirements</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong>Ownership:</strong> You must own or hold explicit rights/licenses to every image
          and text you submit.
        </li>
        <li>
          <strong>No Fraud or Impersonation:</strong> You may not use {BRAND.name} to fabricate
          evidence, impersonate individuals or organizations, or deceive consumers.
        </li>
        <li>
          <strong>No Harmful Deepfakes:</strong> Non-consensual intimate imagery, CSAM, political
          disinformation deepfakes, and harassment content are strictly prohibited.
        </li>
        <li>
          <strong>Legal Disclosure Compliance:</strong> You may not use {BRAND.name} to evade
          legally mandated AI labeling or disclosure duties in your jurisdiction.
        </li>
      </ul>
      <p>
        Violations may result in immediate account suspension or permanent termination without
        refund.
      </p>
    </LegalShell>
  );
}

export function ContactPage() {
  return (
    <LegalShell
      title="Contact BeverlyFlow"
      description="Reach the BeverlyFlow support, billing, and abuse-reporting team."
      path="/contact"
    >
      <p>
        Need help with credits, crypto invoices, privacy requests, or reporting abuse? Email us
        directly:
      </p>
      <div className="rounded-xl border border-white/10 bg-zinc-950 p-4 space-y-2 text-sm">
        <p>
          <span className="text-zinc-400">Support &amp; Billing:</span>{" "}
          <a href={`mailto:${BRAND.supportEmail}`} className="text-[#3B82F6] hover:underline">
            {BRAND.supportEmail}
          </a>
        </p>
        <p>
          <span className="text-zinc-400">Domain:</span> {BRAND.domain}
        </p>
        <p className="text-xs text-zinc-500">
          Typical response time: within 1 business day. For immediate file deletion, use{" "}
          <strong>Delete</strong> inside Dashboard History.
        </p>
      </div>
    </LegalShell>
  );
}

export function DevelopersPage() {
  return (
    <LegalShell
      title="Developers & REST API"
      description="BeverlyFlow REST API preview for automated C2PA metadata scanning, logo removal, and Deep Clean."
      path="/developers"
    >
      <div className="flex items-center gap-2">
        <Badge>API Keys Coming Soon</Badge>
      </div>
      <p>
        Automate AI image provenance scanning and cleaning directly from your CI pipelines, CMS, or
        creative tooling. Programmatic API keys are launching soon and will share your existing
        credit pack balance.
      </p>
      <pre className="overflow-x-auto rounded-xl bg-zinc-950 border border-white/10 p-4 text-xs font-mono text-blue-200">
{`# Free metadata & provenance scan (live now)
curl -X POST https://beverlyflow.xyz/api/scan \\
  -F "image=@sample.png"

# Deep Clean & Logo Remove API keys (coming soon)
curl -X POST https://beverlyflow.xyz/api/jobs \\
  -H "Authorization: Bearer bf_live_..." \\
  -F "type=deep_clean" \\
  -F "strength=low" \\
  -F "image=@sample.png"`}
      </pre>
      <p className="text-xs text-zinc-400">
        Need early API access? Email{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-[#3B82F6] hover:underline">
          {BRAND.supportEmail}
        </a>
        .
      </p>
    </LegalShell>
  );
}
