import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP, magicLink } from "better-auth/plugins";
import { BRAND } from "../../shared/config";
import { getDb, schema } from "../db";
import type { WorkerEnv } from "../env";
import { ensureSignupBonus } from "./credits";

import {
  buildEmailOtpEmail,
  buildMagicLinkEmail,
  buildPasswordResetEmail,
  buildWelcomeEmail,
  sendResendEmail,
  sendTransactionalEmail,
} from "./email";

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
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google"],
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 8,
      resetPasswordTokenExpiresIn: 60 * 60,
      sendResetPassword: async ({ user, url }) => {
        await sendResendEmail(
          env,
          { to: user.email, ...buildPasswordResetEmail(url) },
          { throwOnMissingKey: true }
        );
      },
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
            if (user.email) {
              await sendTransactionalEmail(env, {
                to: user.email,
                ...buildWelcomeEmail(user.name),
              });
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
          await sendResendEmail(
            env,
            { to: email, ...buildEmailOtpEmail(otp) },
            { throwOnMissingKey: true }
          );
        },
      }),
      magicLink({
        expiresIn: 60 * 10,
        sendMagicLink: async ({ email, url }) => {
          await sendResendEmail(
            env,
            { to: email, ...buildMagicLinkEmail(url) },
            { throwOnMissingKey: true }
          );
        },
      }),
    ],
  });
}
