// Mode démo (VITE_MOCK_API=true) : base de données simulée, conservée dans le navigateur (localStorage).
// Toutes les données sont fictives et servent uniquement à tester l'interface sans backend.

import type { PaymentStatus } from '@/design-system'
import type { Business } from '@/lib/session'
import type { WalletAddress } from '@/features/accounts/api'
import type { PaymentRequestDetail, Transfer } from '@/features/payments/api'
import type { FeeEntry, Invoice, Settlement } from '@/features/billing/types'
import type { ApiKey, AppNotification, WebhookDelivery, WebhookEndpoint } from '@/features/developer/types'

export type Mode = 'test' | 'live'

export interface MockUser {
  id: string
  name: string
  email: string
  password: string
  email_verified: boolean
  two_factor: boolean
  is_staff: boolean
  admin_role: string | null
  business_id: string | null
  google: boolean
  created_at: string
  notification_preferences: Record<string, boolean>
}

export interface MockBusiness extends Business {
  onboarding_steps_done: string[]
}

type Owned<T> = T & { business_id: string }

export interface MockDb {
  version: number
  session_user_id: string | null
  pending_two_factor_user_id: string | null
  users: MockUser[]
  businesses: MockBusiness[]
  wallets: Owned<WalletAddress>[]
  payment_requests: Owned<PaymentRequestDetail>[]
  transfers: Owned<Transfer>[]
  fee_entries: Owned<FeeEntry>[]
  invoices: Owned<Invoice>[]
  settlements: Owned<Settlement>[]
  api_keys: Owned<ApiKey>[]
  webhook_endpoints: Owned<WebhookEndpoint & { deliveries: WebhookDelivery[] }>[]
  notifications: Array<AppNotification & { user_id: string }>
  /** Données propres à l'administration (journal d'audit, réglages, dossiers de rapprochement…). */
  admin: Record<string, unknown>
}

const STORAGE_KEY = 'kassa.demo.db'
const VERSION = 1

let cache: MockDb | null = null

export function db(): MockDb {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as MockDb
      if (parsed.version === VERSION) return (cache = parsed)
    }
  } catch {
    // Stockage indisponible ou corrompu : on repart des données de démonstration.
  }
  cache = seedDb()
  save()
  return cache
}

export function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache))
  } catch {
    // Navigation privée : la démo fonctionne, sans persistance.
  }
}

/** Remet les données de démonstration à zéro (bouton « Réinitialiser la démo »). */
export function resetDb(): void {
  cache = seedDb()
  save()
}

// ── Utilitaires ──────────────────────────────────────────────────────────────

const ULID_CHARS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
export function ulid(): string {
  let time = Date.now()
  let out = ''
  for (let i = 0; i < 10; i++) {
    out = ULID_CHARS[time % 32] + out
    time = Math.floor(time / 32)
  }
  for (let i = 0; i < 16; i++) out += ULID_CHARS[Math.floor(Math.random() * 32)]
  return out.toLowerCase()
}

export function randomHex(length: number): string {
  let out = ''
  for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 16).toString(16)
  return out
}

export function randomAlnum(length: number): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let out = ''
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

export const nowIso = () => new Date().toISOString()
export const isoAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
export const isoIn = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString()

/** Montant JSON standard de l'API : décimal à 6 chiffres + unités (10^6). */
export function money(units: bigint | string | number) {
  const u = BigInt(units)
  const negative = u < 0n
  const abs = negative ? -u : u
  const whole = abs / 1_000_000n
  const frac = (abs % 1_000_000n).toString().padStart(6, '0')
  return { amount: `${negative ? '-' : ''}${whole}.${frac}`, amount_units: u.toString() }
}

export function toUnits(amount: string): bigint | null {
  const normalized = amount.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,6})?$/.test(normalized)) return null
  const [whole, frac = ''] = normalized.split('.')
  return BigInt(whole ?? '0') * 1_000_000n + BigInt(frac.padEnd(6, '0'))
}

export const units = (m: { amount_units: string }) => BigInt(m.amount_units)

export function fakeTronAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
  let out = 'T'
  for (let i = 0; i < 33; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

export const DEMO_RATE_BPS = 200
export const KASSA_FEE_ADDRESS = 'TKassaDemoFeeAddressXXXXXXXXXXXXXX'
export const HOSTED_BASE = () => `${window.location.origin}/pay/`

/** Référence publique d'une demande de paiement. */
export function paymentReference(): string {
  return `ksa_${randomAlnum(12).toLowerCase()}`
}

// ── Données de démonstration ─────────────────────────────────────────────────

export const DEMO_MERCHANT = { email: 'demo@kassa.test', password: 'demo-kassa-2026' }
export const DEMO_ADMIN = { email: 'admin@kassa.test', password: 'admin-kassa-2026', code: '123456' }

const DEFAULT_PREFS = {
  payment_confirmed: true,
  payment_review_required: true,
  invoice_issued: true,
  invoice_due: true,
  weekly_summary: false,
}

export function defaultPreferences(): Record<string, boolean> {
  return { ...DEFAULT_PREFS }
}

export function newBusiness(name: string): MockBusiness {
  return {
    id: ulid(),
    name,
    website: null,
    legal_name: null,
    country: null,
    billing_address: null,
    billing_email: null,
    status: 'active',
    suspended_reason: null,
    onboarding_completed_at: null,
    created_at: nowIso(),
    onboarding_steps_done: [],
  }
}

interface SeedPayment {
  ref: string
  label: string
  amount: string
  status: PaymentStatus
  ageMinutes: number
  mode?: Mode
  received?: string
}

const SEED_PAYMENTS: SeedPayment[] = [
  { ref: 'CMD-1048', label: 'Commande boutique en ligne', amount: '120', status: 'pending', ageMinutes: 12 },
  { ref: 'CMD-1047', label: 'Abonnement annuel', amount: '45.5', status: 'detected', ageMinutes: 25, received: '45.5' },
  { ref: 'CMD-1046', label: 'Facture client #A-2291', amount: '250', status: 'confirmed', ageMinutes: 90, received: '250' },
  { ref: 'CMD-1045', label: 'Commande boutique en ligne', amount: '79.9', status: 'confirmed', ageMinutes: 300, received: '79.9' },
  { ref: 'CMD-1044', label: 'Prestation de conseil', amount: '600', status: 'underpaid', ageMinutes: 600, received: '580' },
  { ref: 'CMD-1043', label: 'Commande boutique en ligne', amount: '18', status: 'overpaid', ageMinutes: 1500, received: '20' },
  { ref: 'CMD-1042', label: 'Commande boutique en ligne', amount: '100', status: 'confirmed', ageMinutes: 2900, received: '100' },
  { ref: 'CMD-1041', label: 'Licence logicielle', amount: '320', status: 'confirmed', ageMinutes: 4400, received: '320' },
  { ref: 'CMD-1040', label: 'Commande boutique en ligne', amount: '64', status: 'expired', ageMinutes: 5800 },
  { ref: 'CMD-1039', label: 'Facture client #A-2280', amount: '1250', status: 'confirmed', ageMinutes: 7300, received: '1250' },
  { ref: 'CMD-1038', label: 'Commande annulée', amount: '35', status: 'cancelled', ageMinutes: 8700 },
  { ref: 'CMD-1037', label: 'Commande boutique en ligne', amount: '210', status: 'review_required', ageMinutes: 10100, received: '210' },
  { ref: 'CMD-1036', label: 'Abonnement mensuel', amount: '29', status: 'confirmed', ageMinutes: 11600, received: '29' },
  { ref: 'CMD-1035', label: 'Commande boutique en ligne', amount: '88.4', status: 'confirmed', ageMinutes: 14400, received: '88.4' },
  { ref: 'LIVE-0012', label: 'Commande réelle', amount: '150', status: 'confirmed', ageMinutes: 2000, mode: 'live', received: '150' },
  { ref: 'LIVE-0011', label: 'Commande réelle', amount: '75', status: 'pending', ageMinutes: 40, mode: 'live' },
]

export interface BuildPaymentInput {
  business_id: string
  mode: Mode
  amount_units: bigint
  receiving_address: string
  merchant_order_ref: string | null
  description: string | null
  expires_in_minutes: number
  return_url: string | null
  created_via: 'dashboard' | 'api'
  created_at?: string
}

/** Construit une demande de paiement complète (montant attendu = montant + petit suffixe unique). */
export function buildPaymentRequest(input: BuildPaymentInput): Owned<PaymentRequestDetail> {
  const suffix = BigInt(Math.floor(Math.random() * 999) + 1) * 100n
  const createdAt = input.created_at ?? nowIso()
  const expected = input.amount_units + suffix
  const reference = paymentReference()
  return {
    business_id: input.business_id,
    id: ulid(),
    object: 'payment_request',
    reference,
    mode: input.mode,
    status: 'pending',
    merchant_order_ref: input.merchant_order_ref,
    description: input.description,
    amount_requested: money(input.amount_units),
    amount_expected: money(expected),
    amount_received: money(0),
    amount_difference: { ...money(0), direction: 'none' },
    currency: 'USDT',
    network: 'TRON',
    receiving_address: input.receiving_address,
    hosted_url: HOSTED_BASE() + reference,
    return_url: input.return_url,
    tx_hashes: [],
    fee: null,
    expires_at: new Date(new Date(createdAt).getTime() + input.expires_in_minutes * 60_000).toISOString(),
    late_payment_watch_until: null,
    detected_at: null,
    confirmed_at: null,
    underpaid_accepted_at: null,
    created_via: input.created_via,
    created_at: createdAt,
    status_history: [{ from: null, to: 'pending', reason: null, actor_type: input.created_via === 'api' ? 'api' : 'user', at: createdAt }],
    payments: [],
  }
}

function seedDb(): MockDb {
  const business: MockBusiness = {
    ...newBusiness('Atelier Moka'),
    website: 'https://atelier-moka.example',
    legal_name: 'Atelier Moka SARL',
    country: 'FR',
    billing_address: '12 rue des Lilas, 75011 Paris',
    billing_email: 'compta@atelier-moka.example',
    onboarding_completed_at: isoAgo(20_000),
    created_at: isoAgo(21_000),
    onboarding_steps_done: ['profile', 'billing', 'wallet', 'wallet_verification', 'notifications', 'first_payment_request', 'api_guide'],
  }
  const merchant: MockUser = {
    id: ulid(),
    name: 'Claire Martin',
    email: DEMO_MERCHANT.email,
    password: DEMO_MERCHANT.password,
    email_verified: true,
    two_factor: false,
    is_staff: false,
    admin_role: null,
    business_id: business.id,
    google: false,
    created_at: isoAgo(21_000),
    notification_preferences: defaultPreferences(),
  }
  const admin: MockUser = {
    id: ulid(),
    name: 'Admin Kassa',
    email: DEMO_ADMIN.email,
    password: DEMO_ADMIN.password,
    email_verified: true,
    two_factor: true,
    is_staff: true,
    admin_role: 'super_admin',
    business_id: null,
    google: false,
    created_at: isoAgo(30_000),
    notification_preferences: defaultPreferences(),
  }

  const primary: Owned<WalletAddress> = {
    business_id: business.id,
    id: ulid(),
    network: 'TRON',
    address: 'TQ7rN4zW8vXk2mJb5HcPLe9sYfUq3d9xkP',
    label: 'Portefeuille principal',
    is_primary: true,
    verification: { status: 'verified', method: 'signature', expires_at: null, verified_at: isoAgo(20_500) },
    usable_from: isoAgo(20_400),
    archived_at: null,
    created_at: isoAgo(20_600),
  }
  const secondary: Owned<WalletAddress> = {
    business_id: business.id,
    id: ulid(),
    network: 'TRON',
    address: 'TJx3Lk9QpR2vN8mWc6YhB4tZs7Fd1gA5eU',
    label: 'Réserve',
    is_primary: false,
    verification: { status: 'unverified', method: null, expires_at: null, verified_at: null },
    usable_from: null,
    archived_at: null,
    created_at: isoAgo(9_000),
  }

  const db: MockDb = {
    version: VERSION,
    session_user_id: null,
    pending_two_factor_user_id: null,
    users: [merchant, admin],
    businesses: [business],
    wallets: [primary, secondary],
    payment_requests: [],
    transfers: [],
    fee_entries: [],
    invoices: [],
    settlements: [],
    api_keys: [],
    webhook_endpoints: [],
    notifications: [],
    admin: {},
  }

  // Demandes de paiement et transferts associés.
  for (const p of SEED_PAYMENTS) {
    const createdAt = isoAgo(p.ageMinutes)
    const pr = buildPaymentRequest({
      business_id: business.id,
      mode: p.mode ?? 'test',
      amount_units: toUnits(p.amount) ?? 0n,
      receiving_address: primary.address,
      merchant_order_ref: p.ref,
      description: p.label,
      expires_in_minutes: 60,
      return_url: null,
      created_via: p.ageMinutes % 2 === 0 ? 'api' : 'dashboard',
      created_at: createdAt,
    })
    if (p.received) {
      const received = toUnits(p.received) ?? 0n
      const expected = units(pr.amount_expected)
      const amountReceived = p.status === 'confirmed' || p.status === 'detected' ? expected : received
      applyTransfer(db, pr, amountReceived, p.status, new Date(new Date(createdAt).getTime() + 4 * 60_000).toISOString())
    } else {
      setStatus(pr, p.status, p.status === 'expired' ? 'Délai de paiement dépassé.' : p.status === 'cancelled' ? 'Annulée par le commerçant.' : null, 'system', createdAt)
    }
    db.payment_requests.push(pr)
  }

  // Une facture réglée et une facture émise (mode test).
  const fees = db.fee_entries.filter((f) => f.mode === 'test').sort((a, b) => a.created_at.localeCompare(b.created_at))
  const older = fees.filter((f) => new Date(f.created_at).getTime() < Date.now() - 5000 * 60_000)
  const invoiceEntries = older.length ? older : fees.slice(0, 2)
  if (invoiceEntries.length) {
    const total = invoiceEntries.reduce((sum, f) => sum + units(f.amount), 0n)
    const invoice: Owned<Invoice> = {
      business_id: business.id,
      id: ulid(),
      number: 'KSA-T-2026-0001',
      mode: 'test',
      status: 'issued',
      period: { start: isoAgo(43_200).slice(0, 10), end: isoAgo(1_440).slice(0, 10) },
      subtotal: money(total),
      adjustments: money(0),
      total: money(total),
      amount_paid: money(0),
      outstanding: money(total),
      issued_at: isoAgo(1_400),
      due_at: isIn(14 * 1440 - 1400),
      paid_at: null,
      items: invoiceEntries.map((f) => ({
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
    for (const f of invoiceEntries) f.invoice_id = invoice.id
    db.invoices.push(invoice)
  }

  // Développeurs : une clé de test et un point de terminaison de webhook.
  db.api_keys.push({
    business_id: business.id,
    id: ulid(),
    name: 'Boutique en ligne (test)',
    mode: 'test',
    prefix: 'kssa_test_demo1234',
    redacted_key: 'kssa_test_demo1234_••••••••••••',
    scopes: ['payment_requests:read', 'payment_requests:write', 'webhooks:read'],
    status: 'active',
    last_used_at: isoAgo(35),
    expires_at: null,
    revoked_at: null,
    created_at: isoAgo(15_000),
  })
  db.webhook_endpoints.push({
    business_id: business.id,
    id: ulid(),
    url: 'https://atelier-moka.example/webhooks/kassa',
    mode: 'test',
    events: ['payment.confirmed', 'payment.underpaid', 'payment.expired', 'invoice.issued'],
    status: 'active',
    consecutive_failures: 0,
    disabled_at: null,
    created_at: isoAgo(14_000),
    deliveries: [
      { id: ulid(), event_id: `evt_${randomAlnum(14)}`, event_type: 'payment.confirmed', attempt: 1, status: 'delivered', response_status: 200, response_excerpt: '{"ok":true}', next_attempt_at: null, delivered_at: isoAgo(85), failed_at: null, created_at: isoAgo(86) },
      { id: ulid(), event_id: `evt_${randomAlnum(14)}`, event_type: 'payment.underpaid', attempt: 3, status: 'failed', response_status: 500, response_excerpt: 'Internal Server Error', next_attempt_at: null, delivered_at: null, failed_at: isoAgo(590), created_at: isoAgo(600) },
    ],
  })

  // Notifications.
  const notify = (title: string, message: string, type: string, ago: number, read = false) =>
    db.notifications.push({ id: ulid(), user_id: merchant.id, type, title, message, read_at: read ? isoAgo(ago - 5) : null, created_at: isoAgo(ago) })
  notify('Paiement confirmé', 'La demande CMD-1046 (250 USDT) est confirmée sur la blockchain.', 'payment_confirmed', 86)
  notify('Vérification manuelle requise', 'Le transfert lié à CMD-1037 doit être vérifié manuellement.', 'payment_review_required', 10_090)
  notify('Facture émise', 'Votre facture de commissions KSA-T-2026-0001 est disponible.', 'invoice_issued', 1_400, true)

  return db
}

function isIn(minutes: number) {
  return isoIn(minutes)
}

// ── Logique de paiement partagée (création, simulation) ──────────────────────

export function setStatus(pr: PaymentRequestDetail, to: PaymentStatus, reason: string | null, actor: string, at = nowIso()) {
  if (pr.status === to) return
  pr.status_history.push({ from: pr.status, to, reason, actor_type: actor, at })
  pr.status = to
}

/**
 * Applique un transfert USDT reçu sur une demande : met à jour montants, statut et commission.
 * `forceStatus` permet aux données de démonstration de fixer l'état final.
 */
export function applyTransfer(db: MockDb, pr: Owned<PaymentRequestDetail>, amountUnits: bigint, forceStatus?: PaymentStatus, at = nowIso()) {
  const transfer: Owned<Transfer> = {
    business_id: pr.business_id,
    id: ulid(),
    object: 'transfer',
    network: 'TRON',
    token: 'USDT',
    tx_hash: randomHex(64),
    log_index: 0,
    from_address: fakeTronAddress(),
    to_address: pr.receiving_address ?? '',
    amount: money(amountUnits),
    block_number: 70_000_000 + Math.floor(Math.random() * 1_000_000),
    block_timestamp: at,
    status: 'success',
    finality: forceStatus === 'detected' ? 'included' : 'solidified',
    is_simulated: pr.mode === 'test',
    payment_request_id: pr.id,
    verified_at: at,
  }
  db.transfers.push(transfer)
  pr.payments.push({ id: ulid(), attribution: 'automatic', attribution_reason: null, transfer, created_at: at })
  pr.tx_hashes = [...(pr.tx_hashes ?? []), transfer.tx_hash]

  const received = units(pr.amount_received) + amountUnits
  const expected = units(pr.amount_expected)
  pr.amount_received = money(received)
  const diff = received - expected
  pr.amount_difference = { ...money(diff < 0n ? -diff : diff), direction: diff < 0n ? 'under' : diff > 0n ? 'over' : 'none' }
  pr.detected_at ??= at

  const status: PaymentStatus = forceStatus ?? (diff < 0n ? 'underpaid' : diff > 0n ? 'overpaid' : 'confirmed')
  if (status !== 'detected') setStatus(pr, 'detected', null, 'system', at)
  setStatus(pr, status, status === 'review_required' ? 'Transfert à rattacher manuellement.' : null, 'system', at)
  if (status === 'confirmed' || status === 'overpaid') {
    pr.confirmed_at = at
    recordFee(db, pr, at)
  }
}

export function recordFee(db: MockDb, pr: Owned<PaymentRequestDetail>, at = nowIso()) {
  if (db.fee_entries.some((f) => f.payment_request?.id === pr.id && f.type === 'fee')) return
  const base = units(pr.amount_requested)
  const fee = (base * BigInt(DEMO_RATE_BPS) + 5000n) / 10000n
  pr.fee = { ...money(fee), rate_bps: DEMO_RATE_BPS }
  db.fee_entries.push({
    business_id: pr.business_id,
    id: ulid(),
    type: 'fee',
    mode: pr.mode,
    amount: money(fee),
    base_amount: money(base),
    rate_bps: DEMO_RATE_BPS,
    payment_request: { id: pr.id, reference: pr.reference, merchant_order_ref: pr.merchant_order_ref },
    invoice_id: null,
    reverses_entry_id: null,
    reason: null,
    created_at: at,
  })
}
