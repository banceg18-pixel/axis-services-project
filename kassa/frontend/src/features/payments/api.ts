import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PaymentStatus } from '@/design-system'
import { api, getMode } from '@/lib/api'

// Types alignés sur backend/app/Http/Resources/Payments/*. Montants : chaînes d'unités (10^6), jamais de float.

export interface Money {
  amount: string
  amount_units: string
}

export interface PaymentRequest {
  id: string
  object: 'payment_request'
  reference: string
  mode: 'test' | 'live'
  status: PaymentStatus
  merchant_order_ref: string | null
  description: string | null
  amount_requested: Money
  amount_expected: Money
  amount_received: Money
  amount_difference: Money & { direction: 'under' | 'over' | 'none' }
  currency: 'USDT'
  network: string
  receiving_address?: string
  hosted_url: string
  return_url: string | null
  tx_hashes?: string[]
  fee: (Money & { rate_bps: number | null }) | null
  expires_at: string | null
  late_payment_watch_until: string | null
  detected_at: string | null
  confirmed_at: string | null
  underpaid_accepted_at: string | null
  created_via: 'dashboard' | 'api'
  created_at: string | null
}

export interface Transfer {
  id: string
  object: 'transfer'
  network: string
  token: 'USDT' | 'TRX'
  tx_hash: string
  log_index: number
  from_address: string
  to_address: string
  amount: Money | { amount_sun: string }
  block_number: number | null
  block_timestamp: string | null
  status: 'success' | 'reverted'
  finality: 'seen' | 'included' | 'solidified'
  is_simulated: boolean
  payment_request_id?: string | null
  verified_at: string | null
}

export interface PaymentRequestDetail extends PaymentRequest {
  status_history: Array<{ from: string | null; to: PaymentStatus; reason: string | null; actor_type: string; at: string | null }>
  payments: Array<{ id: string; attribution: string; attribution_reason: string | null; transfer: Transfer; created_at: string | null }>
}

export interface Paginated<T> {
  data: T[]
  meta: { current_page: number; last_page: number; per_page: number; total: number }
}

export interface PublicPayment {
  reference: string
  merchant_name: string
  description: string | null
  merchant_order_ref: string | null
  amount_expected: Money
  amount_received: Money
  amount_remaining: Money
  token: 'USDT'
  network: string
  receiving_address: string
  status: PaymentStatus
  expires_at: string | null
  detected_at: string | null
  confirmed_at: string | null
  is_test: boolean
  provider_degraded: boolean
  return_url: string | null
}

export interface PaymentRequestFilters {
  status?: string
  q?: string
  from?: string
  to?: string
  sort?: 'created_at' | '-created_at' | 'amount' | '-amount'
  page?: number
  per_page?: number
}

export interface CreatePaymentRequestInput {
  amount: string
  merchant_order_ref?: string
  description?: string
  expires_in_minutes?: number
  return_url?: string
}

export const SIMULATION_SCENARIOS = [
  { value: 'exact', label: 'Montant exact' },
  { value: 'partial', label: 'Paiement partiel' },
  { value: 'over', label: 'Paiement excédentaire' },
  { value: 'late', label: 'Paiement tardif' },
  { value: 'duplicate', label: 'Événement reçu deux fois' },
  { value: 'failed', label: 'Transaction échouée' },
  { value: 'wrong_token', label: 'Mauvais token' },
  { value: 'wrong_recipient', label: 'Mauvais destinataire' },
  { value: 'trx_native', label: 'TRX natif au lieu d\'USDT' },
] as const

export type SimulationScenario = (typeof SIMULATION_SCENARIOS)[number]['value']

/** Statuts après lesquels plus rien ne change sans intervention (la page publique arrête d'interroger). */
export const FINAL_STATUSES: PaymentStatus[] = ['confirmed', 'overpaid', 'failed', 'cancelled']

const DASHBOARD = '/api/dashboard'

/** Les clés incluent le mode : test et production ne partagent jamais leur cache. */
export const paymentKeys = {
  all: ['payments'] as const,
  list: (filters: PaymentRequestFilters) => ['payments', getMode(), 'list', filters] as const,
  detail: (id: string) => ['payments', getMode(), 'detail', id] as const,
  transfers: (kind: 'attributed' | 'unattributed', page: number) => ['payments', getMode(), 'transfers', kind, page] as const,
  publicPayment: (reference: string) => ['public-payment', reference] as const,
}

export function usePaymentRequests(filters: PaymentRequestFilters, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: paymentKeys.list(filters),
    queryFn: ({ signal }) =>
      api<Paginated<PaymentRequest>>(`${DASHBOARD}/payment-requests`, { query: { ...filters }, signal }),
    placeholderData: (previous) => previous,
    enabled: options.enabled ?? true,
  })
}

export function usePaymentRequest(id: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.detail(id ?? ''),
    queryFn: ({ signal }) =>
      api<{ data: PaymentRequestDetail }>(`${DASHBOARD}/payment-requests/${id}`, { signal }).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useTransfers(kind: 'attributed' | 'unattributed', page: number) {
  return useQuery({
    queryKey: paymentKeys.transfers(kind, page),
    queryFn: ({ signal }) =>
      kind === 'unattributed'
        ? api<Paginated<Transfer>>(`${DASHBOARD}/transfers/unattributed`, { query: { page }, signal })
        : api<Paginated<Transfer>>(`${DASHBOARD}/transfers`, { query: { attributed: 'true', page }, signal }),
    placeholderData: (previous) => previous,
  })
}

function useInvalidatePayments() {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: paymentKeys.all })
}

export function useCreatePaymentRequest() {
  const invalidate = useInvalidatePayments()
  return useMutation({
    mutationFn: (input: CreatePaymentRequestInput) =>
      api<{ data: PaymentRequest }>(`${DASHBOARD}/payment-requests`, { method: 'POST', body: input }).then((r) => r.data),
    onSuccess: invalidate,
  })
}

export function usePaymentAction(id: string) {
  const invalidate = useInvalidatePayments()
  return useMutation({
    mutationFn: (action: 'cancel' | 'accept-underpaid') =>
      api<{ data: PaymentRequest }>(`${DASHBOARD}/payment-requests/${id}/${action}`, { method: 'POST' }),
    onSuccess: invalidate,
  })
}

export function useSimulatePayment(id: string) {
  const invalidate = useInvalidatePayments()
  return useMutation({
    mutationFn: (scenario: SimulationScenario) =>
      api<{ simulated: true; scenario: string; tx_hash: string }>(`${DASHBOARD}/payment-requests/${id}/simulate`, {
        method: 'POST',
        body: { scenario },
      }),
    onSuccess: invalidate,
  })
}

export function usePublicPayment(reference: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.publicPayment(reference ?? ''),
    queryFn: ({ signal }) =>
      api<{ data: PublicPayment }>(`/api/public/pay/${encodeURIComponent(reference ?? '')}`, { signal }).then((r) => r.data),
    enabled: Boolean(reference),
    // Statut en direct tant qu'il peut encore évoluer ; arrêt en statut final.
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status && FINAL_STATUSES.includes(status) ? false : 5000
    },
    refetchIntervalInBackground: false,
  })
}
