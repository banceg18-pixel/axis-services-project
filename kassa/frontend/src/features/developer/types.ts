// Formes des réponses du module développeurs (backend : app/Http/Resources/Developer, NotificationController).

export type KeyMode = 'test' | 'live'

export interface ApiKey {
  id: string
  name: string
  mode: KeyMode
  prefix: string
  redacted_key: string
  scopes: string[]
  status: 'active' | 'revoked' | 'expired'
  last_used_at: string | null
  expires_at: string | null
  revoked_at: string | null
  created_at: string | null
}

/** Réponse de création / rotation : la clé secrète n'est renvoyée qu'à ce moment. */
export interface ApiKeyWithSecret {
  data: ApiKey
  secret: string
  replaced_key_id?: string
}

export interface ApiRequestLog {
  id: string
  method: string
  path: string
  status: number
  ip: string | null
  duration_ms: number | null
  created_at: string
}

export interface WebhookEndpoint {
  id: string
  url: string
  mode: KeyMode
  events: string[]
  status: 'active' | 'disabled'
  consecutive_failures: number
  disabled_at: string | null
  created_at: string | null
}

export interface WebhookDelivery {
  id: string
  event_id: string
  event_type: string
  attempt: number
  status: 'delivered' | 'failed' | 'pending'
  response_status: number | null
  response_excerpt: string | null
  next_attempt_at: string | null
  delivered_at: string | null
  failed_at: string | null
  created_at: string | null
}

export interface AppNotification {
  id: string
  type: string
  title: string
  message: string
  read_at: string | null
  created_at: string | null
}

export interface NotificationPage {
  data: AppNotification[]
  meta: { current_page: number; last_page: number; total: number; unread: number }
}

/** Permissions disponibles (config/kassa_developer.php : api_keys.scopes). */
export const API_SCOPES: Array<{ value: string; label: string }> = [
  { value: 'payment_requests:read', label: 'Lire les demandes de paiement' },
  { value: 'payment_requests:write', label: 'Créer et annuler des demandes de paiement' },
  { value: 'transactions:read', label: 'Lire les transactions' },
  { value: 'invoices:read', label: 'Lire les factures et commissions' },
  { value: 'fees:read', label: 'Lire les commissions' },
  { value: 'webhooks:read', label: 'Lire les webhooks' },
  { value: 'webhooks:write', label: 'Gérer les webhooks' },
]

/** Événements disponibles (config/kassa_developer.php : webhooks.events). */
export const WEBHOOK_EVENTS: Array<{ value: string; label: string }> = [
  { value: 'payment.created', label: 'Demande créée' },
  { value: 'payment.detected', label: 'Paiement détecté' },
  { value: 'payment.confirmed', label: 'Paiement confirmé' },
  { value: 'payment.underpaid', label: 'Montant insuffisant' },
  { value: 'payment.overpaid', label: 'Montant excédentaire' },
  { value: 'payment.expired', label: 'Demande expirée' },
  { value: 'payment.failed', label: 'Paiement échoué' },
  { value: 'payment.cancelled', label: 'Demande annulée' },
  { value: 'payment.review_required', label: 'Vérification manuelle requise' },
  { value: 'invoice.issued', label: 'Facture émise' },
  { value: 'invoice.partially_paid', label: 'Facture partiellement réglée' },
  { value: 'invoice.paid', label: 'Facture réglée' },
  { value: 'invoice.overdue', label: 'Facture en retard' },
]
