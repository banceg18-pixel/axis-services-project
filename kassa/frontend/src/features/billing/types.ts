// Formes des réponses du module facturation (backend : app/Http/Resources/Billing, app/Domain/Billing/BillingSummary).

import type { InvoiceStatus } from '@/design-system'

/** Montant USDT tel que renvoyé par l'API : décimal + unités de base (10^6). */
export interface Money {
  amount: string
  amount_units: string
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  total: number
  per_page?: number
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface FeeSummary {
  mode: 'test' | 'live'
  rate: {
    rate_bps: number
    fixed_fee: Money
    min_fee: Money
    scope: 'default' | 'business'
    is_demo_value: boolean
    valid_from: string
  }
  current_period: { start: string; end: string }
  onchain: { confirmed_payments_count: number; confirmed_received: Money }
  ledger: {
    eligible_payments_count: number
    eligible_base: Money
    period_fees: Money
    uninvoiced: Money
    invoiced: Money
    paid: Money
    outstanding: Money
    credit: Money
  }
  settlements_pending: number
  next_due: { invoice_id: string; number: string; due_at: string | null; outstanding: Money; status: InvoiceStatus } | null
}

export type FeeEntryType = 'fee' | 'reversal' | 'adjustment'

export interface FeeEntry {
  id: string
  type: FeeEntryType
  mode: string
  amount: Money
  base_amount: Money
  rate_bps: number | null
  payment_request?: { id: string; reference: string; merchant_order_ref: string | null } | null
  invoice_id: string | null
  reverses_entry_id: string | null
  reason: string | null
  created_at: string
}

export interface InvoiceItem {
  id: string
  amount: Money
  type: FeeEntryType
  base_amount: Money
  rate_bps: number | null
  reason: string | null
  payment_request: { id: string; reference: string; merchant_order_ref: string | null } | null
  recorded_at: string
}

export interface InvoiceAllocation {
  settlement_id: string
  amount_allocated: Money
  tx_hash: string
  verified_at: string | null
}

export interface Invoice {
  id: string
  number: string
  mode: string
  status: InvoiceStatus
  period: { start: string; end: string }
  subtotal: Money
  adjustments: Money
  total: Money
  amount_paid: Money
  outstanding: Money
  issued_at: string | null
  due_at: string | null
  paid_at: string | null
  items?: InvoiceItem[]
  settlements?: InvoiceAllocation[]
}

export type SettlementStatus = 'submitted' | 'verifying' | 'confirmed' | 'rejected' | 'review_required'

export interface Settlement {
  id: string
  mode: string
  status: SettlementStatus
  tx_hash: string
  amount: Money
  verification_attempts: number
  verified_at: string | null
  rejection_reason: string | null
  allocations?: Array<{ invoice_id: string; amount_allocated: Money }>
  created_at: string
}

export interface SettlementInstructions {
  configured: boolean
  address: string | null
  network: string
  token: string
  amount_due: Money
  warnings: string[]
}
