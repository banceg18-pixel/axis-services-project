"use server";

import { hit, LIMITS } from "@/server/rate-limit";
import { randomInt } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { formToObject } from "@/domain/catalog-forms";
import { isCountryCode } from "@/domain/countries";
import { normalizeServerName, orderReference, parseFunnelParams } from "@/domain/funnel";
import { isCurrency, type Currency } from "@/domain/money";
import { PAID_STATUSES } from "@/domain/order-state";
import { prisma } from "@/lib/db";
import { loadPricingContext, type PricingContext } from "@/server/catalog";
import { orderFunnelState, resolveFunnel, type ResolvedFunnel } from "@/server/funnel";
import { recordOrderEvent, transitionOrder } from "@/server/order-state";
import { getCurrentUser } from "@/server/session";

// Frozen quotes (docs/RDPFLEX_SPEC.md §4, step 5). Prices are recomputed
// here from the catalog; nothing price-related is read from the browser.

/** Version of the terms accepted in the funnel (bumped when the legal texts change). */
const TERMS_VERSION = "2026-10-draft";

export type QuoteFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string>;
};

async function uniqueReference(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const reference = orderReference(randomInt);
    if (!(await prisma.order.findUnique({ where: { reference }, select: { id: true } }))) return reference;
  }
  throw new Error("Could not generate a unique order reference");
}

async function clientInfo() {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null,
    userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
  };
}

function quotePricing(resolved: ResolvedFunnel, durationDiscount: number): Prisma.InputJsonValue {
  const best = resolved.quote!.ranked[0];
  return {
    ...resolved.quote!.price,
    discountPercent: durationDiscount,
    providerPlanId: best.plan.id,
    providerCode: best.plan.providerCode,
    planCode: best.plan.planCode,
    candidates: resolved.quote!.ranked.length,
  };
}

/** Too many paid orders for a recent account (settings › anti-abuse). */
async function exceedsNewAccountLimit(userId: string, ctx: PricingContext): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true } });
  if (!user) return true;
  const { maxActiveServers, accountAgeDays } = ctx.settings["abuse.newAccount"];
  const ageDays = (Date.now() - user.createdAt.getTime()) / 86_400_000;
  if (ageDays >= accountAgeDays) return false;
  const active = await prisma.order.count({ where: { userId, status: { in: [...PAID_STATUSES] } } });
  return active >= maxActiveServers;
}

/** Step 4 → 5: account details accepted, the quote is frozen and the order created. */
export async function createQuoteAction(_prev: QuoteFormState, form: FormData): Promise<QuoteFormState> {
  const t = await getTranslations("funnel.errors");
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: t("sessionExpired") };
  if (!(await hit(LIMITS.quote, user.id))) return { status: "error", message: t("tooMany") };

  const raw = formToObject(form);
  const state = parseFunnelParams(raw);
  const errors: Record<string, string> = {};
  if (!isCountryCode(raw.billingCountry)) errors.billingCountry = t("billingCountry");
  const serverName = normalizeServerName(typeof raw.serverName === "string" ? raw.serverName : "");
  if (!serverName.ok) errors.serverName = t("serverName");
  if (raw.acceptTerms !== "on") errors.acceptTerms = t("acceptTerms");
  if (raw.acceptAup !== "on") errors.acceptAup = t("acceptAup");
  if (Object.keys(errors).length > 0) return { status: "error", message: t("fields"), errors };

  const ctx = await loadPricingContext();
  if (ctx.settings["site.maintenance"]) return { status: "error", message: t("maintenance") };
  const resolved = await resolveFunnel(state, "fr", ctx);
  const { view, location, durationRow, quote } = resolved;
  if (!quote || !location || !durationRow || !view.request || !view.duration) {
    return { status: "error", message: t("unavailable") };
  }
  if (await exceedsNewAccountLimit(user.id, ctx)) return { status: "error", message: t("newAccountLimit") };

  const client = await clientInfo();
  const reference = await uniqueReference();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ctx.settings["orders.quoteValidityMinutes"] * 60_000);
  const actor = { type: "customer" as const, id: user.id };
  const best = quote.ranked[0].plan;
  const currency = view.currency;

  await prisma.$transaction(async (tx) => {
    const frozen = await tx.quote.create({
      data: {
        userId: user.id,
        offerId: resolved.offer?.id ?? null,
        locationId: location.id,
        durationId: durationRow.id,
        durationDays: durationRow.days,
        vcpu: view.request!.vcpu,
        ramGb: view.request!.ramGb,
        diskGb: view.request!.diskGb,
        windowsVersion: view.request!.windowsVersion,
        providerPlanId: best.id,
        currency,
        amount: quote.price.amount,
        pricing: quotePricing(resolved, Number(durationRow.discountPercent)),
        expiresAt,
      },
    });
    const order = await tx.order.create({
      data: {
        reference,
        userId: user.id,
        quoteId: frozen.id,
        status: "draft",
        offerId: resolved.offer?.id ?? null,
        locationId: location.id,
        durationId: durationRow.id,
        durationDays: durationRow.days,
        vcpu: frozen.vcpu,
        ramGb: frozen.ramGb,
        diskGb: frozen.diskGb,
        windowsVersion: frozen.windowsVersion,
        serverName: serverName.ok ? serverName.value : null,
        currency,
        amount: frozen.amount,
        customerIp: client.ip,
        userAgent: client.userAgent,
        termsAcceptedAt: now,
        termsVersion: TERMS_VERSION,
      },
    });
    await recordOrderEvent(tx, { orderId: order.id, type: "order.created", actor, data: { quoteId: frozen.id } });
    await transitionOrder(tx, {
      orderId: order.id,
      from: "draft",
      to: "quoted",
      actor,
      data: { amount: frozen.amount, currency, quoteExpiresAt: expiresAt.toISOString() },
    });
    await tx.user.update({ where: { id: user.id }, data: { billingCountry: raw.billingCountry as string } });
  });

  redirect(`/commande/${reference}`);
}

/**
 * Freezes a new quote for an order still waiting for payment: after the
 * previous one expired, or to switch currency (EUR ↔ USD).
 */
export async function requoteAction(form: FormData): Promise<void> {
  const user = await getCurrentUser();
  const reference = String(form.get("reference") ?? "");
  if (!user) redirect(`/connexion?callbackUrl=${encodeURIComponent(`/commande/${reference}`)}`);
  const requested = form.get("currency");

  const order = await prisma.order.findFirst({
    where: { reference, userId: user.id },
    include: { offer: { select: { slug: true } }, location: { select: { slug: true } } },
  });
  if (!order || order.status !== "quoted") redirect(`/commande/${reference}`);

  const currency: Currency = isCurrency(requested) ? requested : isCurrency(order.currency) ? order.currency : "EUR";
  const ctx = await loadPricingContext();
  const state = { ...orderFunnelState(order), currency };
  const resolved = await resolveFunnel(state, "fr", ctx);
  if (!resolved.quote || !resolved.location || !resolved.durationRow || !resolved.view.request) {
    redirect(`/commande/${reference}?indisponible=1`);
  }

  const expiresAt = new Date(Date.now() + ctx.settings["orders.quoteValidityMinutes"] * 60_000);
  const actor = { type: "customer" as const, id: user.id };
  await prisma.$transaction(async (tx) => {
    const frozen = await tx.quote.create({
      data: {
        userId: user.id,
        offerId: order.offerId,
        locationId: order.locationId,
        durationId: resolved.durationRow!.id,
        durationDays: order.durationDays,
        vcpu: order.vcpu,
        ramGb: order.ramGb,
        diskGb: order.diskGb,
        windowsVersion: order.windowsVersion,
        providerPlanId: resolved.quote!.ranked[0].plan.id,
        currency,
        amount: resolved.quote!.price.amount,
        pricing: quotePricing(resolved, Number(resolved.durationRow!.discountPercent)),
        expiresAt,
      },
    });
    await tx.order.update({ where: { id: order.id }, data: { quoteId: frozen.id, currency, amount: frozen.amount } });
    await recordOrderEvent(tx, {
      orderId: order.id,
      type: "order.requoted",
      actor,
      data: { previousAmount: order.amount, previousCurrency: order.currency, amount: frozen.amount, currency, quoteId: frozen.id },
    });
  });

  redirect(`/commande/${reference}`);
}
