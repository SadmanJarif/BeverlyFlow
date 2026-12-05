import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP, magicLink } from "better-auth/plugins";
import { BRAND } from "../../shared/config";
import { getDb, schema } from "../db";
import type { WorkerEnv } from "../env";
import { ensureSignupBonus } from "./credits";

async function sendResendEmail(
  env: WorkerEnv,
  params: { to: string; subject: string; html: string; fallbackLog: string }
): Promise<void> {
  if (!env.RESEND_API_KEY) {
    console.warn("[Resend] RESEND_API_KEY is not configured; refusing to fake OTP/email delivery.");
    throw new Error("Email delivery is not configured; use password sign-in.");
  }

  const from = env.RESEND_FROM_EMAIL || `${BRAND.name} <noreply@${BRAND.domain}>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("[Resend] Email delivery failed:", res.status, errText);
    throw new Error("Could not send verification email.");
  }
}

function brandedEmailWrapper(title: string, bodyHtml: string): string {
  return `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; background:#faf9ff; color:#0d0d0d; padding:32px;">
      <div style="max-width:480px; margin:0 auto; background:#ffffff; border:1px solid #ebebeb; border-radius:16px; padding:32px;">
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:20px;">
          <img src="${BRAND.url}/favicon-32.png" alt="${BRAND.name}" width="28" height="28" style="border-radius:7px;" />
          <span style="font-size:16px; font-weight:700; color:#0d0d0d;">${BRAND.name}</span>
        </div>
        <h1 style="font-size:20px; font-weight:700; color:#0d0d0d; margin:0 0 12px 0;">${title}</h1>
        ${bodyHtml}
        <p style="font-size:12px; color:#8a8a93; margin-top:24px; border-top:1px solid #ebebeb; padding-top:16px;">
          ${BRAND.name} · ${BRAND.domain} · Not affiliated with Google or OpenAI.
        </p>
      </div>
    </div>
  `;
}

export function createAuth(env: WorkerEnv, requestUrl?: string) {
  const db = getDb(env.DB);
  const configuredUrl = env.BETTER_AUTH_URL || env.APP_URL || "https://beverlyflow.xyz";
  const origin = requestUrl ? new URL(requestUrl).origin : configuredUrl;
  const baseURL =
    origin.includes("localhost") || origin.includes("127.0.0.1") || origin.includes(".workers.dev")
      ? origin
      : configuredUrl;

  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

  return betterAuth({
    appName: BRAND.name,
    baseURL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET || "dev-only-fallback-secret-change-in-production-32ch",
    trustedOrigins: Array.from(
      new Set([
        baseURL,
        configuredUrl,
        "https://beverlyflow.xyz",
        "https://www.beverlyflow.xyz",
        "http://localhost:5173",
        "http://localhost:8787",
        "http://127.0.0.1:8787",
      ])
    ),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 8,
    },
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verification,
      },
    }),
    socialProviders: googleEnabled
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID!,
            clientSecret: env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : undefined,
    session: {
      expiresIn: 60 * 60 * 24 * 14,
      updateAge: 60 * 60 * 24,
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            try {
              await ensureSignupBonus(db, user.id);
            } catch (err) {
              console.error("[Auth] Failed to grant signup bonus credits:", err);
            }
          },
        },
      },
    },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 60 * 10,
        sendVerificationOTP: async ({ email, otp }) => {
          await sendResendEmail(env, {
            to: email,
            subject: `${otp} is your ${BRAND.name} verification code`,
            html: brandedEmailWrapper(
              "Your verification code",
              `<p style="font-size:14px; color:#6b6b73; line-height:1.6; margin:0 0 16px 0;">
                 Enter this 6-digit code to sign in to ${BRAND.name}. It expires in 10 minutes.
               </p>
               <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:28px; font-weight:700; letter-spacing:6px; color:#6c47ff; background:#f2efff; border:1px solid #e7e1ff; border-radius:12px; padding:16px; text-align:center;">
                 ${otp}
               </div>`
            ),
            fallbackLog: `\n[BeverlyFlow OTP] Code for ${email}: ${otp}\n`,
          });
        },
      }),
      magicLink({
        expiresIn: 60 * 10,
        sendMagicLink: async ({ email, url }) => {
          await sendResendEmail(env, {
            to: email,
            subject: `Sign in to ${BRAND.name}`,
            html: brandedEmailWrapper(
              "Sign in to BeverlyFlow",
              `<p style="font-size:14px; color:#6b6b73; line-height:1.6; margin:0 0 20px 0;">
                 Click the button below to sign in to your account. This link expires in 10 minutes.
               </p>
               <a href="${url}" style="display:inline-block; background:#6c47ff; color:#ffffff; text-decoration:none; font-weight:600; font-size:14px; padding:12px 22px; border-radius:10px;">
                 Sign in to ${BRAND.name}
               </a>`
            ),
            fallbackLog: `\n[BeverlyFlow Magic Link] URL for ${email}: ${url}\n`,
          });
        },
      }),
    ],
  });
}
