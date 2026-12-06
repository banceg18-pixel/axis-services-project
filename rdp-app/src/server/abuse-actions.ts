"use server";

import { isIP } from "node:net";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { translator } from "@/i18n/translator";
import { createAbuseReport } from "./abuse";

// Public abuse report form (/signaler-un-abus). No account needed; a hidden
// field traps bots and the volume is capped per reporter and overall.

export type AbuseFormState = { status: "idle" | "success" | "error"; message?: string; errors?: Record<string, string> };

const schema = z.object({
  ip: z.string().trim().refine((v) => isIP(v) !== 0, "Adresse IP invalide"),
  email: z.union([z.literal(""), z.email("Adresse e-mail invalide")]),
  description: z.string().trim().min(20, "20 caractères minimum").max(5000),
  website: z.string().max(0).optional(),
});

export async function reportAbusePublicAction(_prev: AbuseFormState, form: FormData): Promise<AbuseFormState> {
  const t = translator();
  const parsed = schema.safeParse({
    ip: String(form.get("ip") ?? ""),
    email: String(form.get("email") ?? ""),
    description: String(form.get("description") ?? ""),
    website: String(form.get("website") ?? ""),
  });
  if (!parsed.success) {
    // The honeypot gets a normal answer: bots learn nothing.
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return { status: "success", message: t("abuse.sent") };
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: t("abuse.invalid"), errors };
  }

  const hourAgo = new Date(Date.now() - 3_600_000);
  const [byReporter, overall] = await Promise.all([
    parsed.data.email ? prisma.abuseReport.count({ where: { reporterEmail: parsed.data.email, createdAt: { gte: hourAgo } } }) : 0,
    prisma.abuseReport.count({ where: { source: "form", createdAt: { gte: hourAgo } } }),
  ]);
  if (byReporter >= 5 || overall >= 50) return { status: "error", message: t("abuse.tooMany") };

  await createAbuseReport({ source: "form", reportedIp: parsed.data.ip, reporterEmail: parsed.data.email || null, description: parsed.data.description });
  return { status: "success", message: t("abuse.sent") };
}
