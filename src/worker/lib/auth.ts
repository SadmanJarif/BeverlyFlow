import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink } from "better-auth/plugins";
import { BRAND } from "../../shared/config";
import { getDb, schema } from "../db";
import type { WorkerEnv } from "../env";
import { ensureSignupBonus } from "./credits";

async function sendResendMagicLink(
  env: WorkerEnv,
  email: string,
  url: string
): Promise<void> {
  if (!env.RESEND_API_KEY) {
    // Helpful dev fallback so local testing without a Resend account still shows the sign-in URL in Wrangler logs
    console.log(`\n[BeverlyFlow Dev Magic Link] Sign-in URL for ${email}:\n${url}\n`);
    return;
  }

  const from = env.RESEND_FROM_EMAIL || `${BRAND.name} <noreply@${BRAND.domain}>`;
  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; background:#0A0A0A; color:#F4F4F5; padding:32px; border-radius:16px; max-width:520px; margin:0 auto;">
      <div style="font-size:20px; font-weight:700; color:#FFFFFF; margin-bottom:12px;">
        <span style="color:#3B82F6;">●</span> ${BRAND.name}
      </div>
      <h1 style="font-size:22px; font-weight:600; color:#FFFFFF; margin:0 0 12px 0;">Sign in to your account</h1>
      <p style="font-size:14px; line-height:1.6; color:#A1A1AA; margin:0 0 24px 0;">
        Click the secure magic link below to sign in to ${BRAND.name}. This link expires in 10 minutes.
      </p>
      <a href="${url}" style="display:inline-block; background:#2563EB; color:#FFFFFF; text-decoration:none; font-weight:600; font-size:14px; padding:12px 24px; border-radius:10px;">
        Sign in to ${BRAND.name}
      </a>
      <p style="font-size:12px; color:#71717A; margin-top:24px; word-break:break-all;">
        Or copy and paste this URL into your browser:<br />${url}
      </p>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: `Sign in to ${BRAND.name}`,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("[Resend] Failed to send magic link:", res.status, errText);
    throw new Error("Could not send sign-in email. Please check email configuration.");
  }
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
      expiresIn: 60 * 60 * 24 * 14, // 14 days
      updateAge: 60 * 60 * 24, // refresh daily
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
      magicLink({
        expiresIn: 60 * 10, // 10 minutes
        sendMagicLink: async ({ email, url }) => {
          await sendResendMagicLink(env, email, url);
        },
      }),
    ],
  });
}
