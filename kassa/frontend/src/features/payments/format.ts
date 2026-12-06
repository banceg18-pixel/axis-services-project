const dateTime = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const fullDateTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'medium' })

export function formatDateTime(iso: string | null | undefined, full = false): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return (full ? fullDateTime : dateTime).format(date)
}

/** Raccourcit un hash ou une adresse pour l'affichage (la valeur complète reste copiable). */
export function shorten(value: string, head = 6, tail = 4): string {
  return value.length <= head + tail + 1 ? value : `${value.slice(0, head)}…${value.slice(-tail)}`
}

/** Taux en points de base → « 2 % » / « 2,5 % » sans calcul flottant. */
export function formatBps(bps: number): string {
  const whole = Math.trunc(bps / 100)
  const rest = String(Math.abs(bps % 100)).padStart(2, '0').replace(/0+$/, '')
  return `${whole}${rest ? `,${rest}` : ''} %`
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || '?'
}

export const FINALITY_LABEL: Record<string, string> = {
  seen: 'Vue (hors bloc)',
  included: 'Incluse dans un bloc',
  solidified: 'Irréversible (bloc solidifié)',
}

export const ATTRIBUTION_LABEL: Record<string, string> = {
  auto_exact: 'Automatique : montant exact',
  auto_complement: 'Automatique : complément',
  auto_tolerance: 'Automatique : montant tronqué',
  auto_single_candidate: 'Automatique : seule demande active',
  manual: 'Rapprochement manuel',
}
