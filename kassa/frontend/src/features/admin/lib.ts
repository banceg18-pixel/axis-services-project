// Utilitaires de la console d'administration : permissions, dates, saisie de taux.
import { useSession } from '@/lib/session'
import { ApiError } from '@/lib/api'

/** Clés de permission (miroir de backend/app/Enums/AdminPermission.php). */
export const PERM = {
  viewDashboard: 'dashboard.view',
  viewMerchants: 'merchants.view',
  manageMerchants: 'merchants.manage',
  viewPayments: 'payments.view',
  reconcilePayments: 'payments.reconcile',
  viewFinance: 'finance.view',
  manageFinance: 'finance.manage',
  manageFeeRules: 'fees.manage',
  manageSettings: 'settings.manage',
  manageStaff: 'staff.manage',
  viewAudit: 'audit.view',
} as const

/** Lit `user.admin_permissions` de la session ; toute forme inattendue donne « aucune permission ». */
export function extractPermissions(session: unknown): string[] {
  const pick = (value: unknown): string[] | undefined =>
    Array.isArray(value) && value.every((v) => typeof v === 'string') ? value : undefined
  if (!session || typeof session !== 'object') return []
  const root = session as Record<string, unknown>
  const data = (root.data ?? root) as Record<string, unknown>
  const user = (data.user ?? {}) as Record<string, unknown>
  return pick(data.admin_permissions) ?? pick(user.admin_permissions) ?? []
}

/** Permissions de l'utilisateur courant. Le serveur reste l'autorité : on masque seulement ce qu'il refuserait. */
export function usePermissions() {
  const { data } = useSession()
  const permissions = extractPermissions(data)
  return {
    permissions,
    can: (permission: string) => permissions.includes('*') || permissions.includes(permission),
  }
}

const dateTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
const dateOnly = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateTime.format(date)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime()) ? value : dateOnly.format(date)
}

/**
 * Convertit un pourcentage saisi (« 2,5 », « 2.5 », « 0,01 ») en points de base entiers, sans passer
 * par un nombre flottant : 2,5 % → 250. Au plus deux décimales (1 bps = 0,01 %). Renvoie null si invalide.
 */
export function percentToBps(input: string): number | null {
  const match = /^(\d{1,3})(?:[.,](\d{1,2}))?$/.exec(input.trim())
  if (!match) return null
  const whole = match[1] ?? '0'
  const fraction = (match[2] ?? '').padEnd(2, '0')
  const bps = Number.parseInt(whole, 10) * 100 + Number.parseInt(fraction, 10)
  return bps <= 10000 ? bps : null
}

/** 250 → « 2,50 % ». */
export function bpsToPercent(bps: number): string {
  const whole = Math.trunc(bps / 100)
  const fraction = String(bps % 100).padStart(2, '0')
  return `${whole},${fraction} %`
}

/** Message lisible d'une erreur d'API ; les refus d'autorisation sont explicités. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) return `Action refusée par le serveur : ${error.message}`
    if (error.status === 422) {
      const first = Object.values(error.fieldErrors)[0]?.[0]
      return first ?? error.message
    }
    return error.message
  }
  return 'Une erreur inattendue est survenue.'
}

/** Identifiant tronqué pour l'affichage (hash, ULID). */
export function shortId(value: string, keep = 8): string {
  return value.length > keep * 2 + 1 ? `${value.slice(0, keep)}…${value.slice(-keep)}` : value
}
