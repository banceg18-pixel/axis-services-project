// Accès à l'API d'administration (/api/admin/*). Formats alignés sur les contrôleurs backend :
// Admin/* (vue d'ensemble, commerçants, personnel, audit), Billing/Admin* (finance), Payments/AdminPaymentController.
import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { api } from '@/lib/api'

export interface Money {
  amount: string
  amount_units: string
}

export interface PageMeta {
  current_page: number
  last_page: number
  total: number
}

/** Pagination des ressources Laravel (meta) ou des réponses manuelles (meta identique). */
export interface Paginated<T> {
  data: T[]
  meta?: Partial<PageMeta>
}

export function pageMeta(meta: Partial<PageMeta> | undefined): PageMeta {
  return { current_page: meta?.current_page ?? 1, last_page: Math.max(1, meta?.last_page ?? 1), total: meta?.total ?? 0 }
}

// --- Santé et vue d'ensemble ---------------------------------------------------------------

export type HealthStatus = 'ok' | 'degraded' | 'down' | 'unknown' | 'not_configured'

export interface HealthCheck {
  status: HealthStatus
  latency_ms?: number
  error?: string
  message?: string
  provider?: string
  network?: string
  connection?: string
  failed_last_24h?: number
  details?: Record<string, unknown>
}

export interface SystemHealth {
  status: 'ok' | 'degraded' | 'down'
  checks: Record<string, HealthCheck>
}

export interface Overview {
  merchants: { total: number; active: number; suspended: number }
  payment_requests: { total: number; live: number; confirmed_live: number }
  confirmed_volume: Money
  needs_attention: { review_required: number; open_reconciliation_cases: number; settlements_to_review: number }
  fees: { calculated: Money; invoiced: Money; collected: Money; unpaid: Money; overdue_invoices: number }
  health: SystemHealth
}

export const useOverview = () =>
  useQuery({ queryKey: ['admin', 'overview'], queryFn: () => api<{ data: Overview }>('/api/admin/overview').then((r) => r.data) })

export const useHealth = () =>
  useQuery({ queryKey: ['admin', 'health'], queryFn: () => api<{ data: SystemHealth }>('/api/admin/health').then((r) => r.data) })

// --- Commerçants ----------------------------------------------------------------------------

export type MerchantStatus = 'active' | 'suspended' | 'closed'

export interface MerchantRow {
  id: string
  name: string
  website: string | null
  billing_email: string | null
  status: MerchantStatus
  payment_requests_count: number
  wallet_addresses_count: number
  created_at: string | null
}

export interface AuditEntry {
  id: string
  action: string
  actor_type: string
  actor_id: string | null
  business_id?: string | null
  subject_type?: string | null
  subject_id?: string | null
  reason: string | null
  before?: unknown
  after?: unknown
  ip?: string | null
  created_at: string | null
}

export interface MerchantDetail {
  id: string
  name: string
  legal_name: string | null
  website: string | null
  country: string | null
  billing_email: string | null
  status: MerchantStatus
  suspended_reason: string | null
  suspended_at: string | null
  created_at: string | null
  members: Array<{ id: string; name: string; email: string; role: string; email_verified: boolean }>
  wallet_addresses: Array<{
    id: string
    address: string
    label: string
    is_primary: boolean
    verification_status: string
    archived_at: string | null
  }>
  payment_activity: Array<{ mode: string; status: string; count: number; received: Money }>
  invoices: Array<{
    id: string
    number: string
    status: string
    period_start: string | null
    period_end: string | null
    total: Money
    amount_paid: Money
    due_at: string | null
  }>
  settlements: Array<{ id: string; tx_hash: string; status: string; mode: string; amount: Money; verified_at: string | null }>
  audit: AuditEntry[]
}

export const useMerchants = (params: { search: string; status: string; page: number }) =>
  useQuery({
    queryKey: ['admin', 'merchants', params],
    queryFn: () => api<Paginated<MerchantRow>>('/api/admin/merchants', { query: params }),
    placeholderData: (previous) => previous,
  })

export const useMerchant = (id: string) =>
  useQuery({
    queryKey: ['admin', 'merchants', id],
    queryFn: () => api<{ data: MerchantDetail }>(`/api/admin/merchants/${encodeURIComponent(id)}`).then((r) => r.data),
  })

// --- Paiements et rapprochement --------------------------------------------------------------

export interface Transfer {
  id: string
  network: string
  token: 'USDT' | 'TRX'
  tx_hash: string
  log_index: number
  from_address: string
  to_address: string
  amount: Money | { amount_sun: string }
  block_number: number | null
  block_timestamp: string | null
  status: string
  finality: string
  is_simulated: boolean
  verified_at: string | null
}

export interface AdminPaymentRequest {
  id: string
  reference: string
  mode: 'test' | 'live'
  status: string
  merchant_order_ref: string | null
  description: string | null
  amount_requested: Money
  amount_expected: Money
  amount_received: Money
  amount_difference: Money & { direction: 'under' | 'over' | 'none' }
  receiving_address?: string
  tx_hashes?: string[]
  fee: (Money & { rate_bps: number | null }) | null
  expires_at: string | null
  late_payment_watch_until: string | null
  detected_at: string | null
  confirmed_at: string | null
  created_at: string | null
}

export interface AdminPaymentDetail extends AdminPaymentRequest {
  status_history: Array<{ from: string | null; to: string; reason: string | null; actor_type: string; at: string | null }>
  payments: Array<{ id: string; attribution: string; attribution_reason: string | null; transfer: Transfer; created_at: string | null }>
}

export interface PaymentDetailResponse {
  data: AdminPaymentDetail
  business: { id: string; name: string; status: string }
  blockchain_events: Array<{
    id: string
    source: string
    dedupe_key: string
    received_at: string | null
    processed_at: string | null
    error: string | null
  }>
  reconciliation_cases: Array<{ id: string; kind: string; status: string; resolution: string | null }>
}

export interface ReconciliationCase {
  id: string
  kind: 'ambiguous' | 'late_payment' | 'unmatched_amount' | string
  status: string
  business: { id: string; name: string } | null
  transfer: Transfer
  candidate_payment_request_ids: string[]
  resolution: string | null
  resolved_at: string | null
  created_at: string | null
}

export const useAdminPayments = (params: { q: string; status: string; mode: string; page: number }) =>
  useQuery({
    queryKey: ['admin', 'payments', params],
    queryFn: () => api<Paginated<AdminPaymentRequest>>('/api/admin/payments', { query: params }),
    placeholderData: (previous) => previous,
  })

export const useAdminPayment = (id: string | null) =>
  useQuery({
    queryKey: ['admin', 'payments', 'detail', id],
    queryFn: () => api<PaymentDetailResponse>(`/api/admin/payments/${encodeURIComponent(id ?? '')}`),
    enabled: id !== null,
  })

export const useReconciliationCases = (status: string, page: number) =>
  useQuery({
    queryKey: ['admin', 'reconciliation', status, page],
    queryFn: () => api<Paginated<ReconciliationCase>>('/api/admin/reconciliation-cases', { query: { status, page } }),
  })

// --- Finance --------------------------------------------------------------------------------

export interface FinanceSummary {
  calculated: Money
  uninvoiced: Money
  invoiced: Money
  collected: Money
  allocated: Money
  unpaid: Money
  overdue: { count: number; amount: Money }
  settlements_review_required: number
  fee_collection_address_configured: boolean
}

export interface AdminInvoice {
  id: string
  number: string
  mode: string
  status: string
  period: { start: string; end: string }
  total: Money
  amount_paid: Money
  outstanding: Money
  issued_at: string | null
  due_at: string | null
}

export interface AdminSettlement {
  id: string
  business_id?: string
  mode: string
  status: string
  tx_hash: string
  amount: Money
  verification_attempts: number
  verified_at: string | null
  rejection_reason: string | null
  from_address?: string | null
  created_at: string
}

export interface FeeRule {
  id: string
  scope: 'default' | 'business'
  business_id: string | null
  rate_bps: number
  fixed_fee: Money
  min_fee: Money
  valid_from: string
  valid_to: string | null
  is_demo_value: boolean
  reason: string | null
}

export interface BillingPolicy {
  cycle: 'weekly' | 'monthly'
  due_days: number
  minimum: Money
  minimum_units: string
  reminder_offsets_days: number[]
  suspension_enabled: boolean
  suspension_after_days: number
}

export const useFinanceSummary = () =>
  useQuery({
    queryKey: ['admin', 'finance', 'summary'],
    queryFn: () => api<{ data: FinanceSummary }>('/api/admin/finance/summary').then((r) => r.data),
  })

export const useAdminInvoices = (params: { status: string; mode: string; page: number }) =>
  useQuery({
    queryKey: ['admin', 'finance', 'invoices', params],
    queryFn: () => api<Paginated<AdminInvoice>>('/api/admin/invoices', { query: params }),
    placeholderData: (previous) => previous,
  })

export const useAdminSettlements = (status: string, page: number) =>
  useQuery({
    queryKey: ['admin', 'finance', 'settlements', status, page],
    queryFn: () => api<Paginated<AdminSettlement>>('/api/admin/settlements', { query: { status, page } }),
  })

export const useFeeRules = () =>
  useQuery({ queryKey: ['admin', 'finance', 'fee-rules'], queryFn: () => api<{ data: FeeRule[] }>('/api/admin/fee-rules').then((r) => r.data) })

export const useBillingPolicy = () =>
  useQuery({
    queryKey: ['admin', 'finance', 'policy'],
    queryFn: () => api<{ data: BillingPolicy }>('/api/admin/billing-policy').then((r) => r.data),
  })

// --- Personnel et audit ---------------------------------------------------------------------

export interface StaffMember {
  id: string
  name: string
  email: string
  is_staff: boolean
  role: string | null
  two_factor_enabled: boolean
}

export interface StaffResponse {
  data: StaffMember[]
  roles: Array<{ key: string; name: string; permissions: string[] }>
}

export const useStaff = () => useQuery({ queryKey: ['admin', 'staff'], queryFn: () => api<StaffResponse>('/api/admin/staff') })

export const useAuditLogs = (params: Record<string, string | number>) =>
  useQuery({
    queryKey: ['admin', 'audit', params],
    queryFn: () => api<Paginated<AuditEntry>>('/api/admin/audit-logs', { query: params }),
    placeholderData: (previous) => previous,
  })

// --- Mutations ------------------------------------------------------------------------------

/** Mutation qui invalide les clés données au succès. */
export function useAdminMutation<TVars, TResult = unknown>(
  request: (vars: TVars) => Promise<TResult>,
  invalidate: QueryKey[],
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: request,
    onSuccess: () => Promise.all(invalidate.map((queryKey) => client.invalidateQueries({ queryKey }))),
  })
}
