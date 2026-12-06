import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { hashPassword, verifyPassword } from "@/lib/password";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/server/auth-emails";

// Authentication (Better Auth): email + password, email verification,
// password reset, TOTP two-factor (mandatory for staff, enforced in
// src/server/session.ts), rate limiting stored in PostgreSQL.

const config = env();

export const auth = betterAuth({
  appName: "RDPFlex",
  baseURL: config.NEXT_PUBLIC_APP_URL,
  secret: config.AUTH_SECRET,
  trustedOrigins: [config.NEXT_PUBLIC_APP_URL],
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  telemetry: { enabled: false },
  advanced: { cookiePrefix: "rdpflex" },

  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "client", input: false },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // bcrypt only reads the first 72 bytes.
    maxPasswordLength: 72,
    autoSignIn: true,
    // Verification is asked but not blocking yet (decided with the order funnel, phase 2).
    requireEmailVerification: false,
    revokeSessionsOnPasswordReset: true,
    password: { hash: hashPassword, verify: verifyPassword },
    // Not awaited: the response time must not reveal whether the account exists.
    sendResetPassword: async ({ user, url }) => {
      void sendPasswordResetEmail(user, url).catch((e: unknown) => console.error("[auth] reset email:", e));
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => {
      void sendVerificationEmail(user, url).catch((e: unknown) => console.error("[auth] verification email:", e));
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },

  rateLimit: {
    // Always on, except for automated end-to-end tests (see src/lib/env.ts).
    enabled: config.AUTH_RATE_LIMIT === "on",
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 300, max: 5 },
      "/request-password-reset": { window: 300, max: 3 },
      "/send-verification-email": { window: 300, max: 3 },
      "/two-factor/verify-totp": { window: 60, max: 5 },
      "/two-factor/verify-backup-code": { window: 60, max: 5 },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Addresses listed in ADMIN_EMAILS become admins. Admin access still
        // requires a verified email and two-factor authentication.
        before: async (user) => ({
          data: { ...user, role: config.ADMIN_EMAILS.includes(user.email.toLowerCase()) ? "admin" : "client" },
        }),
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { blockedAt: true } });
          if (user?.blockedAt) {
            throw new APIError("FORBIDDEN", { code: "ACCOUNT_BLOCKED", message: "Account blocked" });
          }
        },
      },
    },
  },

  // nextCookies must stay last: it lets Server Actions set auth cookies.
  plugins: [twoFactor({ issuer: "RDPFlex" }), nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
