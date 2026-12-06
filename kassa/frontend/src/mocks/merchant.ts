// Mode démo : espace commerçant (entreprise, portefeuilles, paiements, commissions, développeurs).

import type { PaymentStatus } from '@/design-system'
import type { FeeSummary } from '@/features/billing/types'
import {
  DEMO_RATE_BPS,
  KASSA_FEE_ADDRESS,
  applyTransfer,
  buildPaymentRequest,
  fakeTronAddress,
  isoAgo,
  isoIn,
  money,
  nowIso,
  randomAlnum,
  randomHex,
  setStatus,
  toUnits,
  ulid,
  units,
  type MockDb,
} from './db'
import { BusinessResource, PaymentRequestDetailResource, PaymentRequestResource, strip } from './resources'
import {
  NO_CONTENT,
  byNewest,
  created,
  currentBusinessId,
  currentUser,
  fail,
  invalid,
  notFound,
  paginate,
  route,
  type MockRequest,
} from './server'

const TRON_ADDRESS = /^T[1-9A-HJ-NP-Za-km-z]{33}$/
const TX_HASH = /^(0x)?[0-9a-fA-F]{64}$/

function business(req: MockRequest) {
  const id = currentBusinessId(req)
  return req.db.businesses.find((b) => b.id === id) ?? notFound()
}

function wallets(req: MockRequest) {
  const id = currentBusinessId(req)
  return req.db.wallets.filter((w) => w.business_id === id && !w.archived_at)
}

function wallet(req: MockRequest) {
  return wallets(req).find((w) => w.id === req.params.id) ?? notFound()
}

function paymentRequests(req: MockRequest) {
  const id = currentBusinessId(req)
  return req.db.payment_requests.filter((p) => p.business_id === id && p.mode === req.mode)
}

function paymentRequest(req: MockRequest) {
  const id = currentBusinessId(req)
  return req.db.payment_requests.find((p) => p.business_id === id && p.id === req.params.id) ?? notFound()
}

function onboardingState(req: MockRequest) {
  const b = business(req)
  const primary = wallets(req).find((w) => w.is_primary)
  const user = currentUser(req)
  const billingComplete = Boolean(b.legal_name && b.billing_address && b.billing_email && b.country)
  const steps = [
    { key: 'profile' as const, done: Boolean(b.name), required: true },
    { key: 'billing' as const, done: billingComplete, required: true },
    { key: 'wallet' as const, done: Boolean(primary), required: true },
    { key: 'wallet_verification' as const, done: primary?.verification.status === 'verified', required: true },
    { key: 'notifications' as const, done: b.onboarding_steps_done.includes('notifications') || user.email === 'demo@kassa.test', required: false },
    { key: 'first_payment_request' as const, done: req.db.payment_requests.some((p) => p.business_id === b.id), required: false },
    { key: 'api_guide' as const, done: req.db.api_keys.some((k) => k.business_id === b.id), required: false },
  ]
  return { completed_at: b.onboarding_completed_at, steps }
}

function notify(db: MockDb, businessId: string, type: string, title: string, message: string) {
  for (const user of db.users.filter((u) => u.business_id === businessId)) {
    db.notifications.push({ id: ulid(), user_id: user.id, type, title, message, read_at: null, created_at: nowIso() })
  }
}

// ── Commissions ──────────────────────────────────────────────────────────────

function feeSummary(req: MockRequest): FeeSummary {
  const id = currentBusinessId(req)
  const entries = req.db.fee_entries.filter((f) => f.business_id === id && f.mode === req.mode)
  const invoices = req.db.invoices.filter((i) => i.business_id === id && i.mode === req.mode)
  const sum = (list: Array<{ amount: { amount_units: string } }>) => list.reduce((s, f) => s + units(f.amount), 0n)
  const start = new Date()
  start.setDate(1)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setMonth(end.getMonth() + 1)
  end.setDate(0)
  const periodEntries = entries.filter((f) => new Date(f.created_at) >= start)
  const confirmed = req.db.payment_requests.filter((p) => p.business_id === id && p.mode === req.mode && (p.status === 'confirmed' || p.status === 'overpaid'))
  const paid = invoices.reduce((s, i) => s + units(i.amount_paid), 0n)
  const outstanding = invoices.filter((i) => i.status !== 'cancelled').reduce((s, i) => s + units(i.outstanding), 0n)
  const due = invoices.filter((i) => units(i.outstanding) > 0n && i.status !== 'cancelled').sort((a, b) => (a.due_at ?? '').localeCompare(b.due_at ?? ''))[0]
  const fees = entries.filter((f) => f.type === 'fee')
  return {
    mode: req.mode,
    rate: {
      rate_bps: DEMO_RATE_BPS,
      fixed_fee: money(0),
      min_fee: money(0),
      scope: 'default',
      is_demo_value: true,
      valid_from: isoAgo(60 * 24 * 90),
    },
    current_period: { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) },
    onchain: {
      confirmed_payments_count: confirmed.length,
      confirmed_received: money(confirmed.reduce((s, p) => s + units(p.amount_received), 0n)),
    },
    ledger: {
      eligible_payments_count: fees.length,
      eligible_base: money(fees.reduce((s, f) => s + units(f.base_amount), 0n)),
      period_fees: money(sum(periodEntries)),
      uninvoiced: money(sum(entries.filter((f) => !f.invoice_id))),
      invoiced: money(sum(entries.filter((f) => f.invoice_id))),
      paid: money(paid),
      outstanding: money(outstanding),
      credit: money(0),
    },
    settlements_pending: req.db.settlements.filter((s) => s.business_id === id && (s.status === 'submitted' || s.status === 'verifying')).length,
    next_due: due ? { invoice_id: due.id, number: due.number, due_at: due.due_at, outstanding: due.outstanding, status: due.status } : null,
  }
}

// ── Simulation de paiements (mode test) ──────────────────────────────────────

function simulate(req: MockRequest) {
  const pr = paymentRequest(req)
  if (pr.mode !== 'test') fail(403, 'La simulation est réservée au mode test.', 'forbidden')
  if (['confirmed', 'overpaid', 'cancelled', 'failed'].includes(pr.status)) {
    fail(409, 'Cette demande est déjà dans un état final.', 'invalid_state')
  }
  const scenario = String(req.body.scenario ?? 'exact')
  const expected = units(pr.amount_expected)
  const remaining = expected - units(pr.amount_received)
  let txHash = randomHex(64)

  const unattributed = (token: 'USDT' | 'TRX', to: string, amount: bigint) => {
    req.db.transfers.push({
      business_id: pr.business_id,
      id: ulid(),
      object: 'transfer',
      network: 'TRON',
      token,
      tx_hash: txHash,
      log_index: 0,
      from_address: fakeTronAddress(),
      to_address: to,
      amount: token === 'TRX' ? { amount_sun: amount.toString() } : money(amount),
      block_number: 70_000_000 + Math.floor(Math.random() * 1_000_000),
      block_timestamp: nowIso(),
      status: 'success',
      finality: 'solidified',
      is_simulated: true,
      payment_request_id: null,
      verified_at: nowIso(),
    })
  }

  switch (scenario) {
    case 'exact':
    case 'duplicate':
      applyTransfer(req.db, pr, remaining > 0n ? remaining : expected)
      break
    case 'partial':
      applyTransfer(req.db, pr, (remaining > 0n ? remaining : expected) / 2n)
      break
    case 'over':
      applyTransfer(req.db, pr, (remaining > 0n ? remaining : expected) + 5_000_000n)
      break
    case 'late':
      setStatus(pr, 'expired', 'Délai de paiement dépassé.', 'system')
      applyTransfer(req.db, pr, remaining > 0n ? remaining : expected, 'review_required')
      pr.status_history[pr.status_history.length - 1]!.reason = 'Paiement reçu après expiration : vérification manuelle.'
      break
    case 'failed': {
      req.db.transfers.push({
        business_id: pr.business_id,
        id: ulid(),
        object: 'transfer',
        network: 'TRON',
        token: 'USDT',
        tx_hash: txHash,
        log_index: 0,
        from_address: fakeTronAddress(),
        to_address: pr.receiving_address ?? '',
        amount: money(remaining),
        block_number: 70_000_000 + Math.floor(Math.random() * 1_000_000),
        block_timestamp: nowIso(),
        status: 'reverted',
        finality: 'solidified',
        is_simulated: true,
        payment_request_id: null,
        verified_at: nowIso(),
      })
      break
    }
    case 'wrong_token':
      unattributed('USDT', pr.receiving_address ?? '', remaining)
      break
    case 'wrong_recipient':
      unattributed('USDT', fakeTronAddress(), remaining)
      break
    case 'trx_native':
      unattributed('TRX', pr.receiving_address ?? '', 25_000_000n)
      break
    default:
      invalid('scenario', 'Scénario inconnu.')
  }

  const last = pr.payments[pr.payments.length - 1]
  if (last && ['exact', 'duplicate', 'partial', 'over', 'late'].includes(scenario)) txHash = last.transfer.tx_hash
  const labels: Partial<Record<PaymentStatus, string>> = {
    confirmed: 'Paiement confirmé',
    underpaid: 'Montant insuffisant',
    overpaid: 'Montant excédentaire',
    review_required: 'Vérification manuelle requise',
  }
  const label = labels[pr.status]
  if (label) notify(req.db, pr.business_id, `payment_${pr.status}`, label, `Demande ${pr.merchant_order_ref ?? pr.reference} : ${label.toLowerCase()} (simulation).`)
  return { simulated: true as const, scenario, tx_hash: txHash }
}

export function register(): void {
  // ── Entreprise et onboarding ──
  route('GET', '/api/dashboard/business', (req) => ({ data: BusinessResource(business(req)) }))

  route('PUT', '/api/dashboard/business', (req) => {
    const b = business(req)
    for (const key of ['name', 'website', 'legal_name', 'country', 'billing_address', 'billing_email'] as const) {
      if (key in req.body) {
        const value = req.body[key]
        b[key] = (typeof value === 'string' && value.trim() !== '' ? value.trim() : null) as never
      }
    }
    if (!b.name) invalid('name', "Le nom de l'entreprise est obligatoire.")
    return { data: BusinessResource(b) }
  })

  route('GET', '/api/dashboard/business/onboarding', (req) => ({ data: onboardingState(req) }))

  route('POST', '/api/dashboard/business/onboarding/complete', (req) => {
    const state = onboardingState(req)
    const missing = state.steps.filter((s) => s.required && !s.done).map((s) => s.key)
    if (missing.length) fail(422, `Étapes obligatoires incomplètes : ${missing.join(', ')}.`, 'onboarding_incomplete')
    const b = business(req)
    b.onboarding_completed_at ??= nowIso()
    return { data: onboardingState(req) }
  })

  // ── Portefeuilles ──
  route('GET', '/api/dashboard/wallets', (req) => ({ data: wallets(req).map(strip) }))

  route('POST', '/api/dashboard/wallets', (req) => {
    const address = String(req.body.address ?? '').trim()
    const label = String(req.body.label ?? '').trim() || 'Portefeuille'
    if (!TRON_ADDRESS.test(address)) invalid('address', 'Adresse TRON invalide : elle doit commencer par T et compter 34 caractères.')
    if (wallets(req).some((w) => w.address === address)) invalid('address', 'Cette adresse est déjà enregistrée.')
    const isFirst = !wallets(req).some((w) => w.is_primary)
    const w = {
      business_id: currentBusinessId(req),
      id: ulid(),
      network: 'TRON',
      address,
      label,
      is_primary: isFirst,
      verification: { status: 'unverified' as const, method: null, expires_at: null, verified_at: null },
      usable_from: isFirst ? nowIso() : null,
      archived_at: null,
      created_at: nowIso(),
    }
    req.db.wallets.push(w)
    return created({ data: strip(w) })
  })

  route('PATCH', '/api/dashboard/wallets/:id', (req) => {
    const w = wallet(req)
    const label = String(req.body.label ?? '').trim()
    if (!label) invalid('label', 'Le libellé est obligatoire.')
    w.label = label
    return { data: strip(w) }
  })

  route('DELETE', '/api/dashboard/wallets/:id', (req) => {
    const w = wallet(req)
    if (w.is_primary) fail(422, "L'adresse principale ne peut pas être archivée.", 'primary_wallet')
    w.archived_at = nowIso()
    return NO_CONTENT
  })

  route('POST', '/api/dashboard/wallets/:id/primary', (req) => {
    const user = currentUser(req)
    if (String(req.body.password ?? '') !== user.password) invalid('password', 'Le mot de passe est incorrect.')
    const w = wallet(req)
    if (w.verification.status !== 'verified') fail(422, "Vérifiez d'abord le contrôle de cette adresse.", 'wallet_unverified')
    for (const other of wallets(req)) other.is_primary = false
    w.is_primary = true
    w.usable_from = isoIn(24 * 60)
    return { data: strip(w) }
  })

  route('GET', '/api/dashboard/wallets/:id/history', (req) => {
    const w = wallet(req)
    const linked = req.db.payment_requests.filter((p) => p.receiving_address === w.address).sort(byNewest)
    return {
      data: {
        payment_requests_count: linked.length,
        first_used_at: linked[linked.length - 1]?.created_at ?? null,
        last_used_at: linked[0]?.created_at ?? null,
        recent: linked.slice(0, 5).map((p) => ({
          id: p.id,
          reference: p.reference,
          mode: p.mode,
          status: p.status,
          amount_requested_units: p.amount_requested.amount_units,
          created_at: p.created_at,
        })),
      },
    }
  })

  route('POST', '/api/dashboard/wallets/:id/verification/signature/challenge', (req) => {
    const w = wallet(req)
    w.verification = { status: 'pending', method: 'signature', expires_at: isoIn(15), verified_at: null }
    return { data: { message: `Kassa — je confirme contrôler l'adresse ${w.address}. Code : ${randomAlnum(10)}`, expires_at: isoIn(15) } }
  })

  route('POST', '/api/dashboard/wallets/:id/verification/signature', (req) => {
    const w = wallet(req)
    if (!String(req.body.signature ?? '').trim()) invalid('signature', 'La signature est obligatoire.')
    w.verification = { status: 'verified', method: 'signature', expires_at: null, verified_at: nowIso() }
    return { data: strip(w) }
  })

  route('POST', '/api/dashboard/wallets/:id/verification/transfer/challenge', (req) => {
    const w = wallet(req)
    const sun = 1_000_000 + Math.floor(Math.random() * 99_999)
    w.verification = { status: 'pending', method: 'micro_transfer', expires_at: isoIn(60), verified_at: null }
    return { data: { to_address: KASSA_FEE_ADDRESS, amount_sun: String(sun), amount_trx: (sun / 1_000_000).toFixed(6), expires_at: isoIn(60) } }
  })

  route('POST', '/api/dashboard/wallets/:id/verification/transfer', (req) => {
    const w = wallet(req)
    if (!TX_HASH.test(String(req.body.tx_hash ?? '').trim())) invalid('tx_hash', 'Hash de transaction invalide (64 caractères hexadécimaux).')
    w.verification = { status: 'verified', method: 'micro_transfer', expires_at: null, verified_at: nowIso() }
    return { data: strip(w) }
  })

  // ── Demandes de paiement ──
  route('GET', '/api/dashboard/payment-requests', (req) => {
    let items = paymentRequests(req)
    const status = req.query.get('status')
    const q = req.query.get('q')?.toLowerCase()
    const from = req.query.get('from')
    const to = req.query.get('to')
    if (status) {
      const wanted = status.split(',')
      items = items.filter((p) => wanted.includes(p.status) || (wanted.includes('pending') && p.status === 'created'))
    }
    if (q) {
      items = items.filter((p) => [p.reference, p.merchant_order_ref, p.description, ...(p.tx_hashes ?? [])].some((v) => v?.toLowerCase().includes(q)))
    }
    if (from) items = items.filter((p) => (p.created_at ?? '') >= from)
    if (to) items = items.filter((p) => (p.created_at ?? '').slice(0, 10) <= to)
    const sort = req.query.get('sort') ?? '-created_at'
    const dir = sort.startsWith('-') ? -1 : 1
    items = [...items].sort((a, b) =>
      sort.endsWith('amount')
        ? dir * Number(units(a.amount_requested) - units(b.amount_requested))
        : dir * (a.created_at ?? '').localeCompare(b.created_at ?? ''),
    )
    const page = paginate(items, req.query)
    return { ...page, data: page.data.map(PaymentRequestResource) }
  })

  route('POST', '/api/dashboard/payment-requests', (req) => {
    const amount = toUnits(String(req.body.amount ?? ''))
    if (amount === null || amount <= 0n) invalid('amount', 'Saisissez un montant USDT valide (6 décimales maximum).')
    const primary = wallets(req).find((w) => w.is_primary)
    if (!primary) fail(422, 'Ajoutez une adresse de réception principale avant de créer une demande.', 'no_primary_wallet')
    if (req.mode === 'live' && primary!.verification.status !== 'verified') {
      fail(422, 'Vérifiez votre adresse principale avant de créer une demande en production.', 'wallet_unverified')
    }
    const pr = buildPaymentRequest({
      business_id: currentBusinessId(req),
      mode: req.mode,
      amount_units: amount!,
      receiving_address: primary!.address,
      merchant_order_ref: String(req.body.merchant_order_ref ?? '').trim() || null,
      description: String(req.body.description ?? '').trim() || null,
      expires_in_minutes: Number(req.body.expires_in_minutes) || 60,
      return_url: String(req.body.return_url ?? '').trim() || null,
      created_via: 'dashboard',
    })
    req.db.payment_requests.push(pr)
    return created({ data: PaymentRequestResource(pr) })
  })

  route('GET', '/api/dashboard/payment-requests/:id', (req) => ({ data: PaymentRequestDetailResource(paymentRequest(req)) }))

  route('POST', '/api/dashboard/payment-requests/:id/cancel', (req) => {
    const pr = paymentRequest(req)
    if (!['created', 'pending'].includes(pr.status)) fail(409, 'Seule une demande en attente peut être annulée.', 'invalid_state')
    setStatus(pr, 'cancelled', 'Annulée par le commerçant.', 'user')
    return { data: PaymentRequestResource(pr) }
  })

  route('POST', '/api/dashboard/payment-requests/:id/accept-underpaid', (req) => {
    const pr = paymentRequest(req)
    if (pr.status !== 'underpaid') fail(409, "Seule une demande au montant insuffisant peut être acceptée.", 'invalid_state')
    pr.underpaid_accepted_at = nowIso()
    setStatus(pr, 'confirmed', 'Montant insuffisant accepté par le commerçant.', 'user')
    pr.confirmed_at = nowIso()
    return { data: PaymentRequestResource(pr) }
  })

  route('POST', '/api/dashboard/payment-requests/:id/simulate', simulate)

  route('GET', '/api/dashboard/transfers', (req) => {
    const id = currentBusinessId(req)
    const items = req.db.transfers
      .filter((t) => t.business_id === id && t.is_simulated === (req.mode === 'test') && t.payment_request_id)
      .sort((a, b) => (b.block_timestamp ?? '').localeCompare(a.block_timestamp ?? ''))
    const page = paginate(items, req.query)
    return { ...page, data: page.data.map(strip) }
  })

  route('GET', '/api/dashboard/transfers/unattributed', (req) => {
    const id = currentBusinessId(req)
    const items = req.db.transfers
      .filter((t) => t.business_id === id && t.is_simulated === (req.mode === 'test') && !t.payment_request_id)
      .sort((a, b) => (b.block_timestamp ?? '').localeCompare(a.block_timestamp ?? ''))
    const page = paginate(items, req.query)
    return { ...page, data: page.data.map(strip) }
  })

  // ── Page de paiement publique ──
  route('GET', '/api/public/pay/:reference', (req) => {
    const pr = req.db.payment_requests.find((p) => p.reference === req.params.reference) ?? notFound()
    const b = req.db.businesses.find((x) => x.id === pr.business_id)
    const remaining = units(pr.amount_expected) - units(pr.amount_received)
    return {
      data: {
        reference: pr.reference,
        merchant_name: b?.name ?? 'Commerçant',
        description: pr.description,
        merchant_order_ref: pr.merchant_order_ref,
        amount_expected: pr.amount_expected,
        amount_received: pr.amount_received,
        amount_remaining: money(remaining > 0n ? remaining : 0n),
        token: 'USDT',
        network: pr.network,
        receiving_address: pr.receiving_address ?? '',
        status: pr.status,
        expires_at: pr.expires_at,
        detected_at: pr.detected_at,
        confirmed_at: pr.confirmed_at,
        is_test: pr.mode === 'test',
        provider_degraded: false,
        return_url: pr.return_url,
      },
    }
  })

  // ── Commissions, factures, règlements ──
  route('GET', '/api/dashboard/fees/summary', (req) => ({ data: feeSummary(req) }))

  route('GET', '/api/dashboard/fees/entries', (req) => {
    const id = currentBusinessId(req)
    const type = req.query.get('type')
    const items = req.db.fee_entries
      .filter((f) => f.business_id === id && f.mode === req.mode && (!type || f.type === type))
      .sort(byNewest)
    const page = paginate(items, req.query)
    return { ...page, data: page.data.map(strip) }
  })

  route('GET', '/api/dashboard/invoices', (req) => {
    const id = currentBusinessId(req)
    const status = req.query.get('status')
    const items = req.db.invoices
      .filter((i) => i.business_id === id && i.mode === req.mode && (!status || i.status === status))
      .sort((a, b) => (b.issued_at ?? '').localeCompare(a.issued_at ?? ''))
    const page = paginate(items, req.query)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- le détail (lignes, règlements) n'est renvoyé que sur la fiche.
    return { ...page, data: page.data.map(({ items: _items, settlements: _settlements, ...rest }) => strip(rest)) }
  })

  route('GET', '/api/dashboard/invoices/:id', (req) => {
    const id = currentBusinessId(req)
    const invoice = req.db.invoices.find((i) => i.business_id === id && i.id === req.params.id) ?? notFound()
    return { data: strip(invoice) }
  })

  route('GET', '/api/dashboard/settlements/instructions', (req) => ({
    data: {
      configured: true,
      address: KASSA_FEE_ADDRESS,
      network: 'TRON',
      token: 'USDT',
      amount_due: feeSummary(req).ledger.outstanding,
      warnings: ['Mode démo : aucune adresse réelle, aucun fonds ne doit être envoyé.'],
    },
  }))

  route('GET', '/api/dashboard/settlements', (req) => {
    const id = currentBusinessId(req)
    const items = req.db.settlements.filter((s) => s.business_id === id && s.mode === req.mode).sort(byNewest)
    const page = paginate(items, req.query)
    return { ...page, data: page.data.map(strip) }
  })

  route('POST', '/api/dashboard/settlements', (req) => {
    const txHash = String(req.body.tx_hash ?? '').trim()
    if (!TX_HASH.test(txHash)) invalid('tx_hash', 'Hash de transaction invalide (64 caractères hexadécimaux).')
    const id = currentBusinessId(req)
    if (req.db.settlements.some((s) => s.tx_hash === txHash)) invalid('tx_hash', 'Cette transaction a déjà été soumise.')
    const open = req.db.invoices
      .filter((i) => i.business_id === id && i.mode === req.mode && units(i.outstanding) > 0n && i.status !== 'cancelled')
      .sort((a, b) => (a.due_at ?? '').localeCompare(b.due_at ?? ''))
    const due = open.reduce((s, i) => s + units(i.outstanding), 0n)
    const settlement = {
      business_id: id,
      id: ulid(),
      mode: req.mode,
      status: 'confirmed' as const,
      tx_hash: txHash,
      amount: money(due),
      verification_attempts: 1,
      verified_at: nowIso(),
      rejection_reason: null,
      allocations: open.map((i) => ({ invoice_id: i.id, amount_allocated: i.outstanding })),
      created_at: nowIso(),
    }
    for (const invoice of open) {
      invoice.settlements = [...(invoice.settlements ?? []), { settlement_id: settlement.id, amount_allocated: invoice.outstanding, tx_hash: txHash, verified_at: nowIso() }]
      invoice.amount_paid = invoice.total
      invoice.outstanding = money(0)
      invoice.status = 'paid'
      invoice.paid_at = nowIso()
    }
    req.db.settlements.push(settlement)
    return created({ data: strip(settlement) })
  })

  // ── Développeurs : clés API ──
  route('GET', '/api/dashboard/api-keys', (req) => {
    const id = currentBusinessId(req)
    return { data: req.db.api_keys.filter((k) => k.business_id === id).sort(byNewest).map(strip) }
  })

  const newKey = (req: MockRequest, name: string, mode: 'test' | 'live', scopes: string[]) => {
    const prefix = `kssa_${mode}_${randomAlnum(8).toLowerCase()}`
    const secret = `${prefix}_${randomAlnum(32)}`
    const key = {
      business_id: currentBusinessId(req),
      id: ulid(),
      name,
      mode,
      prefix,
      redacted_key: `${prefix}_••••••••••••`,
      scopes,
      status: 'active' as const,
      last_used_at: null,
      expires_at: null,
      revoked_at: null,
      created_at: nowIso(),
    }
    req.db.api_keys.push(key)
    return { key, secret }
  }

  route('POST', '/api/dashboard/api-keys', (req) => {
    const name = String(req.body.name ?? '').trim()
    if (!name) invalid('name', 'Le nom de la clé est obligatoire.')
    const scopes = Array.isArray(req.body.scopes) ? (req.body.scopes as string[]) : []
    if (!scopes.length) invalid('scopes', 'Choisissez au moins une permission.')
    const mode = req.body.mode === 'live' ? 'live' : 'test'
    if (mode === 'live' && String(req.body.password ?? '') !== currentUser(req).password) invalid('password', 'Le mot de passe est incorrect.')
    const { key, secret } = newKey(req, name, mode, scopes)
    return created({ data: strip(key), secret })
  })

  route('POST', '/api/dashboard/api-keys/:id/roll', (req) => {
    const id = currentBusinessId(req)
    const old = req.db.api_keys.find((k) => k.business_id === id && k.id === req.params.id) ?? notFound()
    const { key, secret } = newKey(req, old.name, old.mode, old.scopes)
    if (req.body.immediately) {
      old.status = 'revoked'
      old.revoked_at = nowIso()
    } else {
      old.expires_at = isoIn(24 * 60)
    }
    return created({ data: strip(key), secret, replaced_key_id: old.id })
  })

  route('DELETE', '/api/dashboard/api-keys/:id', (req) => {
    const id = currentBusinessId(req)
    const key = req.db.api_keys.find((k) => k.business_id === id && k.id === req.params.id) ?? notFound()
    key.status = 'revoked'
    key.revoked_at = nowIso()
    return { data: strip(key) }
  })

  route('GET', '/api/dashboard/api-keys/:id/logs', (req) => {
    const id = currentBusinessId(req)
    const key = req.db.api_keys.find((k) => k.business_id === id && k.id === req.params.id) ?? notFound()
    if (!key.last_used_at) return { data: [] }
    const calls: Array<[string, string, number]> = [
      ['POST', '/api/v1/payment-requests', 201],
      ['GET', '/api/v1/payment-requests', 200],
      ['GET', '/api/v1/payment-requests/pr_demo', 200],
      ['POST', '/api/v1/payment-requests', 409],
    ]
    return {
      data: calls.map(([method, path, status], i) => ({
        id: ulid(),
        method,
        path,
        status,
        ip: '203.0.113.24',
        duration_ms: 40 + i * 13,
        created_at: isoAgo(35 + i * 47),
      })),
    }
  })

  // ── Développeurs : webhooks ──
  const endpoint = (req: MockRequest) => {
    const id = currentBusinessId(req)
    return req.db.webhook_endpoints.find((e) => e.business_id === id && e.id === req.params.id) ?? notFound()
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- l'historique des livraisons a sa propre route.
  const endpointResource = (e: ReturnType<typeof endpoint>) => strip((({ deliveries, ...rest }) => rest)(e))

  route('GET', '/api/dashboard/webhook-endpoints', (req) => {
    const id = currentBusinessId(req)
    return { data: req.db.webhook_endpoints.filter((e) => e.business_id === id).sort(byNewest).map(endpointResource) }
  })

  route('POST', '/api/dashboard/webhook-endpoints', (req) => {
    const url = String(req.body.url ?? '').trim()
    if (!/^https:\/\/[^\s/]+\.[^\s]+/.test(url)) invalid('url', "L'URL doit être publique et commencer par https://.")
    const events = Array.isArray(req.body.events) ? (req.body.events as string[]) : []
    if (!events.length) invalid('events', 'Choisissez au moins un événement.')
    const e = {
      business_id: currentBusinessId(req),
      id: ulid(),
      url,
      mode: req.body.mode === 'live' ? ('live' as const) : ('test' as const),
      events,
      status: 'active' as const,
      consecutive_failures: 0,
      disabled_at: null,
      created_at: nowIso(),
      deliveries: [],
    }
    req.db.webhook_endpoints.push(e)
    return created({ data: endpointResource(e), secret: `whsec_${randomAlnum(32)}` })
  })

  route('POST', '/api/dashboard/webhook-endpoints/:id/rotate-secret', (req) => {
    endpoint(req)
    return { secret: `whsec_${randomAlnum(32)}` }
  })

  route('POST', '/api/dashboard/webhook-endpoints/:id/enable', (req) => {
    const e = endpoint(req)
    e.status = 'active'
    e.disabled_at = null
    e.consecutive_failures = 0
    return { data: endpointResource(e) }
  })

  route('POST', '/api/dashboard/webhook-endpoints/:id/test', (req) => {
    const e = endpoint(req)
    const delivery = {
      id: ulid(),
      event_id: `evt_${randomAlnum(14)}`,
      event_type: 'webhook.test',
      attempt: 1,
      status: 'delivered' as const,
      response_status: 200,
      response_excerpt: '{"received":true}',
      next_attempt_at: null,
      delivered_at: nowIso(),
      failed_at: null,
      created_at: nowIso(),
    }
    e.deliveries.unshift(delivery)
    return { data: delivery }
  })

  route('DELETE', '/api/dashboard/webhook-endpoints/:id', (req) => {
    const e = endpoint(req)
    req.db.webhook_endpoints = req.db.webhook_endpoints.filter((x) => x.id !== e.id)
    return NO_CONTENT
  })

  route('GET', '/api/dashboard/webhook-endpoints/:id/deliveries', (req) => ({ data: endpoint(req).deliveries }))

  route('POST', '/api/dashboard/webhook-deliveries/:id/retry', (req) => {
    const id = currentBusinessId(req)
    for (const e of req.db.webhook_endpoints.filter((x) => x.business_id === id)) {
      const d = e.deliveries.find((x) => x.id === req.params.id)
      if (d) {
        Object.assign(d, { status: 'delivered', attempt: d.attempt + 1, response_status: 200, response_excerpt: '{"ok":true}', delivered_at: nowIso(), failed_at: null })
        return { data: d }
      }
    }
    return notFound()
  })

  // ── Notifications ──
  const myNotifications = (req: MockRequest) => {
    const user = currentUser(req)
    return req.db.notifications.filter((n) => n.user_id === user.id).sort(byNewest)
  }

  route('GET', '/api/dashboard/notifications', (req) => {
    const items = myNotifications(req)
    const page = paginate(items, req.query, 20, { unread: items.filter((n) => !n.read_at).length })
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- champ interne.
    return { ...page, data: page.data.map(({ user_id, ...n }) => n) }
  })

  route('POST', '/api/dashboard/notifications/:id/read', (req) => {
    const n = myNotifications(req).find((x) => x.id === req.params.id) ?? notFound()
    n.read_at ??= nowIso()
    return NO_CONTENT
  })

  route('POST', '/api/dashboard/notifications/read-all', (req) => {
    for (const n of myNotifications(req)) n.read_at ??= nowIso()
    return NO_CONTENT
  })
}
