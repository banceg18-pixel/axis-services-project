// Mode démo : console d'administration (/api/admin/*). Formats alignés sur Admin/*, Billing/Admin* et
// Payments/AdminPaymentController. Les données commerçants viennent de la base partagée ; l'état propre
// à l'administration (journal d'audit, règles, politique, réglages, rapprochements) vit dans `db.admin`.

import type { PaymentStatus } from '@/design-system'
import type { AuditEntry, BillingPolicy, FeeRule, HealthCheck, SystemHealth } from '@/features/admin/api'
import type { Transfer } from '@/features/payments/api'
import type { FeeEntry, Invoice, Settlement } from '@/features/billing/types'
import {
  DEMO_RATE_BPS,
  KASSA_FEE_ADDRESS,
  defaultPreferences,
  fakeTronAddress,
  isoAgo,
  money,
  nowIso,
  randomAlnum,
  randomHex,
  recordFee,
  setStatus,
  toUnits,
  ulid,
  units,
  type MockBusiness,
  type MockDb,
  type MockUser,
} from './db'
import { PaymentRequestDetailResource, PaymentRequestResource, strip } from './resources'
import { byNewest, created, fail, invalid, notFound, paginate, requireStaff, route, type MockRequest } from './server'

// ── État d'administration ────────────────────────────────────────────────────

type Owned<T> = T & { business_id: string }
type PaymentRequestRow = MockDb['payment_requests'][number]

interface StoredRule extends FeeRule {
  created_by: string | null
}

interface StoredPolicy {
  cycle: BillingPolicy['cycle']
  due_days: number
  minimum_units: string
  reminder_offsets_days: number[]
  suspension_enabled: boolean
  suspension_after_days: number
}

interface StoredCase {
  id: string
  kind: string
  status: 'open' | 'resolved' | 'dismissed'
  business_id: string | null
  transfer: Transfer
  candidate_payment_request_ids: string[]
  resolution: string | null
  resolved_by: string | null
  resolved_at: string | null
  created_at: string
}

interface AdminState {
  seeded: boolean
  audit: AuditEntry[]
  fee_rules: StoredRule[]
  billing_policy: StoredPolicy
  settings: { fee_collection_address: string | null; wallet_verification_address: string | null }
  reconciliation_cases: StoredCase[]
  suspended_at: Record<string, string>
  settlement_from: Record<string, string>
}

/** Miroir de AdminPermission::roles() (backend/app/Enums/AdminPermission.php). */
const ROLES: Array<{ key: string; name: string; permissions: string[] }> = [
  { key: 'finance', name: 'Finance', permissions: ['dashboard.view', 'merchants.view', 'payments.view', 'finance.view', 'finance.manage', 'fees.manage', 'audit.view'] },
  { key: 'operations', name: 'Opérations', permissions: ['dashboard.view', 'merchants.view', 'merchants.manage', 'payments.view', 'payments.reconcile', 'audit.view'] },
  { key: 'read_only', name: 'Lecture seule', permissions: ['dashboard.view', 'merchants.view', 'payments.view', 'finance.view', 'audit.view'] },
  { key: 'super_admin', name: 'Super administrateur', permissions: ['*'] },
  { key: 'support', name: 'Support', permissions: ['dashboard.view', 'merchants.view', 'payments.view', 'finance.view'] },
]

const DEMO_RULE_REASON = 'Valeur de démonstration issue de la configuration — tarif non approuvé.'
const DEMO_IP = '203.0.113.24'

function adminState(req: MockRequest): AdminState {
  const a = req.db.admin as Partial<AdminState>
  a.audit ??= []
  a.fee_rules ??= []
  a.billing_policy ??= {
    cycle: 'monthly',
    due_days: 14,
    minimum_units: '1000000',
    reminder_offsets_days: [-3, 0, 3, 7],
    suspension_enabled: false,
    suspension_after_days: 30,
  }
  a.settings ??= { fee_collection_address: KASSA_FEE_ADDRESS, wallet_verification_address: null }
  a.reconciliation_cases ??= []
  a.suspended_at ??= {}
  a.settlement_from ??= {}
  const state = a as AdminState
  if (!state.seeded) {
    state.seeded = true
    seed(req.db, state)
  }
  return state
}

function demoUser(name: string, email: string, role: string | null, twoFactor: boolean, ageMinutes: number): MockUser {
  return {
    id: ulid(),
    name,
    email,
    password: randomAlnum(24),
    email_verified: true,
    two_factor: twoFactor,
    is_staff: role !== null,
    admin_role: role,
    business_id: null,
    google: false,
    created_at: isoAgo(ageMinutes),
    notification_preferences: defaultPreferences(),
  }
}

function newTransfer(to: string, amountUnits: bigint, at: string, simulated: boolean): Transfer {
  return {
    id: ulid(),
    object: 'transfer',
    network: 'TRON',
    token: 'USDT',
    tx_hash: randomHex(64),
    log_index: 0,
    from_address: fakeTronAddress(),
    to_address: to,
    amount: money(amountUnits),
    block_number: 70_000_000 + Math.floor(Math.random() * 1_000_000),
    block_timestamp: at,
    status: 'success',
    finality: 'solidified',
    is_simulated: simulated,
    payment_request_id: null,
    verified_at: at,
  } as Transfer
}

/** Données de démonstration de la console, créées au premier accès. */
function seed(db: MockDb, a: AdminState) {
  const superAdmin = db.users.find((u) => u.is_staff && u.admin_role === 'super_admin')
  const merchant = db.users.find((u) => u.business_id !== null)
  const business = db.businesses[0]

  // Équipe : quelques membres supplémentaires et un compte Kassa invitable.
  const extra = [
    demoUser('Sophie Bernard', 'sophie.bernard@kassa.test', 'finance', true, 26_000),
    demoUser('Karim Haddad', 'karim.haddad@kassa.test', 'operations', true, 24_000),
    demoUser('Julie Moreau', 'julie.moreau@kassa.test', 'support', false, 6_000),
    demoUser('Thomas Petit', 'thomas.petit@kassa.test', null, false, 3_000),
  ]
  for (const user of extra) if (!db.users.some((u) => u.email === user.email)) db.users.push(user)

  a.fee_rules.push({
    id: ulid(),
    scope: 'default',
    business_id: null,
    rate_bps: DEMO_RATE_BPS,
    fixed_fee: money(0),
    min_fee: money(0),
    valid_from: isoAgo(30_000),
    valid_to: null,
    is_demo_value: true,
    reason: DEMO_RULE_REASON,
    created_by: null,
  })

  const log = (entry: Partial<AuditEntry> & { action: string; created_at: string | null }) =>
    a.audit.push({
      id: ulid(),
      actor_type: 'admin',
      actor_id: superAdmin?.id ?? null,
      business_id: null,
      subject_type: null,
      subject_id: null,
      reason: null,
      before: null,
      after: null,
      ip: DEMO_IP,
      ...entry,
    })

  log({ action: 'fee_rule.created', actor_type: 'system', actor_id: null, ip: null, subject_type: 'fee_rule', subject_id: a.fee_rules[0]?.id ?? null, reason: DEMO_RULE_REASON, after: { rate_bps: DEMO_RATE_BPS }, created_at: isoAgo(30_000) })
  log({ action: 'platform_setting.updated', subject_type: 'platform_setting', subject_id: 'fee_collection_address', reason: 'Configuration initiale de la plateforme.', before: { value: null }, after: { value: KASSA_FEE_ADDRESS }, created_at: isoAgo(29_000) })
  const finance = db.users.find((u) => u.email === 'sophie.bernard@kassa.test')
  const ops = db.users.find((u) => u.email === 'karim.haddad@kassa.test')
  if (finance) log({ action: 'staff.role_granted', subject_type: 'user', subject_id: finance.id, reason: 'Arrivée dans l’équipe finance.', before: { is_staff: false, role: null }, after: { is_staff: true, role: 'finance' }, created_at: isoAgo(26_000) })
  if (ops) log({ action: 'staff.role_granted', subject_type: 'user', subject_id: ops.id, reason: 'Responsable des opérations et du rapprochement.', before: { is_staff: false, role: null }, after: { is_staff: true, role: 'operations' }, created_at: isoAgo(24_000) })
  if (business && merchant) {
    log({ action: 'merchant.registered', actor_type: 'user', actor_id: merchant.id, business_id: business.id, subject_type: 'business', subject_id: business.id, created_at: business.created_at })
    log({ action: 'business.onboarding_completed', actor_type: 'user', actor_id: merchant.id, business_id: business.id, subject_type: 'business', subject_id: business.id, created_at: business.onboarding_completed_at ?? business.created_at })
    const wallet = db.wallets.find((w) => w.business_id === business.id && w.is_primary)
    if (wallet) log({ action: 'wallet.verified', actor_type: 'user', actor_id: merchant.id, business_id: business.id, subject_type: 'wallet_address', subject_id: wallet.id, after: { method: 'signature' }, created_at: wallet.verification.verified_at ?? wallet.created_at })
  }
  for (const invoice of db.invoices) {
    log({ action: 'invoice.issued', actor_type: 'system', actor_id: null, ip: null, business_id: invoice.business_id, subject_type: 'invoice', subject_id: invoice.id, after: { number: invoice.number, total: invoice.total.amount }, created_at: invoice.issued_at ?? nowIso() })
  }

  // Rapprochements : le transfert de la demande en vérification manuelle, et un paiement tardif.
  const review = db.payment_requests.find((p) => p.status === 'review_required')
  const reviewTransfer = review?.payments[0]?.transfer
  if (review && reviewTransfer) {
    const sibling = db.payment_requests.find((p) => p.id !== review.id && p.business_id === review.business_id && p.mode === review.mode && p.status === 'pending')
    a.reconciliation_cases.push({
      id: ulid(),
      kind: 'ambiguous',
      status: 'open',
      business_id: review.business_id,
      transfer: strip(reviewTransfer as Transfer & { business_id?: string }) as Transfer,
      candidate_payment_request_ids: sibling ? [review.id, sibling.id] : [review.id],
      resolution: null,
      resolved_by: null,
      resolved_at: null,
      created_at: reviewTransfer.block_timestamp ?? review.created_at ?? nowIso(),
    })
  }
  const expired = db.payment_requests.find((p) => p.status === 'expired' && p.payments.length === 0)
  if (expired?.receiving_address && expired.expires_at) {
    const at = new Date(new Date(expired.expires_at).getTime() + 95 * 60_000).toISOString()
    a.reconciliation_cases.push({
      id: ulid(),
      kind: 'late_payment',
      status: 'open',
      business_id: expired.business_id,
      transfer: newTransfer(expired.receiving_address, units(expired.amount_expected), at, expired.mode === 'test'),
      candidate_payment_request_ids: [expired.id],
      resolution: null,
      resolved_by: null,
      resolved_at: null,
      created_at: at,
    })
  }

  // Un règlement de facture envoyé depuis une adresse non vérifiée, à contrôler.
  const invoice = db.invoices.find((i) => i.status === 'issued' && units(i.outstanding) > 0n)
  if (invoice && !db.settlements.some((s) => s.business_id === invoice.business_id)) {
    const settlement: Owned<Settlement> = {
      business_id: invoice.business_id,
      id: ulid(),
      mode: invoice.mode,
      status: 'review_required',
      tx_hash: randomHex(64),
      amount: invoice.outstanding,
      verification_attempts: 1,
      verified_at: isoAgo(300),
      rejection_reason: null,
      allocations: [],
      created_at: isoAgo(320),
    }
    db.settlements.push(settlement)
    a.settlement_from[settlement.id] = fakeTronAddress()
    log({ action: 'settlement.review_required', actor_type: 'system', actor_id: null, ip: null, business_id: invoice.business_id, subject_type: 'settlement', subject_id: settlement.id, reason: 'Transfert vérifié on-chain depuis une adresse non vérifiée.', created_at: isoAgo(300) })
  }
}

// ── Utilitaires ──────────────────────────────────────────────────────────────

interface AuditInput {
  business_id?: string | null
  subject_type?: string | null
  subject_id?: string | null
  reason?: string | null
  before?: unknown
  after?: unknown
}

function audit(req: MockRequest, actor: MockUser, action: string, input: AuditInput) {
  adminState(req).audit.push({
    id: ulid(),
    action,
    actor_type: 'admin',
    actor_id: actor.id,
    business_id: input.business_id ?? null,
    subject_type: input.subject_type ?? null,
    subject_id: input.subject_id ?? null,
    reason: input.reason ?? null,
    before: input.before ?? null,
    after: input.after ?? null,
    ip: DEMO_IP,
    created_at: nowIso(),
  })
}

function str(req: MockRequest, key: string): string {
  const value = req.body[key]
  return typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''
}

/** Motif obligatoire (ReasonRequest : 5 à 1000 caractères). */
function reasonOf(req: MockRequest): string {
  const reason = str(req, 'reason')
  if (reason.length < 5) invalid('reason', 'Le motif est obligatoire (5 caractères minimum).')
  if (reason.length > 1000) invalid('reason', 'Le motif ne peut pas dépasser 1000 caractères.')
  return reason
}

const sum = <T>(items: T[], pick: (item: T) => bigint) => items.reduce((total, item) => total + pick(item), 0n)
const OPEN_INVOICE = ['issued', 'partially_paid', 'overdue', 'disputed']
const TRON_FORMAT = /^T[1-9A-HJ-NP-Za-km-z]{33}$/

function findBusiness(req: MockRequest, id: string): MockBusiness {
  return req.db.businesses.find((b) => b.id === id) ?? notFound()
}

/** Factures ouvertes dont l'échéance est passée → « en retard ». */
function refreshOverdue(db: MockDb) {
  const now = Date.now()
  for (const i of db.invoices) {
    if ((i.status === 'issued' || i.status === 'partially_paid') && i.due_at && new Date(i.due_at).getTime() < now) i.status = 'overdue'
  }
}

const invoiceResource = (i: Owned<Invoice>) => strip(i)

function settlementResource(req: MockRequest, s: Owned<Settlement>) {
  return {
    id: s.id,
    object: 'settlement',
    business_id: s.business_id,
    mode: s.mode,
    status: s.status,
    tx_hash: s.tx_hash,
    amount: s.amount,
    verification_attempts: s.verification_attempts,
    verified_at: s.verified_at,
    rejection_reason: s.rejection_reason,
    from_address: adminState(req).settlement_from[s.id] ?? null,
    allocations: s.allocations ?? [],
    created_at: s.created_at,
  }
}

function caseResource(req: MockRequest, c: StoredCase) {
  const business = c.business_id ? req.db.businesses.find((b) => b.id === c.business_id) : undefined
  return {
    id: c.id,
    kind: c.kind,
    status: c.status,
    business: business ? { id: business.id, name: business.name } : null,
    transfer: c.transfer,
    candidate_payment_request_ids: c.candidate_payment_request_ids,
    resolution: c.resolution,
    resolved_at: c.resolved_at,
    created_at: c.created_at,
  }
}

function policyResource(p: StoredPolicy): BillingPolicy {
  return { minimum: money(p.minimum_units), ...p }
}

function systemHealth(): SystemHealth {
  const checks: Record<string, HealthCheck> = {
    database: { status: 'ok', latency_ms: 2 + Math.floor(Math.random() * 4) },
    cache: { status: 'ok', latency_ms: 1 + Math.floor(Math.random() * 2) },
    queue: { status: 'ok', connection: 'database', failed_last_24h: 0 },
    blockchain: { status: 'ok', provider: 'simulated', network: 'nile', details: { healthy: true, mode: 'simulated', latest_block: 70_000_000 + Math.floor(Date.now() / 3000) % 1_000_000 } },
  }
  return { status: 'ok', checks }
}

function staffResource(u: MockUser) {
  return { id: u.id, name: u.name, email: u.email, is_staff: u.is_staff, role: u.is_staff ? u.admin_role : null, two_factor_enabled: u.two_factor }
}

/** Attribue un transfert à une demande (ManualReconciliation + PaymentMatcher, attribution « manual »). */
function attribute(req: MockRequest, staff: MockUser, c: StoredCase, pr: PaymentRequestRow, reason: string) {
  const t = c.transfer
  if (pr.receiving_address !== t.to_address || pr.mode !== (t.is_simulated ? 'test' : 'live')) {
    invalid('payment_request_id', "Cette demande ne correspond pas à l'adresse ou au mode du transfert.")
  }
  if (t.status !== 'success' || t.finality !== 'solidified') fail(409, 'Le transfert doit être réussi et solidifié avant attribution.', 'transfer_not_final')
  if (pr.status === 'expired') setStatus(pr, 'review_required', reason, 'admin')
  if (!['pending', 'underpaid', 'review_required'].includes(pr.status)) fail(409, 'Cette demande ne peut plus recevoir de transfert.', 'request_not_attributable')

  const before = { status: pr.status, amount_received: pr.amount_received.amount }
  const at = nowIso()
  const existing = pr.payments.find((p) => p.transfer.tx_hash === t.tx_hash && p.transfer.log_index === t.log_index)
  if (existing) {
    existing.attribution = 'manual'
    existing.attribution_reason = reason
  } else {
    const transfer = { ...t, payment_request_id: pr.id } as Transfer
    pr.payments.push({ id: ulid(), attribution: 'manual', attribution_reason: reason, transfer, created_at: at })
    pr.tx_hashes = [...(pr.tx_hashes ?? []), t.tx_hash]
    req.db.transfers.push({ ...transfer, business_id: pr.business_id })
    pr.amount_received = money(units(pr.amount_received) + units(t.amount as { amount_units: string }))
  }
  const diff = units(pr.amount_received) - units(pr.amount_expected)
  pr.amount_difference = { ...money(diff < 0n ? -diff : diff), direction: diff < 0n ? 'under' : diff > 0n ? 'over' : 'none' }
  pr.detected_at ??= t.block_timestamp ?? at
  const to: PaymentStatus = diff < 0n ? 'underpaid' : diff > 0n ? 'overpaid' : 'confirmed'
  setStatus(pr, to, reason, 'admin', at)
  if (to === 'confirmed' || to === 'overpaid') {
    pr.confirmed_at ??= at
    recordFee(req.db, pr, at)
  }
  audit(req, staff, 'reconciliation.resolved', {
    business_id: pr.business_id,
    subject_type: 'payment_request',
    subject_id: pr.id,
    reason,
    before,
    after: { transfer: t.tx_hash, amount: (t.amount as { amount: string }).amount, case_id: c.id, status: pr.status },
  })
}

/** Facture d'une période pour un commerçant (InvoiceGenerator::generateFor) ; null si rien à facturer. */
function generateInvoice(req: MockRequest, staff: MockUser, businessId: string, start: string, end: string, mode: string): Owned<Invoice> | null {
  const db = req.db
  const existing = db.invoices.find((i) => i.business_id === businessId && i.mode === mode && i.period.start === start && i.period.end === end && i.status !== 'cancelled')
  if (existing) return existing

  const entries = db.fee_entries.filter((f) => f.business_id === businessId && f.mode === mode && f.invoice_id === null && f.created_at.slice(0, 10) <= end)
  const total = sum(entries, (f) => units(f.amount))
  const policy = adminState(req).billing_policy
  const minimum = BigInt(policy.minimum_units)
  if (entries.length === 0 || total < (minimum > 1n ? minimum : 1n)) return null

  const adjustments = sum(entries.filter((f) => f.type === 'adjustment'), (f) => units(f.amount))
  const year = new Date().getFullYear()
  const prefix = mode === 'test' ? `KSA-T-${year}-` : `KSA-${year}-`
  const seq = db.invoices.filter((i) => i.number.startsWith(prefix)).length + 1
  const issuedAt = nowIso()
  const invoice: Owned<Invoice> = {
    business_id: businessId,
    id: ulid(),
    number: `${prefix}${String(seq).padStart(4, '0')}`,
    mode,
    status: 'issued',
    period: { start, end },
    subtotal: money(total - adjustments),
    adjustments: money(adjustments),
    total: money(total),
    amount_paid: money(0),
    outstanding: money(total),
    issued_at: issuedAt,
    due_at: new Date(Date.now() + policy.due_days * 86_400_000).toISOString(),
    paid_at: null,
    items: entries.map((f) => ({
      id: ulid(),
      amount: f.amount,
      type: f.type,
      base_amount: f.base_amount,
      rate_bps: f.rate_bps,
      reason: f.reason,
      payment_request: f.payment_request ?? null,
      recorded_at: f.created_at,
    })),
    settlements: [],
  }
  for (const f of entries) f.invoice_id = invoice.id
  db.invoices.push(invoice)
  audit(req, staff, 'invoice.issued', {
    business_id: businessId,
    subject_type: 'invoice',
    subject_id: invoice.id,
    after: { number: invoice.number, total: invoice.total.amount, period: invoice.period },
  })
  return invoice
}

/** Impute un règlement confirmé sur les factures ouvertes, de la plus ancienne à la plus récente. */
function allocate(db: MockDb, s: Owned<Settlement>) {
  let remaining = units(s.amount)
  const open = db.invoices
    .filter((i) => i.business_id === s.business_id && i.mode === s.mode && OPEN_INVOICE.includes(i.status) && units(i.outstanding) > 0n)
    .sort((a, b) => (a.issued_at ?? '').localeCompare(b.issued_at ?? ''))
  s.allocations ??= []
  for (const invoice of open) {
    if (remaining <= 0n) break
    const amount = units(invoice.outstanding) < remaining ? units(invoice.outstanding) : remaining
    remaining -= amount
    const paid = units(invoice.amount_paid) + amount
    invoice.amount_paid = money(paid)
    invoice.outstanding = money(units(invoice.total) - paid)
    invoice.settlements = [...(invoice.settlements ?? []), { settlement_id: s.id, amount_allocated: money(amount), tx_hash: s.tx_hash, verified_at: s.verified_at }]
    s.allocations.push({ invoice_id: invoice.id, amount_allocated: money(amount) })
    if (units(invoice.outstanding) === 0n) {
      invoice.status = 'paid'
      invoice.paid_at = nowIso()
    } else if (invoice.status !== 'disputed') {
      invoice.status = 'partially_paid'
    }
  }
}

// ── Routes ───────────────────────────────────────────────────────────────────

export function register(): void {
  // Vue d'ensemble et santé.
  route('GET', '/api/admin/overview', (req) => {
    requireStaff(req)
    const db = req.db
    const a = adminState(req)
    refreshOverdue(db)
    const live = db.payment_requests.filter((p) => p.mode === 'live')
    const confirmedLive = live.filter((p) => p.status === 'confirmed' || p.status === 'overpaid')
    const counted = db.invoices.filter((i) => i.status !== 'draft' && i.status !== 'cancelled')
    const open = db.invoices.filter((i) => OPEN_INVOICE.includes(i.status))
    return {
      data: {
        merchants: {
          total: db.businesses.length,
          active: db.businesses.filter((b) => b.status === 'active').length,
          suspended: db.businesses.filter((b) => b.status === 'suspended').length,
        },
        payment_requests: { total: db.payment_requests.length, live: live.length, confirmed_live: confirmedLive.length },
        confirmed_volume: money(sum(confirmedLive, (p) => units(p.amount_received))),
        needs_attention: {
          review_required: db.payment_requests.filter((p) => p.status === 'review_required').length,
          open_reconciliation_cases: a.reconciliation_cases.filter((c) => c.status === 'open').length,
          settlements_to_review: db.settlements.filter((s) => s.status === 'review_required').length,
        },
        fees: {
          calculated: money(sum(db.fee_entries.filter((f) => f.mode === 'live'), (f) => units(f.amount))),
          invoiced: money(sum(counted, (i) => units(i.total))),
          collected: money(sum(db.settlements.filter((s) => s.mode === 'live' && s.status === 'confirmed'), (s) => units(s.amount))),
          unpaid: money(sum(open, (i) => units(i.total) - units(i.amount_paid))),
          overdue_invoices: db.invoices.filter((i) => i.status === 'overdue').length,
        },
        health: systemHealth(),
      },
    }
  })

  route('GET', '/api/admin/health', (req) => {
    requireStaff(req)
    return { data: systemHealth() }
  })

  // Commerçants.
  route('GET', '/api/admin/merchants', (req) => {
    requireStaff(req)
    adminState(req)
    const search = (req.query.get('search') ?? '').trim().toLowerCase()
    const status = req.query.get('status') ?? ''
    if (status && !['active', 'suspended', 'closed'].includes(status)) invalid('status', 'Statut invalide.')
    const rows = req.db.businesses
      .filter((b) => !status || b.status === status)
      .filter(
        (b) =>
          !search ||
          b.name.toLowerCase().includes(search) ||
          (b.billing_email ?? '').toLowerCase().includes(search) ||
          b.id === search ||
          req.db.users.some((u) => u.business_id === b.id && u.email.toLowerCase().includes(search)),
      )
      .sort(byNewest)
      .map((b) => ({
        id: b.id,
        name: b.name,
        website: b.website,
        billing_email: b.billing_email,
        status: b.status,
        payment_requests_count: req.db.payment_requests.filter((p) => p.business_id === b.id).length,
        wallet_addresses_count: req.db.wallets.filter((w) => w.business_id === b.id).length,
        created_at: b.created_at,
      }))
    return paginate(rows, req.query, 25)
  })

  route('GET', '/api/admin/merchants/:id', (req) => {
    requireStaff(req)
    const a = adminState(req)
    const b = findBusiness(req, req.params.id ?? '')
    const db = req.db
    refreshOverdue(db)
    const members = db.users.filter((u) => u.business_id === b.id).sort((x, y) => x.created_at.localeCompare(y.created_at))
    const activity = new Map<string, { mode: string; status: string; count: number; received: bigint }>()
    for (const p of db.payment_requests.filter((p) => p.business_id === b.id)) {
      const key = `${p.mode}:${p.status}`
      const row = activity.get(key) ?? { mode: p.mode, status: p.status, count: 0, received: 0n }
      row.count += 1
      row.received += units(p.amount_received)
      activity.set(key, row)
    }
    return {
      data: {
        id: b.id,
        name: b.name,
        legal_name: b.legal_name,
        website: b.website,
        country: b.country,
        billing_email: b.billing_email,
        status: b.status,
        suspended_reason: b.suspended_reason ?? null,
        suspended_at: b.status === 'suspended' ? (a.suspended_at[b.id] ?? null) : null,
        created_at: b.created_at,
        members: members.map((u, i) => ({ id: u.id, name: u.name, email: u.email, role: i === 0 ? 'owner' : 'admin', email_verified: u.email_verified })),
        wallet_addresses: db.wallets
          .filter((w) => w.business_id === b.id)
          .sort(byNewest)
          .map((w) => ({ id: w.id, address: w.address, label: w.label, is_primary: w.is_primary, verification_status: w.verification.status, archived_at: w.archived_at })),
        payment_activity: [...activity.values()].map((r) => ({ mode: r.mode, status: r.status, count: r.count, received: money(r.received) })),
        invoices: db.invoices
          .filter((i) => i.business_id === b.id)
          .sort((x, y) => y.period.end.localeCompare(x.period.end))
          .slice(0, 24)
          .map((i) => ({ id: i.id, number: i.number, status: i.status, period_start: i.period.start, period_end: i.period.end, total: i.total, amount_paid: i.amount_paid, due_at: i.due_at })),
        settlements: db.settlements
          .filter((s) => s.business_id === b.id)
          .sort(byNewest)
          .slice(0, 24)
          .map((s) => ({ id: s.id, tx_hash: s.tx_hash, status: s.status, mode: s.mode, amount: s.amount, verified_at: s.verified_at })),
        audit: a.audit
          .filter((e) => e.business_id === b.id)
          .sort(byNewest)
          .slice(0, 50)
          .map((e) => ({ id: e.id, action: e.action, actor_type: e.actor_type, actor_id: e.actor_id, reason: e.reason, created_at: e.created_at })),
      },
    }
  })

  route('POST', '/api/admin/merchants/:id/suspend', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const b = findBusiness(req, req.params.id ?? '')
    const reason = reasonOf(req)
    if (b.status === 'suspended') fail(409, 'Ce commerçant est déjà suspendu.', 'conflict')
    const before = { status: b.status }
    b.status = 'suspended'
    b.suspended_reason = reason
    a.suspended_at[b.id] = nowIso()
    audit(req, staff, 'business.suspended', { business_id: b.id, subject_type: 'business', subject_id: b.id, reason, before, after: { status: 'suspended' } })
    return { data: { id: b.id, status: b.status } }
  })

  route('POST', '/api/admin/merchants/:id/reactivate', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const b = findBusiness(req, req.params.id ?? '')
    const reason = reasonOf(req)
    if (b.status !== 'suspended') fail(409, "Ce commerçant n'est pas suspendu.", 'conflict')
    b.status = 'active'
    b.suspended_reason = null
    delete a.suspended_at[b.id]
    audit(req, staff, 'business.reactivated', { business_id: b.id, subject_type: 'business', subject_id: b.id, reason, before: { status: 'suspended' }, after: { status: 'active' } })
    return { data: { id: b.id, status: b.status } }
  })

  // Paiements et rapprochement.
  route('GET', '/api/admin/payments', (req) => {
    requireStaff(req)
    adminState(req)
    const q = (req.query.get('q') ?? '').trim()
    const status = req.query.get('status') ?? ''
    const mode = req.query.get('mode') ?? ''
    if (mode && mode !== 'test' && mode !== 'live') invalid('mode', 'Mode invalide.')
    const needle = q.toLowerCase()
    const rows = req.db.payment_requests
      .filter((p) => !status || p.status === status)
      .filter((p) => !mode || p.mode === mode)
      .filter(
        (p) =>
          !q ||
          p.reference === q ||
          p.id === needle ||
          p.merchant_order_ref === q ||
          (p.tx_hashes ?? []).includes(needle) ||
          p.payments.some((pay) => pay.transfer.tx_hash === needle),
      )
      .sort(byNewest)
      .map(PaymentRequestResource)
    return { ...paginate(rows, req.query, 25), provider_health: { status: 'ok', provider: 'simulated', network: 'nile' } }
  })

  route('GET', '/api/admin/payments/:id', (req) => {
    requireStaff(req)
    const a = adminState(req)
    const pr = req.db.payment_requests.find((p) => p.id === req.params.id) ?? notFound()
    const business = req.db.businesses.find((b) => b.id === pr.business_id)
    return {
      data: PaymentRequestDetailResource(pr),
      business: { id: pr.business_id, name: business?.name ?? '—', status: business?.status ?? 'active' },
      blockchain_events: pr.payments.map((p, i) => ({
        id: i + 1,
        source: p.transfer.is_simulated ? 'simulator' : 'trongrid',
        dedupe_key: `tron:${p.transfer.tx_hash}:${p.transfer.log_index}:transfer`,
        received_at: p.transfer.block_timestamp,
        processed_at: p.transfer.verified_at ?? p.created_at,
        error: null,
      })),
      reconciliation_cases: a.reconciliation_cases
        .filter((c) => c.candidate_payment_request_ids.includes(pr.id))
        .map((c) => ({ id: c.id, kind: c.kind, status: c.status, resolution: c.resolution, candidate_payment_request_ids: c.candidate_payment_request_ids, resolved_at: c.resolved_at, created_at: c.created_at })),
    }
  })

  route('GET', '/api/admin/reconciliation-cases', (req) => {
    requireStaff(req)
    const a = adminState(req)
    const status = req.query.get('status') || 'open'
    if (!['open', 'resolved', 'dismissed'].includes(status)) invalid('status', 'État invalide.')
    const rows = a.reconciliation_cases.filter((c) => c.status === status).sort(byNewest).map((c) => caseResource(req, c))
    return paginate(rows, req.query, 25)
  })

  route('POST', '/api/admin/reconciliation-cases/:id/resolve', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const c = a.reconciliation_cases.find((x) => x.id === req.params.id) ?? notFound()
    if (!('payment_request_id' in req.body)) invalid('payment_request_id', 'Le champ payment_request_id est obligatoire (null pour classer).')
    const reason = reasonOf(req)
    if (c.status !== 'open') fail(409, 'Ce dossier est déjà traité.', 'case_closed')

    const prId = req.body.payment_request_id
    if (prId === null) {
      c.status = 'dismissed'
      audit(req, staff, 'reconciliation.dismissed', { business_id: c.business_id, subject_type: 'reconciliation_case', subject_id: c.id, reason, after: { transfer: c.transfer.tx_hash } })
    } else {
      if (typeof prId !== 'string' || prId.length !== 26) invalid('payment_request_id', 'Identifiant de demande invalide.')
      const pr = req.db.payment_requests.find((p) => p.id === prId) ?? notFound()
      attribute(req, staff, c, pr, reason)
      c.status = 'resolved'
      c.transfer = { ...c.transfer, payment_request_id: pr.id } as Transfer
    }
    c.resolution = reason
    c.resolved_by = staff.id
    c.resolved_at = nowIso()
    return { data: { ...caseResource(req, c), resolved_by: c.resolved_by } }
  })

  route('POST', '/api/admin/payment-requests/:id/correct-status', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const pr = req.db.payment_requests.find((p) => p.id === req.params.id) ?? notFound()
    const to = str(req, 'status') as PaymentStatus
    const reason = reasonOf(req)
    if (!to) invalid('status', 'Le statut cible est obligatoire.')
    if (pr.status !== 'review_required') fail(409, 'Seule une demande en vérification manuelle peut être corrigée.', 'not_in_review')
    if (!['confirmed', 'underpaid', 'overpaid', 'expired', 'failed'].includes(to)) invalid('status', 'Statut cible non autorisé depuis la vérification manuelle.')
    const before = pr.status
    const at = nowIso()
    setStatus(pr, to, reason, 'admin', at)
    if (to === 'confirmed' || to === 'overpaid') {
      pr.confirmed_at ??= at
      recordFee(req.db, pr, at)
    }
    audit(req, staff, 'payment.status_corrected', { business_id: pr.business_id, subject_type: 'payment_request', subject_id: pr.id, reason, before: { status: before }, after: { status: to } })
    return { data: PaymentRequestResource(pr) }
  })

  // Finance : synthèse, factures, règlements.
  route('GET', '/api/admin/finance/summary', (req) => {
    requireStaff(req)
    const a = adminState(req)
    const db = req.db
    refreshOverdue(db)
    const liveFees = db.fee_entries.filter((f) => f.mode === 'live')
    const liveInvoices = db.invoices.filter((i) => i.mode === 'live' && i.status !== 'cancelled')
    const open = liveInvoices.filter((i) => OPEN_INVOICE.includes(i.status))
    const overdue = liveInvoices.filter((i) => i.status === 'overdue')
    return {
      data: {
        calculated: money(sum(liveFees, (f) => units(f.amount))),
        uninvoiced: money(sum(liveFees.filter((f) => f.invoice_id === null), (f) => units(f.amount))),
        invoiced: money(sum(liveInvoices, (i) => units(i.total))),
        collected: money(sum(db.settlements.filter((s) => s.mode === 'live' && s.status === 'confirmed'), (s) => units(s.amount))),
        allocated: money(sum(liveInvoices, (i) => units(i.amount_paid))),
        unpaid: money(sum(open, (i) => units(i.total) - units(i.amount_paid))),
        overdue: { count: overdue.length, amount: money(sum(overdue, (i) => units(i.total) - units(i.amount_paid))) },
        settlements_review_required: db.settlements.filter((s) => s.mode === 'live' && s.status === 'review_required').length,
        fee_collection_address_configured: a.settings.fee_collection_address !== null,
      },
    }
  })

  route('GET', '/api/admin/invoices', (req) => {
    requireStaff(req)
    adminState(req)
    refreshOverdue(req.db)
    const status = req.query.get('status') ?? ''
    const mode = req.query.get('mode') || 'live'
    const businessId = req.query.get('business_id') ?? ''
    if (status && !['draft', 'issued', 'partially_paid', 'paid', 'overdue', 'cancelled', 'disputed'].includes(status)) invalid('status', 'Statut invalide.')
    if (mode !== 'test' && mode !== 'live') invalid('mode', 'Mode invalide.')
    const rows = req.db.invoices
      .filter((i) => i.mode === mode && (!status || i.status === status) && (!businessId || i.business_id === businessId))
      .sort((x, y) => (y.issued_at ?? '').localeCompare(x.issued_at ?? ''))
      .map(invoiceResource)
    return paginate(rows, req.query, 50)
  })

  route('POST', '/api/admin/invoices/generate', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const start = str(req, 'period_start')
    const end = str(req, 'period_end')
    const mode = str(req, 'mode') || 'live'
    const businessId = str(req, 'business_id')
    const DATE = /^\d{4}-\d{2}-\d{2}$/
    if (!DATE.test(start)) invalid('period_start', 'Date de début invalide.')
    if (!DATE.test(end)) invalid('period_end', 'Date de fin invalide.')
    if (end < start) invalid('period_end', 'La fin de période doit suivre le début.')
    if (end >= nowIso().slice(0, 10)) invalid('period_end', 'La période doit être terminée : la fin doit être antérieure à aujourd’hui.')
    if (mode !== 'test' && mode !== 'live') invalid('mode', 'Mode invalide.')
    if (businessId) findBusiness(req, businessId)
    const ids = businessId
      ? [businessId]
      : [...new Set(req.db.fee_entries.filter((f) => f.invoice_id === null && f.mode === mode).map((f) => f.business_id))]
    const invoices = ids.map((id) => generateInvoice(req, staff, id, start, end, mode)).filter((i): i is Owned<Invoice> => i !== null)
    return { data: invoices.map(invoiceResource) }
  })

  const transitionInvoice = (req: MockRequest, to: 'cancelled' | 'disputed') => {
    const staff = requireStaff(req)
    adminState(req)
    refreshOverdue(req.db)
    const invoice = req.db.invoices.find((i) => i.id === req.params.id) ?? notFound()
    const reason = reasonOf(req)
    if (to === 'cancelled' && units(invoice.amount_paid) !== 0n) {
      fail(422, 'Une facture déjà partiellement réglée ne peut pas être annulée : utilisez un ajustement.', 'invalid_transition')
    }
    const allowed = to === 'cancelled' ? ['draft', 'issued', 'overdue', 'disputed'] : ['issued', 'partially_paid', 'overdue']
    if (!allowed.includes(invoice.status)) fail(422, `Transition de « ${invoice.status} » vers « ${to} » non autorisée.`, 'invalid_transition')
    const before = invoice.status
    invoice.status = to
    audit(req, staff, 'invoice.status_changed', { business_id: invoice.business_id, subject_type: 'invoice', subject_id: invoice.id, reason, before: { status: before }, after: { status: to } })
    return { data: invoiceResource(invoice) }
  }
  route('POST', '/api/admin/invoices/:id/cancel', (req) => transitionInvoice(req, 'cancelled'))
  route('POST', '/api/admin/invoices/:id/dispute', (req) => transitionInvoice(req, 'disputed'))

  route('GET', '/api/admin/settlements', (req) => {
    requireStaff(req)
    adminState(req)
    const status = req.query.get('status') ?? ''
    if (status && !['submitted', 'verifying', 'confirmed', 'rejected', 'review_required'].includes(status)) invalid('status', 'Statut invalide.')
    const rows = req.db.settlements
      .filter((s) => !status || s.status === status)
      .sort(byNewest)
      .map((s) => settlementResource(req, s))
    return paginate(rows, req.query, 50)
  })

  route('POST', '/api/admin/settlements/:id/approve', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const s = req.db.settlements.find((x) => x.id === req.params.id) ?? notFound()
    const reason = reasonOf(req)
    if (s.status !== 'review_required') fail(422, 'Seul un règlement vérifié on-chain en attente de contrôle peut être approuvé.', 'invalid_transition')
    s.status = 'confirmed'
    allocate(req.db, s)
    audit(req, staff, 'settlement.approved', { business_id: s.business_id, subject_type: 'settlement', subject_id: s.id, reason, before: { status: 'review_required' }, after: { status: 'confirmed' } })
    return { data: settlementResource(req, s) }
  })

  route('POST', '/api/admin/settlements/:id/reject', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const s = req.db.settlements.find((x) => x.id === req.params.id) ?? notFound()
    const reason = reasonOf(req)
    if (!['submitted', 'verifying', 'review_required'].includes(s.status)) fail(422, 'Ce règlement ne peut plus être rejeté.', 'invalid_transition')
    const before = s.status
    s.status = 'rejected'
    s.rejection_reason = reason
    audit(req, staff, 'settlement.rejected', { business_id: s.business_id, subject_type: 'settlement', subject_id: s.id, reason, before: { status: before }, after: { status: 'rejected' } })
    return { data: settlementResource(req, s) }
  })

  // Commissions : règles, corrections du registre, politique.
  route('GET', '/api/admin/fee-rules', (req) => {
    requireStaff(req)
    const a = adminState(req)
    const businessId = req.query.get('business_id') ?? ''
    const rows = a.fee_rules
      .filter((r) => !businessId || r.business_id === businessId)
      .sort((x, y) => x.scope.localeCompare(y.scope) || y.valid_from.localeCompare(x.valid_from))
    return { data: rows }
  })

  route('POST', '/api/admin/fee-rules', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const scope = str(req, 'scope')
    if (scope !== 'default' && scope !== 'business') invalid('scope', 'Portée invalide.')
    const businessId = scope === 'business' ? str(req, 'business_id') : null
    if (scope === 'business') {
      if (!businessId) invalid('business_id', 'Identifiant de commerçant requis.')
      if (!req.db.businesses.some((b) => b.id === businessId)) invalid('business_id', 'Commerçant introuvable.')
    }
    const rate = Number(req.body.rate_bps)
    if (!Number.isInteger(rate) || rate < 0 || rate > 10000) invalid('rate_bps', 'Le taux doit être un entier entre 0 et 10000 points de base.')
    const amountField = (field: string) => {
      const raw = str(req, field)
      if (!raw) return 0n
      return toUnits(raw) ?? invalid(field, 'Montant USDT invalide.')
    }
    const fixed = amountField('fixed_fee')
    const min = amountField('min_fee')
    const reason = reasonOf(req)
    const now = nowIso()
    const previous = a.fee_rules.find((r) => r.scope === scope && r.business_id === businessId && r.valid_to === null)
    if (previous) previous.valid_to = now
    const rule: StoredRule = {
      id: ulid(),
      scope: scope as FeeRule['scope'],
      business_id: businessId,
      rate_bps: rate,
      fixed_fee: money(fixed),
      min_fee: money(min),
      valid_from: now,
      valid_to: null,
      is_demo_value: false,
      reason,
      created_by: staff.id,
    }
    a.fee_rules.push(rule)
    audit(req, staff, 'fee_rule.created', {
      business_id: businessId,
      subject_type: 'fee_rule',
      subject_id: rule.id,
      reason,
      before: previous ? { id: previous.id, rate_bps: previous.rate_bps } : null,
      after: { scope, rate_bps: rate, fixed_fee: rule.fixed_fee.amount, min_fee: rule.min_fee.amount },
    })
    return created({ data: rule })
  })

  route('POST', '/api/admin/fee-entries/:id/reverse', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const entry = req.db.fee_entries.find((f) => f.id === req.params.id) ?? notFound()
    const reason = reasonOf(req)
    if (entry.type === 'reversal') fail(422, 'Une contre-passation ne peut pas être contre-passée.', 'invalid_request')
    if (req.db.fee_entries.some((f) => f.reverses_entry_id === entry.id)) fail(422, 'Cette écriture a déjà été contre-passée.', 'invalid_request')
    const reversal: Owned<FeeEntry> = {
      business_id: entry.business_id,
      id: ulid(),
      type: 'reversal',
      mode: entry.mode,
      amount: money(-units(entry.amount)),
      base_amount: entry.base_amount,
      rate_bps: entry.rate_bps,
      payment_request: entry.payment_request ?? null,
      invoice_id: null,
      reverses_entry_id: entry.id,
      reason,
      created_at: nowIso(),
    }
    req.db.fee_entries.push(reversal)
    audit(req, staff, 'fee_entry.reversed', { business_id: entry.business_id, subject_type: 'fee_entry', subject_id: entry.id, reason, before: { amount: entry.amount.amount }, after: { reversal_id: reversal.id, amount: reversal.amount.amount } })
    return created({ data: strip(reversal) })
  })

  route('POST', '/api/admin/businesses/:id/fee-adjustments', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const b = findBusiness(req, req.params.id ?? '')
    const raw = str(req, 'amount')
    if (!/^-?\d+([.,]\d{1,6})?$/.test(raw)) invalid('amount', 'Montant USDT signé invalide (6 décimales au plus).')
    const abs = toUnits(raw.replace(/^-/, '')) ?? invalid('amount', 'Montant USDT invalide.')
    if (abs === 0n) invalid('amount', 'Le montant ne peut pas être nul.')
    const mode = str(req, 'mode') || 'live'
    if (mode !== 'test' && mode !== 'live') invalid('mode', 'Mode invalide.')
    const reason = reasonOf(req)
    const entry: Owned<FeeEntry> = {
      business_id: b.id,
      id: ulid(),
      type: 'adjustment',
      mode,
      amount: money(raw.startsWith('-') ? -abs : abs),
      base_amount: money(0),
      rate_bps: null,
      payment_request: null,
      invoice_id: null,
      reverses_entry_id: null,
      reason,
      created_at: nowIso(),
    }
    req.db.fee_entries.push(entry)
    audit(req, staff, 'fee_entry.adjusted', { business_id: b.id, subject_type: 'fee_entry', subject_id: entry.id, reason, after: { amount: entry.amount.amount, mode } })
    return created({ data: strip(entry) })
  })

  route('GET', '/api/admin/billing-policy', (req) => {
    requireStaff(req)
    return { data: policyResource(adminState(req).billing_policy) }
  })

  route('PUT', '/api/admin/billing-policy', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const body = req.body
    const cycle = str(req, 'cycle')
    if (cycle !== 'weekly' && cycle !== 'monthly') invalid('cycle', 'Fréquence invalide.')
    const intIn = (field: string, min: number, max: number) => {
      const value = Number(body[field])
      if (!Number.isInteger(value) || value < min || value > max) invalid(field, `Entier entre ${min} et ${max} attendu.`)
      return value
    }
    const dueDays = intIn('due_days', 1, 90)
    const minimum = toUnits(str(req, 'minimum')) ?? invalid('minimum', 'Montant USDT invalide.')
    const offsets = body.reminder_offsets_days
    if (!Array.isArray(offsets) || !offsets.every((d) => Number.isInteger(d))) invalid('reminder_offsets_days', 'Liste de jours invalide.')
    if (typeof body.suspension_enabled !== 'boolean') invalid('suspension_enabled', 'Valeur booléenne attendue.')
    const suspensionAfter = intIn('suspension_after_days', 1, 180)
    const reason = reasonOf(req)
    const before = { ...a.billing_policy }
    a.billing_policy = {
      cycle: cycle as StoredPolicy['cycle'],
      due_days: dueDays,
      minimum_units: minimum.toString(),
      reminder_offsets_days: (offsets as number[]).map(Number),
      suspension_enabled: body.suspension_enabled as boolean,
      suspension_after_days: suspensionAfter,
    }
    audit(req, staff, 'platform_setting.updated', { subject_type: 'platform_setting', subject_id: 'billing_policy', reason, before, after: a.billing_policy })
    return { data: policyResource(a.billing_policy) }
  })

  // Réglages de la plateforme.
  route('PUT', '/api/admin/settings/fee-collection-address', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const address = str(req, 'address')
    if (!address) invalid('address', "L'adresse est obligatoire.")
    const reason = reasonOf(req)
    if (!TRON_FORMAT.test(address)) invalid('address', 'Adresse TRON invalide.')
    const before = a.settings.fee_collection_address
    a.settings.fee_collection_address = address
    audit(req, staff, 'platform_setting.updated', { subject_type: 'platform_setting', subject_id: 'fee_collection_address', reason, before: { value: before }, after: { value: address } })
    return { data: { address } }
  })

  route('PUT', '/api/admin/settings/wallet-verification-address', (req) => {
    const staff = requireStaff(req)
    const a = adminState(req)
    const address = str(req, 'address')
    if (!TRON_FORMAT.test(address)) invalid('address', 'Adresse TRON invalide.')
    if (str(req, 'address_confirmation') !== address) invalid('address_confirmation', 'Les deux saisies ne sont pas identiques.')
    const reason = reasonOf(req)
    const before = a.settings.wallet_verification_address
    a.settings.wallet_verification_address = address
    audit(req, staff, 'platform_setting.updated', { subject_type: 'platform_setting', subject_id: 'wallet_verification_address', reason, before: { value: before }, after: { value: address } })
    return { data: { key: 'wallet_verification_address', value: address } }
  })

  // Équipe d'administration.
  route('GET', '/api/admin/staff', (req) => {
    requireStaff(req)
    adminState(req)
    const members = req.db.users.filter((u) => u.is_staff).sort((x, y) => x.name.localeCompare(y.name, 'fr'))
    return { data: members.map(staffResource), roles: ROLES }
  })

  route('POST', '/api/admin/staff', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const email = str(req, 'email').toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid('email', 'Adresse e-mail invalide.')
    const user = req.db.users.find((u) => u.email.toLowerCase() === email) ?? invalid('email', 'Aucun compte Kassa ne correspond à cette adresse.')
    const role = str(req, 'role')
    if (!ROLES.some((r) => r.key === role)) invalid('role', 'Rôle invalide.')
    const reason = reasonOf(req)
    if (user.is_staff) fail(409, "Ce compte fait déjà partie de l'équipe.", 'conflict')
    const before = { is_staff: false, role: null }
    user.is_staff = true
    user.admin_role = role
    audit(req, staff, 'staff.role_granted', { subject_type: 'user', subject_id: user.id, reason, before, after: { is_staff: true, role } })
    return created({ data: staffResource(user) })
  })

  route('PATCH', '/api/admin/staff/:id', (req) => {
    const staff = requireStaff(req)
    adminState(req)
    const user = req.db.users.find((u) => u.id === req.params.id && u.is_staff) ?? notFound()
    const remove = req.body.remove === true || req.body.remove === 'true' || req.body.remove === 1
    const role = str(req, 'role')
    if (!remove && !ROLES.some((r) => r.key === role)) invalid('role', 'Rôle invalide.')
    const reason = reasonOf(req)
    const before = { is_staff: true, role: user.admin_role }
    const lastSuperAdmin = user.admin_role === 'super_admin' && req.db.users.filter((u) => u.is_staff && u.admin_role === 'super_admin').length === 1
    if (lastSuperAdmin && (remove || role !== 'super_admin')) invalid('role', 'Impossible de retirer le dernier super administrateur.')
    if (remove) {
      user.is_staff = false
      user.admin_role = null
      audit(req, staff, 'staff.revoked', { subject_type: 'user', subject_id: user.id, reason, before, after: { is_staff: false } })
    } else {
      user.admin_role = role
      audit(req, staff, 'staff.role_granted', { subject_type: 'user', subject_id: user.id, reason, before, after: { is_staff: true, role } })
    }
    return { data: staffResource(user) }
  })

  // Journal d'audit.
  route('GET', '/api/admin/audit-logs', (req) => {
    requireStaff(req)
    const a = adminState(req)
    const f = (key: string) => (req.query.get(key) ?? '').trim()
    const action = f('action')
    const businessId = f('business_id')
    const actorId = f('actor_id')
    const subjectType = f('subject_type')
    const subjectId = f('subject_id')
    const from = f('from')
    const to = f('to')
    if (businessId && businessId.length !== 26) invalid('business_id', 'Identifiant de 26 caractères attendu.')
    // Bornes de dates incluses (journée entière pour « Au »).
    const fromIso = from ? new Date(`${from}T00:00:00`).toISOString() : ''
    const toIso = to ? new Date(`${to}T23:59:59.999`).toISOString() : ''
    const rows = a.audit
      .filter((e) => !action || e.action.startsWith(action))
      .filter((e) => !businessId || e.business_id === businessId)
      .filter((e) => !actorId || e.actor_id === actorId)
      .filter((e) => !subjectType || e.subject_type === subjectType)
      .filter((e) => !subjectId || e.subject_id === subjectId)
      .filter((e) => !fromIso || (e.created_at ?? '') >= fromIso)
      .filter((e) => !toIso || (e.created_at ?? '') <= toIso)
      .sort(byNewest)
    return paginate(rows, req.query, 50)
  })

}
