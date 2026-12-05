import { BRAND } from "../../shared/config";
import { SeoHead } from "../components/SeoHead";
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
        <p className="text-xs text-zinc-500">Last updated: December 2026 · {BRAND.domain}</p>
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
        browser. Deep Clean runs a light AI regeneration pass that <em>disrupts</em> invisible
        statistical watermarks; we never guarantee undetectability against current or future
        detection systems.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">3. Credits &amp; Refunds</h2>
      <p>
        One-time credit packs never expire. Monthly subscription credits renew per billing cycle.
        Failed processing jobs automatically refund credits to your ledger.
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
      description="How BeverlyFlow protects uploaded images with private Cloudflare R2 storage, signed URLs, and 24-hour auto-deletion."
      path="/privacy"
    >
      <p>
        <strong>{BRAND.name}</strong> is built for minimal data retention on Cloudflare&apos;s
        global network.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">1. Browser-Only Metadata Strip</h2>
      <p>
        Free Metadata Strip runs exclusively inside your browser&apos;s HTML5 canvas engine. Stripped
        pixel data is never uploaded to our servers.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">2. Private R2 Storage &amp; 24h Purge</h2>
      <p>
        When you use server-side Visible Logo Remove or Deep Clean, files are stored in a private
        Cloudflare R2 bucket that is never publicly accessible. Downloads are authorized only via
        short-lived HMAC-signed URLs. An hourly Cloudflare Cron Trigger permanently deletes all
        stored files after 24 hours, and you can purge any job immediately from your Dashboard.
      </p>
      <h2 className="text-base font-semibold text-white pt-2">3. Account &amp; Billing Data</h2>
      <p>
        We store your email, session tokens, credit ledger, and 30-day job metadata in Cloudflare
        D1. Payment card and crypto details are handled by Creem and NOWPayments and never touch our
        servers.
      </p>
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
      description="Reach the BeverlyFlow support and abuse-reporting team."
      path="/contact"
    >
      <p>
        Need help with credits, enterprise batch workflows, privacy requests, or reporting abuse?
        Reach us directly:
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
          Typical response time: within 1 business day. For immediate file deletion, use the{" "}
          <strong>Delete Now</strong> button inside your Dashboard.
        </p>
      </div>
    </LegalShell>
  );
}
