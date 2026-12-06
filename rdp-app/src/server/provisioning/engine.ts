import "server-only";
import { Prisma, type Location, type Order, type Server } from "@prisma/client";
import { isAttemptTimedOut, serviceEnd, windowsHostname } from "@/domain/provisioning";
import { deliveryCandidates } from "@/domain/selection";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { generateRdpPassword } from "@/lib/rdp-password";
import { loadPricingContext, type CatalogPlan } from "@/server/catalog";
import { currentTime } from "@/server/clock";
import { firstBootScript } from "@/server/infra/first-boot";
import { getInfraProvider } from "@/server/infra";
import { InfraError } from "@/server/infra/types";
import { sendAdminAlert, sendDeliveryFailedEmail, sendRdpReadyEmail } from "@/server/notifications";
import { ConcurrentTransitionError, recordOrderEvent, transitionOrder } from "@/server/order-state";
import { refundOrder } from "@/server/payments/refunds";
import { getSettings } from "@/server/settings";

// Provisioning engine (docs/RDPFLEX_SPEC.md §7). Runs in the background
// worker, one step per job: it reads the order and its current server, does
// the next thing (pick a provider, create, wait, configure, test the RDP
// port, deliver) and says when to look again. Every step is idempotent:
// running it twice, or after a crash, never creates a second server
// (unique attempt per order + one-time creation claim).
//
//   paid ──► provisioning ──► configuring ──► verifying ──► active
//               ▲    │             │               │
//               └────┴── next provider (same city, then same country)
//                    └──► failed (no provider left) ──► automatic refund

type LoadedOrder = Order & { location: Location; servers: Server[] };

export type StepResult = { done: true } | { done: false; retryInSeconds: number };

const DONE: StepResult = { done: true };
const ACTOR = { type: "worker" } as const;
/** A creation request without an answer is given up after this delay. */
const LOST_CREATION_MS = 3 * 60_000;

const wait = (seconds = env().PROVIDERS_MODE === "mock" ? 2 : 15): StepResult => ({ done: false, retryInSeconds: seconds });

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

async function load(orderId: string): Promise<LoadedOrder | null> {
  return prisma.order.findUnique({ where: { id: orderId }, include: { location: true, servers: { orderBy: { attempt: "asc" } } } });
}

/** The server of the latest delivery attempt. */
const currentServer = (order: LoadedOrder): Server | null => order.servers.at(-1) ?? null;

export async function advanceOrder(orderId: string): Promise<StepResult> {
  const order = await load(orderId);
  if (!order) return DONE;
  if (await hasDispute(order.id)) return blockForDispute(order);
  try {
    switch (order.status) {
      case "paid":
        return await startAttempt(order);
      case "provisioning":
        return await stepCreating(order);
      case "configuring":
        return await stepConfiguring(order);
      case "verifying":
        return await stepVerifying(order);
      default:
        return DONE;
    }
  } catch (e) {
    // Another runner moved the order or created the attempt first: look again shortly.
    if (e instanceof ConcurrentTransitionError || isUniqueViolation(e)) return wait(1);
    throw e;
  }
}

/** Picks the best provider not tried yet and starts a delivery attempt. */
async function startAttempt(order: LoadedOrder): Promise<StepResult> {
  const ctx = await loadPricingContext();
  // After a failure the next provider is tried (docs/RDPFLEX_SPEC.md §7, step 5), not a bigger plan of the same one.
  const tried = new Set(order.servers.map((s) => `${s.providerCode}@${s.locationId}`));
  const ranked = deliveryCandidates({
    plans: ctx.plans,
    providers: ctx.providers,
    request: { vcpu: order.vcpu, ramGb: order.ramGb, diskGb: order.diskGb, windowsVersion: order.windowsVersion },
    durationDays: order.durationDays,
    fx: ctx.fx,
    locationId: order.locationId,
    countryCode: order.location.countryCode,
  });

  for (const { plan } of ranked) {
    if (tried.has(`${plan.providerCode}@${plan.locationId}`)) continue;
    const provider = getInfraProvider(plan.providerCode as Server["providerCode"], { orderId: order.id });
    // Providers that cannot be fully automated (or are not configured) are never picked.
    if (!provider.automatic) continue;
    const available = await provider.checkAvailability(plan.regionCode, plan.planCode).catch(() => false);
    if (!available) {
      await recordOrderEvent(prisma, {
        orderId: order.id,
        type: "provisioning.plan_unavailable",
        actor: ACTOR,
        data: { provider: plan.providerCode, plan: plan.planCode, region: plan.regionCode },
      });
      continue;
    }
    return createAttempt(order, plan);
  }
  return failDelivery(order, order.servers.length === 0 ? "no_provider_available" : "all_providers_failed");
}

async function createAttempt(order: LoadedOrder, plan: CatalogPlan): Promise<StepResult> {
  const now = await currentTime();
  const attempt = order.servers.reduce((max, s) => Math.max(max, s.attempt), 0) + 1;
  const password = generateRdpPassword();
  const server = await prisma.$transaction(async (tx) => {
    if (order.status === "paid") {
      await transitionOrder(tx, { orderId: order.id, from: "paid", to: "provisioning", actor: ACTOR, message: "Création du serveur" });
    }
    const created = await tx.server.create({
      data: {
        orderId: order.id,
        userId: order.userId,
        providerCode: plan.providerCode as Server["providerCode"],
        providerPlanId: plan.id,
        regionCode: plan.regionCode,
        locationId: plan.locationId,
        attempt,
        status: "creating",
        hostname: windowsHostname(order.serverName, order.reference),
        passwordEnc: encryptSecret(password),
        windowsVersion: order.windowsVersion,
        vcpu: plan.vcpu,
        ramGb: plan.ramGb,
        diskGb: plan.diskGb,
        billingUnit: plan.billingUnit,
        costCurrency: plan.costCurrency,
        // Actual cost per billing unit, kept for the margin (docs/RDPFLEX_SPEC.md §7).
        unitCost: plan.planCost + plan.windowsLicenseCost + plan.locationFee,
        createdAt: now,
      },
    });
    await recordOrderEvent(tx, {
      orderId: order.id,
      serverId: created.id,
      type: "provisioning.attempt_started",
      actor: ACTOR,
      data: { attempt, provider: plan.providerCode, plan: plan.planCode, region: plan.regionCode, sameCity: plan.locationId === order.locationId },
    });
    return created;
  });
  return requestCreation(order, server);
}

/** Calls the provider's create endpoint, once per attempt. */
async function requestCreation(order: LoadedOrder, server: Server): Promise<StepResult> {
  const now = await currentTime();
  const claimed = await prisma.server.updateMany({ where: { id: server.id, status: "creating", providerRequestedAt: null }, data: { providerRequestedAt: now } });
  if (claimed.count !== 1) return wait();

  const provider = getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id });
  const password = decryptSecret(server.passwordEnc as string);
  const { planCode } = await prisma.providerPlan.findUniqueOrThrow({ where: { id: server.providerPlanId }, select: { planCode: true } });
  try {
    const result = await provider.createServer({
      regionCode: server.regionCode,
      planCode,
      windowsVersion: server.windowsVersion,
      hostname: server.hostname,
      label: server.id,
      password,
      firstBootScript: firstBootScript({ username: provider.adminUsername, password: provider.passwordMode === "ours" ? password : null, hostname: server.hostname }),
    });
    await prisma.server.update({
      where: { id: server.id },
      data: { providerServerId: result.providerServerId, username: result.username, ...(result.password ? { passwordEnc: encryptSecret(result.password) } : {}) },
    });
    await recordOrderEvent(prisma, {
      orderId: order.id,
      serverId: server.id,
      type: "provisioning.server_requested",
      actor: ACTOR,
      data: { provider: server.providerCode, providerServerId: result.providerServerId },
    });
    return wait();
  } catch (e) {
    if (e instanceof InfraError && e.status === 429) {
      // Rate limited: the request was not taken into account, ask again later.
      await prisma.server.update({ where: { id: server.id }, data: { providerRequestedAt: null } });
      return wait(30);
    }
    if (e instanceof InfraError && e.retryable) return wait(); // unknown outcome: recovered by label in stepCreating
    return failAttempt(order, server, `create_failed: ${errorMessage(e)}`);
  }
}

async function stepCreating(order: LoadedOrder): Promise<StepResult> {
  const server = currentServer(order);
  if (!server || server.status === "failed") return startAttempt(order);
  const [settings, now] = await Promise.all([getSettings(), currentTime()]);
  const provider = getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id });

  if (!server.providerServerId) {
    if (!server.providerRequestedAt) return requestCreation(order, server);
    const found = await provider.findServerByLabel(server.id).catch(() => null);
    if (found) {
      await prisma.server.update({ where: { id: server.id }, data: { providerServerId: found, username: server.username ?? provider.adminUsername } });
      return wait();
    }
    if (now.getTime() - server.providerRequestedAt.getTime() > LOST_CREATION_MS) return failAttempt(order, server, "creation_lost", true);
    return wait();
  }

  const timedOut = isAttemptTimedOut(server.createdAt, now, settings["provisioning.maxDeliveryMinutes"]);
  let info;
  try {
    info = await provider.getServer(server.providerServerId);
  } catch (e) {
    return timedOut ? failAttempt(order, server, `status_unreachable: ${errorMessage(e)}`) : wait();
  }
  if (info.state === "error" || info.state === "missing") return failAttempt(order, server, `provider_state_${info.state}`);
  if (info.state === "running" && info.ipv4) {
    await prisma.$transaction(async (tx) => {
      await tx.server.update({ where: { id: server.id }, data: { ipv4: info.ipv4, ipv6: info.ipv6, status: "configuring" } });
      await transitionOrder(tx, { orderId: order.id, from: "provisioning", to: "configuring", actor: ACTOR, serverId: server.id, message: "Serveur créé, configuration en cours" });
    });
    return wait();
  }
  return timedOut ? failAttempt(order, server, "timeout_creating") : wait();
}

async function stepConfiguring(order: LoadedOrder): Promise<StepResult> {
  const server = currentServer(order);
  if (!server?.providerServerId || server.status !== "configuring") return recoverInconsistent(order, server);
  const [settings, now] = await Promise.all([getSettings(), currentTime()]);
  const timedOut = isAttemptTimedOut(server.createdAt, now, settings["provisioning.maxDeliveryMinutes"]);
  const provider = getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id });
  let info;
  try {
    info = await provider.getServer(server.providerServerId);
  } catch (e) {
    return timedOut ? failAttempt(order, server, `status_unreachable: ${errorMessage(e)}`) : wait();
  }
  if (info.state === "error" || info.state === "missing") return failAttempt(order, server, `provider_state_${info.state}`);
  if (info.osReady) {
    await prisma.$transaction(async (tx) => {
      await tx.server.update({ where: { id: server.id }, data: { status: "verifying", ipv4: info.ipv4 ?? server.ipv4 } });
      await transitionOrder(tx, { orderId: order.id, from: "configuring", to: "verifying", actor: ACTOR, serverId: server.id, message: "Test de la connexion Bureau à distance" });
    });
    return wait();
  }
  return timedOut ? failAttempt(order, server, "timeout_configuring") : wait();
}

async function stepVerifying(order: LoadedOrder): Promise<StepResult> {
  const server = currentServer(order);
  if (!server?.providerServerId || !server.ipv4 || server.status !== "verifying") return recoverInconsistent(order, server);
  const [settings, now] = await Promise.all([getSettings(), currentTime()]);
  const provider = getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id });
  const open = await provider.checkRdp({ providerServerId: server.providerServerId, ipv4: server.ipv4, port: server.rdpPort }).catch(() => false);
  if (open) return deliver(order, server);
  return isAttemptTimedOut(server.createdAt, now, settings["provisioning.maxDeliveryMinutes"]) ? failAttempt(order, server, "rdp_unreachable") : wait();
}

/** The server answers on the RDP port: the order is delivered. */
async function deliver(order: LoadedOrder, server: Server): Promise<StepResult> {
  const now = await currentTime();
  // The rental period starts at delivery.
  const expiresAt = serviceEnd(now, order.durationDays);
  const deliveryMinutes = order.paidAt ? Math.round((now.getTime() - order.paidAt.getTime()) / 60_000) : null;
  await prisma.$transaction(async (tx) => {
    await transitionOrder(tx, {
      orderId: order.id,
      from: "verifying",
      to: "active",
      actor: ACTOR,
      serverId: server.id,
      message: "RDP livré",
      data: { attempt: server.attempt, provider: server.providerCode, deliveryMinutes },
    });
    await tx.server.update({ where: { id: server.id }, data: { status: "ready", readyAt: now, expiresAt } });
    await tx.order.update({ where: { id: order.id }, data: { expiresAt } });
  });
  await refreshDeliveryTime(server.providerCode);
  await sendRdpReadyEmail(server.id);
  return DONE;
}

/** Marks the attempt as failed, releases the server at the provider and tries the next one. */
async function failAttempt(order: LoadedOrder, server: Server, reason: string, alert = false): Promise<StepResult> {
  await prisma.$transaction(async (tx) => {
    await tx.server.update({ where: { id: server.id }, data: { status: "failed", failureReason: reason.slice(0, 500) } });
    await recordOrderEvent(tx, {
      orderId: order.id,
      serverId: server.id,
      type: "provisioning.attempt_failed",
      actor: ACTOR,
      message: reason.slice(0, 500),
      data: { attempt: server.attempt, provider: server.providerCode },
    });
    if (order.status === "configuring" || order.status === "verifying") {
      await transitionOrder(tx, { orderId: order.id, from: order.status, to: "provisioning", actor: ACTOR, serverId: server.id, message: "Essai du fournisseur suivant" });
    }
  });

  // A failed server must not keep costing money.
  if (server.providerServerId) {
    const provider = getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id });
    try {
      await provider.deleteServer(server.providerServerId);
      await prisma.server.update({ where: { id: server.id }, data: { deletedAt: await currentTime() } });
      await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "provisioning.cleanup", actor: ACTOR, data: { deleted: true } });
    } catch (e) {
      await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "provisioning.cleanup_failed", actor: ACTOR, message: errorMessage(e) });
      await sendAdminAlert({
        title: `Serveur à supprimer à la main — ${order.reference}`,
        lines: [
          `La tentative n° ${server.attempt} a échoué (${reason}) et le serveur n'a pas pu être supprimé chez le fournisseur ${server.providerCode}.`,
          `Identifiant chez le fournisseur : ${server.providerServerId}. Supprimez-le depuis sa console pour arrêter la facturation.`,
        ],
        reference: order.reference,
      });
    }
  } else if (alert) {
    await sendAdminAlert({
      title: `Création sans réponse — ${order.reference}`,
      lines: [
        `La demande de création chez ${server.providerCode} (tentative n° ${server.attempt}) est restée sans réponse.`,
        `Vérifiez dans la console du fournisseur qu'aucun serveur nommé ${server.hostname} (étiquette ${server.id}) n'a été créé.`,
      ],
      reference: order.reference,
    });
  }

  const fresh = await load(order.id);
  return fresh ? startAttempt(fresh) : DONE;
}

/** Order and server disagree (e.g. a crash between two writes): restart from the provisioning step. */
async function recoverInconsistent(order: LoadedOrder, server: Server | null): Promise<StepResult> {
  if (server && server.status !== "failed") return failAttempt(order, server, `inconsistent_state: order ${order.status}, server ${server.status}`);
  await prisma.$transaction((tx) =>
    transitionOrder(tx, { orderId: order.id, from: order.status as "configuring" | "verifying", to: "provisioning", actor: ACTOR, message: "Reprise de la livraison" }),
  );
  const fresh = await load(order.id);
  return fresh ? startAttempt(fresh) : DONE;
}

/** No provider can deliver: the order fails, the customer is refunded and both sides are told. */
async function failDelivery(order: LoadedOrder, reason: string): Promise<StepResult> {
  await prisma.$transaction(async (tx) => {
    await transitionOrder(tx, { orderId: order.id, from: order.status, to: "failed", actor: ACTOR, message: reason });
  });

  let refundError: string | null = null;
  try {
    await refundOrder({ orderId: order.id, reason: "Échec de livraison sur tous les fournisseurs", actor: { type: "system" } });
  } catch (e) {
    refundError = errorMessage(e);
  }
  await sendDeliveryFailedEmail(order.id);
  await sendAdminAlert({
    title: `Échec de livraison — ${order.reference}`,
    lines: [
      `Aucun fournisseur n'a pu livrer la commande (${reason}) après ${order.servers.length} tentative(s), dans la ville choisie ni dans le même pays.`,
      refundError ? `Le remboursement automatique a échoué : ${refundError}. À faire à la main.` : "Le remboursement intégral a été demandé automatiquement.",
    ],
    reference: order.reference,
  });
  return DONE;
}

async function hasDispute(orderId: string): Promise<boolean> {
  return (await prisma.payment.count({ where: { orderId, status: "disputed" } })) > 0;
}

/**
 * A payment dispute stops the delivery (docs/RDPFLEX_SPEC.md §12): the
 * server being created is released and no other provider is tried. The
 * admin decides (refund) from the order page.
 */
async function blockForDispute(order: LoadedOrder): Promise<StepResult> {
  const server = currentServer(order);
  if (server && ["creating", "configuring", "verifying"].includes(server.status)) {
    await prisma.server.update({ where: { id: server.id }, data: { status: "failed", failureReason: "payment_disputed" } });
    await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "provisioning.blocked", actor: ACTOR, message: "Litige de paiement : livraison arrêtée" });
    if (server.providerServerId) {
      await getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id })
        .deleteServer(server.providerServerId)
        .then(async () => prisma.server.update({ where: { id: server.id }, data: { deletedAt: await currentTime() } }))
        .catch((e: unknown) => console.error("[provisioning] dispute cleanup:", errorMessage(e)));
    }
  }
  return DONE;
}

/** Observed average delivery time per provider (last 20 deliveries), used to rank providers. */
async function refreshDeliveryTime(code: Server["providerCode"]): Promise<void> {
  const servers = await prisma.server.findMany({
    where: { providerCode: code, readyAt: { not: null } },
    select: { createdAt: true, readyAt: true },
    orderBy: { readyAt: "desc" },
    take: 20,
  });
  if (servers.length === 0) return;
  const minutes = servers.reduce((sum, s) => sum + ((s.readyAt as Date).getTime() - s.createdAt.getTime()) / 60_000, 0) / servers.length;
  await prisma.provider.update({ where: { code }, data: { avgDeliveryMinutes: Math.max(1, Math.round(minutes)) } });
}
