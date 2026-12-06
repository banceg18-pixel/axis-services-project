import "server-only";
import type { Duration, Order, Server } from "@prisma/client";
import type { Currency } from "@/domain/money";
import { billedUnits, computePrice, type PlanCost, type PriceBreakdown } from "@/domain/pricing";
import { SHORT_RENTAL_DAYS } from "@/domain/selection";
import { loadPricingContext, overrideKey } from "@/server/catalog";

// Renewal prices (docs/RDPFLEX_SPEC.md §8): the server keeps its provider
// and plan, so the price follows the same rules as a new order (coefficient,
// minimum margin, fees, admin price of the offer) applied to that plan's cost.

export type RenewalOption = { duration: Duration; price: PriceBreakdown };

export async function renewalOptions(order: Pick<Order, "offerId" | "locationId">, server: Server, currency: Currency): Promise<RenewalOption[]> {
  const ctx = await loadPricingContext();
  const catalogPlan = ctx.plans.find((p) => p.id === server.providerPlanId);
  // The plan left the catalog: its recorded cost at delivery is used.
  const plan: PlanCost = catalogPlan ?? {
    billingUnit: server.billingUnit,
    costCurrency: server.costCurrency,
    planCost: Number(server.unitCost),
    windowsLicenseCost: 0,
    locationFee: 0,
  };
  return ctx.durations
    .filter((d) => d.active)
    // A server billed by the month costs a full month: shorter renewals are not offered.
    .filter((d) => plan.billingUnit === "hourly" || d.days >= SHORT_RENTAL_DAYS)
    .filter((d) => billedUnits(plan.billingUnit, d.days) > 0)
    .map((duration) => {
      const override = order.offerId ? ctx.overrides.get(overrideKey(order.offerId, order.locationId, duration.id, currency)) : undefined;
      const price = computePrice({
        plan,
        durationDays: duration.days,
        currency,
        fx: ctx.fx,
        settings: ctx.settings,
        discountPercent: Number(duration.discountPercent),
        overrideAmount: override?.amount ?? null,
      });
      return { duration, price };
    });
}
