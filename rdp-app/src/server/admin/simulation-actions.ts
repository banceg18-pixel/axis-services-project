"use server";

import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrors, formToObject } from "@/domain/catalog-forms";
import { settingSchemas } from "@/domain/settings";
import { prisma } from "@/lib/db";
import { recordAudit } from "@/server/audit";
import { resetClockCache } from "@/server/clock";
import { runLifecycle } from "@/server/lifecycle/sweep";
import { assertStaff } from "@/server/session";
import { getSetting, simulationAllowed } from "@/server/settings";
import type { ActionState } from "./catalog-actions";

// Simulation controls (/admin/simulation), refused in production: simulated
// provider behaviour and clock, and an on-demand lifecycle run.

const PROVIDERS = ["vultr", "contabo", "ovh"] as const;

const seconds = z.coerce.number({ message: "Nombre attendu" }).int("Nombre entier attendu").min(0).max(3600);

const mockSchema = z.object({
  createSeconds: seconds,
  configureSeconds: seconds,
  verifySeconds: seconds,
});

async function guard() {
  const actor = await assertStaff(["admin"]);
  if (!simulationAllowed()) throw new Error("Simulation is disabled in production");
  return actor;
}

async function saveSetting(key: "simulation.mockProvider" | "simulation.clockOffsetHours", value: unknown, actorId: string) {
  const parsed = settingSchemas[key].parse(value);
  await prisma.setting.upsert({
    where: { key },
    update: { value: parsed as Prisma.InputJsonValue, isExample: false, updatedById: actorId },
    create: { key, value: parsed as Prisma.InputJsonValue, updatedById: actorId },
  });
  return parsed;
}

export async function saveMockProviderAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await guard();
  const parsed = mockSchema.safeParse(formToObject(form));
  if (!parsed.success) return { status: "error", message: "Certains champs sont invalides.", errors: fieldErrors(parsed.error) };
  const pick = (name: string) => PROVIDERS.filter((p) => form.getAll(name).includes(p));
  const before = await getSetting("simulation.mockProvider");
  const after = await saveSetting(
    "simulation.mockProvider",
    { ...parsed.data, failingProviders: pick("failing"), unavailableProviders: pick("unavailable") },
    actor.id,
  );
  await recordAudit({ actor, action: "simulation.provider", entityType: "settings", entityId: "simulation.mockProvider", before, after: after as Record<string, unknown> });
  revalidatePath("/admin/simulation");
  return { status: "success", message: "Simulation des fournisseurs enregistrée." };
}

export async function setClockAction(form: FormData): Promise<void> {
  const actor = await guard();
  const before = await getSetting("simulation.clockOffsetHours");
  const op = String(form.get("op") ?? "");
  const hours = Number(form.get("hours") ?? 0);
  const next = op === "reset" ? 0 : Math.max(0, before + (Number.isFinite(hours) ? hours : 0));
  await saveSetting("simulation.clockOffsetHours", next, actor.id);
  resetClockCache();
  await recordAudit({ actor, action: "simulation.clock", entityType: "settings", entityId: "simulation.clockOffsetHours", before: { hours: before }, after: { hours: next } });
  revalidatePath("/admin/simulation");
}

export async function runLifecycleAction(_prev: ActionState): Promise<ActionState> {
  const actor = await guard();
  const report = await runLifecycle({ waitMs: 20_000 });
  await recordAudit({ actor, action: "simulation.lifecycle", entityType: "lifecycle", after: report });
  revalidatePath("/admin/simulation");
  return {
    status: "success",
    message: `Cycle de vie exécuté : ${report.reminders} rappel(s), ${report.suspended} suspension(s), ${report.deleted} suppression(s), ${report.reconciled} correction(s), ${report.errors} erreur(s).`,
  };
}
