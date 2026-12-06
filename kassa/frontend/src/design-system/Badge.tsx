import type { ReactNode } from 'react'
import { cx } from './cx'

export type BadgeTone = 'neutral' | 'warning' | 'brand' | 'success' | 'danger'

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={cx('ks-badge', `ks-badge--${tone}`, className)}>{children}</span>
}

/** Puce réseau/token (fond accent), ex. « USDT », « TRC-20 ». */
export function NetworkChip({ children }: { children: ReactNode }) {
  return <span className="ks-chip">{children}</span>
}

export type PaymentStatus =
  | 'created'
  | 'pending'
  | 'detected'
  | 'confirming'
  | 'confirmed'
  | 'underpaid'
  | 'overpaid'
  | 'expired'
  | 'failed'
  | 'cancelled'
  | 'review_required'

export type InvoiceStatus = 'draft' | 'issued' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled' | 'disputed'

// Libellés et tons de docs/DESIGN_SYSTEM.md §6. Le mot porte le sens, la couleur le renforce.
// eslint-disable-next-line react-refresh/only-export-components -- table de libellés partagée.
export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  created: { label: 'En attente', tone: 'warning' },
  pending: { label: 'En attente', tone: 'warning' },
  detected: { label: 'Détecté', tone: 'brand' },
  confirming: { label: 'Confirmation…', tone: 'brand' },
  confirmed: { label: 'Confirmé', tone: 'success' },
  underpaid: { label: 'Montant insuffisant', tone: 'warning' },
  overpaid: { label: 'Montant excédentaire', tone: 'warning' },
  expired: { label: 'Expiré', tone: 'danger' },
  failed: { label: 'Échoué', tone: 'danger' },
  cancelled: { label: 'Annulé', tone: 'neutral' },
  review_required: { label: 'Vérification manuelle', tone: 'danger' },
}

// eslint-disable-next-line react-refresh/only-export-components -- table de libellés partagée.
export const INVOICE_STATUS: Record<InvoiceStatus, { label: string; tone: BadgeTone }> = {
  draft: { label: 'Brouillon', tone: 'neutral' },
  issued: { label: 'Émise', tone: 'brand' },
  partially_paid: { label: 'Partiellement réglée', tone: 'warning' },
  paid: { label: 'Réglée', tone: 'success' },
  overdue: { label: 'En retard', tone: 'danger' },
  cancelled: { label: 'Annulée', tone: 'neutral' },
  disputed: { label: 'Contestée', tone: 'warning' },
}

export type StatusBadgeProps =
  | { kind: 'payment'; status: PaymentStatus }
  | { kind: 'invoice'; status: InvoiceStatus }

export function StatusBadge(props: StatusBadgeProps) {
  const entry = props.kind === 'payment' ? PAYMENT_STATUS[props.status] : INVOICE_STATUS[props.status]
  // Un statut inconnu (réponse inattendue du serveur) reste lisible au lieu de casser l'écran.
  if (!entry) return <Badge tone="neutral">{String(props.status)}</Badge>
  return <Badge tone={entry.tone}>{entry.label}</Badge>
}
