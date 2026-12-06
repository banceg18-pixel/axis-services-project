// Mode démo : mise en forme des réponses, à l'image des Resources Laravel.

import type { Business } from '@/lib/session'
import type { PaymentRequest, PaymentRequestDetail } from '@/features/payments/api'
import type { MockBusiness } from './db'

export function BusinessResource(b: MockBusiness): Business {
  return {
    id: b.id,
    name: b.name,
    website: b.website,
    legal_name: b.legal_name,
    country: b.country,
    billing_address: b.billing_address,
    billing_email: b.billing_email,
    status: b.status,
    suspended_reason: b.suspended_reason ?? null,
    onboarding_completed_at: b.onboarding_completed_at,
    created_at: b.created_at,
  }
}

/** Version liste d'une demande de paiement (sans historique ni paiements). */
export function PaymentRequestResource(pr: PaymentRequestDetail & { business_id?: string }): PaymentRequest {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- champs internes retirés de la réponse.
  const { status_history, payments, business_id, ...rest } = pr
  return rest
}

export function PaymentRequestDetailResource(pr: PaymentRequestDetail & { business_id?: string }): PaymentRequestDetail {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- champ interne retiré de la réponse.
  const { business_id, ...rest } = pr
  return rest
}

/** Retire `business_id` (ou tout champ interne) d'un objet. */
export function strip<T extends { business_id?: string }>(item: T): Omit<T, 'business_id'> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- champ interne retiré de la réponse.
  const { business_id, ...rest } = item
  return rest
}
