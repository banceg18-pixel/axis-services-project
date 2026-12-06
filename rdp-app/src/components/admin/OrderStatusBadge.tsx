import type { BadgeTone } from "@/components/ui/StatusBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";

// Admin labels of the order and payment statuses (French, internal).

const ORDER: Record<string, { label: string; tone: BadgeTone }> = {
  draft: { label: "Brouillon", tone: "neutral" },
  quoted: { label: "Devis", tone: "neutral" },
  awaiting_payment: { label: "Paiement en cours", tone: "info" },
  paid: { label: "Payée", tone: "info" },
  provisioning: { label: "Création", tone: "info" },
  configuring: { label: "Configuration", tone: "info" },
  verifying: { label: "Vérification", tone: "info" },
  active: { label: "Active", tone: "success" },
  suspended: { label: "Suspendue", tone: "warning" },
  deleted: { label: "Supprimée", tone: "neutral" },
  failed: { label: "Échec", tone: "danger" },
  refunded: { label: "Remboursée", tone: "neutral" },
};

const PAYMENT: Record<string, { label: string; tone: BadgeTone }> = {
  pending: { label: "En attente", tone: "info" },
  succeeded: { label: "Réussi", tone: "success" },
  failed: { label: "Échoué", tone: "danger" },
  expired: { label: "Expiré", tone: "neutral" },
  refunded: { label: "Remboursé", tone: "neutral" },
  partially_refunded: { label: "Remboursé en partie", tone: "warning" },
  disputed: { label: "Litige", tone: "danger" },
};

export const ORDER_STATUS_OPTIONS = Object.entries(ORDER).map(([value, { label }]) => ({ value, label }));

export function OrderStatusBadge({ status }: { status: string }) {
  const s = ORDER[status] ?? { label: status, tone: "neutral" as const };
  return <StatusBadge tone={s.tone}>{s.label}</StatusBadge>;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const s = PAYMENT[status] ?? { label: status, tone: "neutral" as const };
  return <StatusBadge tone={s.tone}>{s.label}</StatusBadge>;
}
