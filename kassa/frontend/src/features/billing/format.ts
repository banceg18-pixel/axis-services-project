import type { BadgeTone } from '@/design-system'
import type { FeeEntryType, SettlementStatus } from './types'

/** Taux en points de base → « 2 % », « 2,5 % », « 1,99 % » (arithmétique entière, pas de flottant). */
export function formatRateBps(bps: number): string {
  const whole = Math.trunc(bps / 100)
  const fraction = String(Math.abs(bps % 100)).padStart(2, '0').replace(/0+$/, '')
  return `${whole}${fraction ? `,${fraction}` : ''} %`
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** Période facturée : dates calendaires (AAAA-MM-JJ) affichées sans décalage de fuseau. */
export function formatPeriod(start: string, end: string): string {
  const day = (value: string) => {
    const [y, m, d] = value.split('-').map((part) => Number.parseInt(part, 10))
    if (!y || !m || !d) return value
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  }
  return `${day(start)} – ${day(end)}`
}

export const FEE_ENTRY_TYPE: Record<FeeEntryType, string> = {
  fee: 'Commission',
  reversal: 'Contre-passation',
  adjustment: 'Ajustement',
}

export const SETTLEMENT_STATUS: Record<SettlementStatus, { label: string; tone: BadgeTone }> = {
  submitted: { label: 'Soumis', tone: 'neutral' },
  verifying: { label: 'Vérification en cours', tone: 'brand' },
  confirmed: { label: 'Confirmé', tone: 'success' },
  rejected: { label: 'Rejeté', tone: 'danger' },
  review_required: { label: 'Contrôle manuel', tone: 'warning' },
}

/** Tronque un hash de transaction pour l'affichage (la valeur complète reste copiable). */
export function shortHash(hash: string): string {
  return hash.length > 16 ? `${hash.slice(0, 8)}…${hash.slice(-6)}` : hash
}
