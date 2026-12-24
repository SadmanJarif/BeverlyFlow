import { BRAND } from "../../shared/config";
import { OWNER_EMAIL } from "../../shared/rbac";
import type { WorkerEnv } from "../env";

export type EmailTemplateName =
  | "password_reset"
  | "email_otp"
  | "magic_link"
  | "welcome"
  | "payment_receipt"
  | "credits_added"
  | "subscription_cancel";

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(
  env: WorkerEnv,
  params: SendEmailParams,
  options?: { throwOnMissingBinding?: boolean }
): Promise<boolean> {
  if (env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${BRAND.name} <noreply@${BRAND.domain}>`,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        reply_to: OWNER_EMAIL,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[Email] Resend delivery failed:", res.status, errText.slice(0, 500));
      throw new Error("Could not send email.");
    }
    return true;
  }

  if (env.EMAIL) {
    try {
      await env.EMAIL.send({
        from: { email: `noreply@${BRAND.domain}`, name: BRAND.name },
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
      });
      return true;
    } catch (err) {
      console.error(
        "[Email] Cloudflare Email Service delivery failed:",
        err instanceof Error ? err.message : err
      );
      throw new Error("Could not send email.");
    }
  }

  if (options?.throwOnMissingBinding) {
    console.warn("[Email] Neither RESEND_API_KEY nor Cloudflare EMAIL binding is configured.");
    throw new Error("Email delivery is not configured; use password sign-in.");
  }
  console.warn("[Email] Skipping transactional email (no email provider configured).");
  return false;
}

export async function sendTransactionalEmail(
  env: WorkerEnv,
  params: SendEmailParams
): Promise<void> {
  try {
    await sendEmail(env, params, { throwOnMissingBinding: false });
  } catch (err) {
    console.error("[Email] Transactional email error:", err instanceof Error ? err.message : err);
  }
}

function brandedWrapper(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0; padding:0; background:#faf9ff; font-family:Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color:#0d0d0d;">
    <div style="padding:32px 16px;">
      <div style="max-width:500px; margin:0 auto; background:#ffffff; border:1px solid #ebe8f5; border-radius:16px; padding:32px;">
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:22px;">
          <img src="${BRAND.url}/favicon-32.png" alt="${BRAND.name}" width="28" height="28" style="border-radius:7px; display:block;" />
          <span style="font-size:16px; font-weight:700; color:#0d0d0d; letter-spacing:-0.01em;">${BRAND.name}</span>
        </div>
        <h1 style="font-size:20px; font-weight:700; color:#0d0d0d; margin:0 0 14px 0; line-height:1.3;">${title}</h1>
        ${bodyHtml}
        <p style="font-size:12px; color:#8a8a93; margin-top:26px; border-top:1px solid #ebe8f5; padding-top:16px; line-height:1.5;">
          ${BRAND.name} · ${BRAND.domain} · Need help? Reply to this email or visit ${BRAND.url}/contact.
        </p>
      </div>
    </div>
  </body>
</html>`;
}

function ctaButton(href: string, label: string): string {
  return `<div style="margin:22px 0;">
    <a href="${href}" style="display:inline-block; background:#6c47ff; color:#ffffff; text-decoration:none; font-weight:600; font-size:14px; padding:12px 24px; border-radius:10px;">
      ${label}
    </a>
  </div>`;
}

export function buildPasswordResetEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: `Reset your ${BRAND.name} password`,
    html: brandedWrapper(
      "Reset your password",
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 16px 0;">
         We received a request to reset the password for your ${BRAND.name} account. Click the button below to choose a new password. This link expires in 1 hour.
       </p>
       ${ctaButton(url, "Reset password")}
       <p style="font-size:12px; color:#71717a; line-height:1.5; margin:0;">
         If you didn't request this, you can safely ignore this email. Your password will remain unchanged.
       </p>`
    ),
    text: `Reset your ${BRAND.name} password\n\nClick the link below to set a new password (expires in 1 hour):\n${url}\n\nIf you didn't request this, you can ignore this email.`,
  };
}

export function buildEmailOtpEmail(otp: string): Omit<SendEmailParams, "to"> {
  return {
    subject: `${otp} is your ${BRAND.name} verification code`,
    html: brandedWrapper(
      "Your verification code",
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 16px 0;">
         Enter this 6-digit code to sign in to ${BRAND.name}. It expires in 10 minutes.
       </p>
       <div style="font-family:ui-monospace, SFMono-Regular, Menlo, monospace; font-size:28px; font-weight:700; letter-spacing:6px; color:#6c47ff; background:#f2efff; border:1px solid #e7e1ff; border-radius:12px; padding:16px; text-align:center;">
         ${otp}
       </div>`
    ),
    text: `Your ${BRAND.name} verification code is: ${otp}\n\nIt expires in 10 minutes.`,
  };
}

export function buildMagicLinkEmail(url: string): Omit<SendEmailParams, "to"> {
  return {
    subject: `Sign in to ${BRAND.name}`,
    html: brandedWrapper(
      `Sign in to ${BRAND.name}`,
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 16px 0;">
         Click the button below to sign in to your account. This link expires in 10 minutes.
       </p>
       ${ctaButton(url, `Sign in to ${BRAND.name}`)}`
    ),
    text: `Sign in to ${BRAND.name}\n\nOpen this link to sign in (expires in 10 minutes):\n${url}`,
  };
}

export function buildWelcomeEmail(name?: string | null): Omit<SendEmailParams, "to"> {
  const greeting = name ? `Hi ${name},` : "Welcome,";
  return {
    subject: `Welcome to ${BRAND.name} — 3 free credits added`,
    html: brandedWrapper(
      `Welcome to ${BRAND.name}`,
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 12px 0;">
         ${greeting} your account is ready and we've added <strong>3 free credits</strong> so you can test our AI watermark and metadata cleaning pipeline right away.
       </p>
       <p style="font-size:14px; color:#52525b; line-height:1.6; margin:0;">
         Local C2PA/EXIF inspection and metadata stripping are always free.
       </p>
       ${ctaButton(`${BRAND.url}/dashboard`, "Open Dashboard")}`
    ),
    text: `${greeting} welcome to ${BRAND.name}!\n\nYour account is ready with 3 free credits.\nOpen your dashboard: ${BRAND.url}/dashboard`,
  };
}

export function buildPaymentReceiptEmail(opts: {
  description: string;
  amountCents: number;
  credits: number;
  invoiceNumber: string;
}): Omit<SendEmailParams, "to"> {
  const amount = `$${(opts.amountCents / 100).toFixed(2)} USD`;
  return {
    subject: `Payment receipt — ${opts.invoiceNumber}`,
    html: brandedWrapper(
      "Payment confirmed",
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 16px 0;">
         Thank you for your payment. Your ${BRAND.name} account has been credited.
       </p>
       <div style="background:#f8f7fc; border:1px solid #ebe8f5; border-radius:12px; padding:16px; font-size:13px; color:#27272a; line-height:1.7;">
         <div><strong>Invoice:</strong> ${opts.invoiceNumber}</div>
         <div><strong>Item:</strong> ${opts.description}</div>
         <div><strong>Amount:</strong> ${amount}</div>
         <div><strong>Credits added:</strong> ${opts.credits}</div>
       </div>
       ${ctaButton(`${BRAND.url}/dashboard?tab=billing`, "View Billing")}`
    ),
    text: `Payment confirmed (${opts.invoiceNumber})\n\nItem: ${opts.description}\nAmount: ${amount}\nCredits added: ${opts.credits}\n\nView billing: ${BRAND.url}/dashboard?tab=billing`,
  };
}

export function buildCreditsAddedEmail(opts: {
  credits: number;
  reason?: string;
}): Omit<SendEmailParams, "to"> {
  return {
    subject: `${opts.credits} credits added to your ${BRAND.name} account`,
    html: brandedWrapper(
      "Credits added",
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 12px 0;">
         <strong>${opts.credits} credits</strong> have been added to your ${BRAND.name} balance${opts.reason ? ` (${opts.reason})` : ""}.
       </p>
       ${ctaButton(`${BRAND.url}/dashboard`, "Use your credits")}`
    ),
    text: `${opts.credits} credits have been added to your ${BRAND.name} account${opts.reason ? ` (${opts.reason})` : ""}.\n\nOpen dashboard: ${BRAND.url}/dashboard`,
  };
}

export function buildSubscriptionCancelEmail(opts: {
  planName: string;
  currentPeriodEnd: string | null;
}): Omit<SendEmailParams, "to"> {
  const until = opts.currentPeriodEnd
    ? new Date(opts.currentPeriodEnd).toUTCString()
    : "the end of your current billing period";
  return {
    subject: `Your ${BRAND.name} subscription cancellation is confirmed`,
    html: brandedWrapper(
      "Subscription canceled",
      `<p style="font-size:14px; color:#52525b; line-height:1.6; margin:0 0 12px 0;">
         Your <strong>${opts.planName}</strong> plan is set to cancel at the end of the current period. You will keep full access until <strong>${until}</strong>.
       </p>
       <p style="font-size:14px; color:#52525b; line-height:1.6; margin:0;">
         You can resume your plan anytime before it expires from your billing settings.
       </p>
       ${ctaButton(`${BRAND.url}/dashboard?tab=billing`, "Manage Billing")}`
    ),
    text: `Your ${BRAND.name} ${opts.planName} plan is set to cancel at period end.\nYou keep full access until: ${until}.\n\nManage billing: ${BRAND.url}/dashboard?tab=billing`,
  };
}
