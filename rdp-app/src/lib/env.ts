import "server-only";
import { z } from "zod";

// Server environment, validated once on first use. Every variable is
// documented in .env.example. Real-money integrations are switched on by
// configuration only (PAYMENTS_MODE, PROVIDERS_MODE), never by code changes,
// and the simulated modes are refused when APP_ENV is "production".

const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const envSchema = z
  .object({
    APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
    NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
    DATABASE_URL: z.string().min(1),

    AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
    /** 64 hex characters (32 bytes), see src/lib/crypto.ts. */
    DATA_ENCRYPTION_KEY: z.string().regex(/^[0-9a-fA-F]{64}$/, "DATA_ENCRYPTION_KEY must be 64 hex characters"),
    /** Comma-separated; these addresses get the admin role at sign-up and receive alerts. */
    ADMIN_EMAILS: z.preprocess(
      (v) =>
        typeof v === "string"
          ? v
              .split(",")
              .map((s) => s.trim().toLowerCase())
              .filter(Boolean)
          : [],
      z.array(z.email()),
    ),

    /** "off" only for automated tests (many sign-ups from one IP); refused in production. */
    AUTH_RATE_LIMIT: z.enum(["on", "off"]).default("on"),

    EMAIL_TRANSPORT: z.enum(["console", "resend"]).default("console"),
    EMAIL_FROM: z.string().default("RDPFlex <no-reply@notify.rdpflex.com>"),
    RESEND_API_KEY: optionalString,

    PAYMENTS_MODE: z.enum(["mock", "stripe"]).default("mock"),
    STRIPE_SECRET_KEY: optionalString,
    STRIPE_WEBHOOK_SECRET: optionalString,

    PROVIDERS_MODE: z.enum(["mock", "live"]).default("mock"),
    /**
     * "worker": a separate process runs the background work (npm run worker).
     * "inline": no worker process; pages that show progress run it after their
     * response (src/server/inline-worker.ts). For the free serverless demo only.
     */
    BACKGROUND_MODE: z.enum(["worker", "inline"]).default("worker"),
    VULTR_API_KEY: optionalString,
    CONTABO_CLIENT_ID: optionalString,
    CONTABO_CLIENT_SECRET: optionalString,
    CONTABO_API_USER: optionalString,
    CONTABO_API_PASSWORD: optionalString,
    OVH_ENDPOINT: optionalString,
    OVH_APPLICATION_KEY: optionalString,
    OVH_APPLICATION_SECRET: optionalString,
    OVH_CONSUMER_KEY: optionalString,
  })
  .superRefine((env, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (env.EMAIL_TRANSPORT === "resend" && !env.RESEND_API_KEY) {
      issue("RESEND_API_KEY", "required when EMAIL_TRANSPORT=resend");
    }
    if (env.PAYMENTS_MODE === "stripe" && (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET)) {
      issue("STRIPE_SECRET_KEY", "STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are required when PAYMENTS_MODE=stripe");
    }
    if (env.APP_ENV === "production") {
      if (env.PAYMENTS_MODE !== "stripe") issue("PAYMENTS_MODE", "simulated payments are not allowed in production");
      if (env.PROVIDERS_MODE !== "live") issue("PROVIDERS_MODE", "simulated providers are not allowed in production");
      if (env.EMAIL_TRANSPORT !== "resend") issue("EMAIL_TRANSPORT", "console emails are not allowed in production");
      if (env.AUTH_RATE_LIMIT !== "on") issue("AUTH_RATE_LIMIT", "rate limiting cannot be disabled in production");
      if (env.BACKGROUND_MODE !== "worker") issue("BACKGROUND_MODE", "production runs the background work in a worker process");
    }
  });

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment configuration:\n${details}`);
  }
  cached = parsed.data;
  return cached;
}

export function appUrl(path = ""): string {
  return new URL(path, env().NEXT_PUBLIC_APP_URL).toString();
}
