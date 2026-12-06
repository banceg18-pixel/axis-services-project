import "server-only";
import type { ProviderCode } from "@prisma/client";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { currentTime } from "@/server/clock";
import { getInfraProvider } from "@/server/infra";
import { sendAdminAlert } from "@/server/notifications";
import { getSettings } from "@/server/settings";

// Provider checks, every 15 minutes (docs/RDPFLEX_SPEC.md §7 and §9): API
// health and account balance, with an admin alert when a balance gets low
// (at most once a day per provider), then the catalog availability sync.

const ALERT_EVERY_MS = 24 * 3_600_000;

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

export async function runProviderChecks(): Promise<void> {
  const [providers, settings, now] = await Promise.all([prisma.provider.findMany(), getSettings(), currentTime()]);
  const threshold = settings["providers.lowBalanceAlert"];

  for (const provider of providers) {
    const api = getInfraProvider(provider.code);
    try {
      const balance = await api.getBalance();
      await prisma.provider.update({
        where: { code: provider.code },
        data: {
          apiStatus: "ok",
          apiError: null,
          apiCheckedAt: now,
          ...(balance ? { balance: balance.amount, balanceCurrency: balance.currency } : {}),
        },
      });
      const alertDue = !provider.lowBalanceAlertAt || now.getTime() - provider.lowBalanceAlertAt.getTime() > ALERT_EVERY_MS;
      if (balance && provider.enabled && balance.amount < threshold && alertDue) {
        await sendAdminAlert({
          title: `Solde bas chez ${provider.name}`,
          lines: [
            `Solde actuel : ${balance.amount.toFixed(2)} ${balance.currency} (seuil d'alerte : ${threshold} ${balance.currency}).`,
            "Rechargez le compte pour éviter un échec de livraison ou la suspension des serveurs en cours.",
          ],
        });
        await prisma.provider.update({ where: { code: provider.code }, data: { lowBalanceAlertAt: now } });
      } else if (balance && balance.amount >= threshold && provider.lowBalanceAlertAt) {
        // Topped up: the alert is over.
        await prisma.provider.update({ where: { code: provider.code }, data: { lowBalanceAlertAt: null } });
      }
    } catch (e) {
      await prisma.provider.update({ where: { code: provider.code }, data: { apiStatus: "error", apiError: errorMessage(e).slice(0, 500), apiCheckedAt: now } });
    }
    await syncCatalog(provider.code).catch((e: unknown) => console.error(`[providers] catalog sync ${provider.code}:`, errorMessage(e)));
  }

  await prisma.systemStatus.upsert({
    where: { key: "providers.lastCheck" },
    create: { key: "providers.lastCheck", value: { at: now.toISOString(), mode: env().PROVIDERS_MODE } },
    update: { value: { at: now.toISOString(), mode: env().PROVIDERS_MODE } },
  });
}

/**
 * Availability of the catalog plans, from the provider API. Plans are never
 * created or repriced automatically: costs stay under admin control; a plan
 * the API no longer lists is only marked unavailable.
 */
async function syncCatalog(code: ProviderCode): Promise<void> {
  const listed = await getInfraProvider(code).listPlans();
  if (listed.length === 0) return;
  const available = new Set(listed.filter((p) => p.available).map((p) => `${p.planCode}@${p.regionCode}`));
  const plans = await prisma.providerPlan.findMany({ where: { providerCode: code }, select: { id: true, planCode: true, regionCode: true, available: true } });
  const now = await currentTime();
  for (const plan of plans) {
    const isAvailable = available.has(`${plan.planCode}@${plan.regionCode}`);
    await prisma.providerPlan.update({ where: { id: plan.id }, data: { available: isAvailable, lastSyncedAt: now } });
  }
}
