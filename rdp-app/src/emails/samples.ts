import type { translator } from "@/i18n/translator";
import {
  buildDeletedEmail,
  buildDeliveryFailedEmail,
  buildOrderReceivedEmail,
  buildRdpReadyEmail,
  buildReactivatedEmail,
  buildReminderEmail,
  buildRenewedEmail,
  buildSuspendedEmail,
  type BuiltEmail,
} from "./builders";

// Every customer email built with sample data: rendered by the unit tests
// (content, no provider name) and previewed in the admin (/admin/emails).

type T = ReturnType<typeof translator>;

export const SAMPLE_PASSWORD = "Ab3!xYz9-Pq7=Rs2#Tu5";

export function sampleEmails(t: T): Array<{ key: string; label: string; email: BuiltEmail }> {
  const expiresAt = new Date("2026-11-05T10:00:00Z");
  const deleteAt = new Date("2026-11-08T10:00:00Z");
  const base = { customerName: "Client Démo", hostname: "MON-RDP", city: "Paris" };
  const access = {
    ...base,
    ipv4: "203.0.113.10",
    port: 3389,
    username: "Administrator",
    password: SAMPLE_PASSWORD,
    windowsVersion: "2022",
    expiresAt,
    spaceUrl: "https://rdpflex.com/espace/rdp/RDP-AB12CD",
    guideUrl: "https://rdpflex.com/guide",
  };
  const lifecycle = { ...base, expiresAt, deleteAt, renewUrl: "https://rdpflex.com/espace/rdp/RDP-AB12CD/renouveler" };
  const order = { customerName: "Client Démo", reference: "RDP-AB12CD", amount: "117,99 €", city: "Paris", orderUrl: "https://rdpflex.com/commande/RDP-AB12CD" };
  return [
    { key: "received", label: "Commande reçue, livraison en cours", email: buildOrderReceivedEmail(t, { ...order, configuration: "Basique · 4 vCPU · 8 Go · 75 Go", durationDays: 30 }) },
    { key: "ready", label: "Votre RDP est prêt (mot de passe dans l'e-mail)", email: buildRdpReadyEmail(t, access) },
    { key: "readyNoPassword", label: "Votre RDP est prêt (mot de passe dans l'espace)", email: buildRdpReadyEmail(t, { ...access, password: null }) },
    { key: "failed", label: "Échec de livraison et remboursement", email: buildDeliveryFailedEmail(t, order) },
    { key: "reminder", label: "Rappel d'expiration (J-3)", email: buildReminderEmail(t, { ...lifecycle, daysLeft: 3 }) },
    { key: "suspended", label: "RDP suspendu (échéance)", email: buildSuspendedEmail(t, lifecycle) },
    { key: "suspendedByUs", label: "RDP suspendu par l'équipe", email: buildSuspendedEmail(t, { ...lifecycle, byUs: true, reason: "Signalement d'abus" }) },
    { key: "reactivated", label: "RDP réactivé", email: buildReactivatedEmail(t, { ...base, expiresAt, spaceUrl: access.spaceUrl }) },
    { key: "deleted", label: "RDP supprimé", email: buildDeletedEmail(t, { ...base, date: deleteAt, orderUrl: "https://rdpflex.com/commander" }) },
    { key: "renewed", label: "Renouvellement confirmé", email: buildRenewedEmail(t, { ...base, amount: "117,99 €", days: 30, newExpiry: deleteAt, reactivated: true, spaceUrl: access.spaceUrl }) },
  ];
}
