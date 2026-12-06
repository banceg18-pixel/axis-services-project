"use server";

import { Prisma, type ProviderCode } from "@prisma/client";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import {
  durationFormSchema,
  fieldErrors,
  formToObject,
  fxRateFormSchema,
  locationFormSchema,
  offerFormSchema,
  planFormSchema,
  priceOverrideFormSchema,
  settingsFormSchema,
  type FieldErrors,
} from "@/domain/catalog-forms";
import { prisma } from "@/lib/db";
import { recordAudit } from "@/server/audit";
import { CATALOG_TAG } from "@/server/catalog";
import { assertStaff } from "@/server/session";

// Admin catalog mutations. Every action: admin only (verified email + 2FA),
// validated with Zod, written to audit_logs.

export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: FieldErrors;
};

type Parsed<T> = { ok: true; data: T } | { ok: false; state: ActionState };

function parse<S extends z.ZodType>(schema: S, form: FormData): Parsed<z.output<S>> {
  const result = schema.safeParse(formToObject(form));
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, state: { status: "error", message: "Certains champs sont invalides.", errors: fieldErrors(result.error) } };
}

function uniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

const localized = (fr: string, en?: string) => (en ? { fr, en } : { fr });

function idFrom(form: FormData): string | null {
  const id = form.get("id");
  return typeof id === "string" && id.length > 0 ? id : null;
}

function revalidateCatalog(path: string) {
  // Public prices and cities are cached (src/server/catalog.ts): expire them now.
  updateTag(CATALOG_TAG);
  revalidatePath(path);
  revalidatePath("/admin");
  revalidatePath("/");
}

// ------------------------------------------------------------------
// Offers
// ------------------------------------------------------------------

export async function saveOfferAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(offerFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const f = parsed.data;
  const id = idFrom(form);
  const data = {
    slug: f.slug,
    name: localized(f.name_fr, f.name_en),
    description: localized(f.description_fr, f.description_en),
    badge: f.badge_fr ? localized(f.badge_fr, f.badge_en) : Prisma.DbNull,
    minVcpu: f.minVcpu,
    minRamGb: f.minRamGb,
    minDiskGb: f.minDiskGb,
    highlighted: f.highlighted,
    active: f.active,
    sortOrder: f.sortOrder,
  };
  try {
    const before = id ? await prisma.offer.findUniqueOrThrow({ where: { id } }) : null;
    const saved = id ? await prisma.offer.update({ where: { id }, data }) : await prisma.offer.create({ data });
    await recordAudit({ actor, action: id ? "offer.update" : "offer.create", entityType: "offer", entityId: saved.id, before, after: saved });
  } catch (e) {
    if (uniqueViolation(e)) return { status: "error", message: "Ce code d'offre existe déjà.", errors: { slug: "Déjà utilisé" } };
    throw e;
  }
  revalidateCatalog("/admin/catalog/offers");
  redirect("/admin/catalog/offers?saved=1");
}

export async function toggleOfferAction(form: FormData): Promise<void> {
  const actor = await assertStaff(["admin"]);
  const id = idFrom(form);
  if (!id) return;
  const before = await prisma.offer.findUniqueOrThrow({ where: { id } });
  const after = await prisma.offer.update({ where: { id }, data: { active: !before.active } });
  await recordAudit({ actor, action: after.active ? "offer.enable" : "offer.disable", entityType: "offer", entityId: id, before, after });
  revalidateCatalog("/admin/catalog/offers");
}

// ------------------------------------------------------------------
// Locations
// ------------------------------------------------------------------

export async function saveLocationAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(locationFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const f = parsed.data;
  const id = idFrom(form);
  const data = {
    slug: f.slug,
    countryCode: f.countryCode,
    city: localized(f.city_fr, f.city_en),
    latitude: f.latitude ?? null,
    longitude: f.longitude ?? null,
    active: f.active,
    sortOrder: f.sortOrder,
  };
  try {
    const before = id ? await prisma.location.findUniqueOrThrow({ where: { id } }) : null;
    const saved = id ? await prisma.location.update({ where: { id }, data }) : await prisma.location.create({ data });
    await recordAudit({ actor, action: id ? "location.update" : "location.create", entityType: "location", entityId: saved.id, before, after: saved });
  } catch (e) {
    if (uniqueViolation(e)) return { status: "error", message: "Ce code de ville existe déjà.", errors: { slug: "Déjà utilisé" } };
    throw e;
  }
  revalidateCatalog("/admin/catalog/locations");
  redirect("/admin/catalog/locations?saved=1");
}

export async function toggleLocationAction(form: FormData): Promise<void> {
  const actor = await assertStaff(["admin"]);
  const id = idFrom(form);
  if (!id) return;
  const before = await prisma.location.findUniqueOrThrow({ where: { id } });
  const after = await prisma.location.update({ where: { id }, data: { active: !before.active } });
  await recordAudit({ actor, action: after.active ? "location.enable" : "location.disable", entityType: "location", entityId: id, before, after });
  revalidateCatalog("/admin/catalog/locations");
}

// ------------------------------------------------------------------
// Provider plans
// ------------------------------------------------------------------

export async function savePlanAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(planFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const f = parsed.data;
  const id = idFrom(form);
  const data = {
    providerCode: f.providerCode as ProviderCode,
    planCode: f.planCode,
    regionCode: f.regionCode,
    locationId: f.locationId,
    vcpu: f.vcpu,
    ramGb: f.ramGb,
    diskGb: f.diskGb,
    billingUnit: f.billingUnit,
    costCurrency: f.costCurrency,
    planCost: f.planCost,
    windowsLicenseCost: f.windowsLicenseCost,
    locationFee: f.locationFee,
    windowsVersions: [...f.windowsVersions],
    available: f.available,
    active: f.active,
    // Saved by an admin: no longer example data.
    isExample: false,
  };
  try {
    const before = id ? await prisma.providerPlan.findUniqueOrThrow({ where: { id } }) : null;
    const saved = id ? await prisma.providerPlan.update({ where: { id }, data }) : await prisma.providerPlan.create({ data });
    await recordAudit({ actor, action: id ? "plan.update" : "plan.create", entityType: "provider_plan", entityId: saved.id, before, after: saved });
  } catch (e) {
    if (uniqueViolation(e)) {
      return { status: "error", message: "Ce plan existe déjà pour ce fournisseur et cette région.", errors: { planCode: "Déjà utilisé dans cette région" } };
    }
    throw e;
  }
  revalidateCatalog("/admin/catalog/plans");
  redirect("/admin/catalog/plans?saved=1");
}

export async function togglePlanAction(form: FormData): Promise<void> {
  const actor = await assertStaff(["admin"]);
  const id = idFrom(form);
  if (!id) return;
  const before = await prisma.providerPlan.findUniqueOrThrow({ where: { id } });
  const after = await prisma.providerPlan.update({ where: { id }, data: { active: !before.active } });
  await recordAudit({ actor, action: after.active ? "plan.enable" : "plan.disable", entityType: "provider_plan", entityId: id, before, after });
  revalidateCatalog("/admin/catalog/plans");
}

// ------------------------------------------------------------------
// Durations
// ------------------------------------------------------------------

export async function saveDurationAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(durationFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const id = idFrom(form);
  try {
    const before = id ? await prisma.duration.findUniqueOrThrow({ where: { id } }) : null;
    const saved = id
      ? await prisma.duration.update({ where: { id }, data: parsed.data })
      : await prisma.duration.create({ data: parsed.data });
    await recordAudit({ actor, action: id ? "duration.update" : "duration.create", entityType: "duration", entityId: saved.id, before, after: saved });
  } catch (e) {
    if (uniqueViolation(e)) return { status: "error", message: "Cette durée existe déjà.", errors: { days: "Déjà utilisée" } };
    throw e;
  }
  revalidateCatalog("/admin/catalog/durations");
  return { status: "success", message: "Durée enregistrée." };
}

// ------------------------------------------------------------------
// Price overrides
// ------------------------------------------------------------------

export async function saveOverrideAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(priceOverrideFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const { offerId, locationId, durationId, currency, amount } = parsed.data;
  const where = { offerId_locationId_durationId_currency: { offerId, locationId, durationId, currency } };
  const before = await prisma.priceOverride.findUnique({ where });
  const saved = await prisma.priceOverride.upsert({ where, update: { amount }, create: { offerId, locationId, durationId, currency, amount } });
  await recordAudit({ actor, action: "price_override.set", entityType: "price_override", entityId: saved.id, before, after: saved });
  revalidateCatalog("/admin/catalog/prices");
  return { status: "success", message: "Prix forcé enregistré." };
}

export async function deleteOverrideAction(form: FormData): Promise<void> {
  const actor = await assertStaff(["admin"]);
  const id = idFrom(form);
  if (!id) return;
  const before = await prisma.priceOverride.delete({ where: { id } });
  await recordAudit({ actor, action: "price_override.delete", entityType: "price_override", entityId: id, before, after: null });
  revalidateCatalog("/admin/catalog/prices");
}

// ------------------------------------------------------------------
// Exchange rate, providers, settings
// ------------------------------------------------------------------

export async function saveFxRateAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(fxRateFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const where = { base_quote: { base: "EUR", quote: "USD" } };
  const before = await prisma.fxRate.findUnique({ where });
  const saved = await prisma.fxRate.upsert({
    where,
    update: { rate: parsed.data.rate, isExample: false },
    create: { base: "EUR", quote: "USD", rate: parsed.data.rate },
  });
  await recordAudit({ actor, action: "fx_rate.update", entityType: "fx_rate", entityId: saved.id, before, after: saved });
  revalidateCatalog("/admin/catalog/fx");
  return { status: "success", message: "Taux de change enregistré." };
}

export async function toggleProviderAction(form: FormData): Promise<void> {
  const actor = await assertStaff(["admin"]);
  const code = form.get("code");
  if (code !== "vultr" && code !== "contabo" && code !== "ovh") return;
  const before = await prisma.provider.findUniqueOrThrow({ where: { code } });
  const after = await prisma.provider.update({ where: { code }, data: { enabled: !before.enabled } });
  await recordAudit({ actor, action: after.enabled ? "provider.enable" : "provider.disable", entityType: "provider", entityId: code, before, after });
  revalidateCatalog("/admin/providers");
}

export async function saveSettingsAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = parse(settingsFormSchema, form);
  if (!parsed.ok) return parsed.state;
  const rows = await prisma.setting.findMany();
  const before = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  await prisma.$transaction(
    Object.entries(parsed.data).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: value as Prisma.InputJsonValue, isExample: false, updatedById: actor.id },
        create: { key, value: value as Prisma.InputJsonValue, updatedById: actor.id },
      }),
    ),
  );
  await recordAudit({ actor, action: "settings.update", entityType: "settings", before, after: parsed.data });
  revalidateCatalog("/admin/settings");
  return { status: "success", message: "Paramètres enregistrés." };
}
