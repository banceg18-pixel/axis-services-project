import { useState } from 'react'
import { Link } from 'react-router'
import { Receipt } from 'lucide-react'
import {
  Badge,
  Callout,
  Card,
  CardBody,
  DataTable,
  EmptyState,
  ErrorState,
  FilterChips,
  PageHeader,
  Pagination,
  Skeleton,
  StatCard,
  type Column,
} from '@/design-system'
import { formatUsdt } from '@/lib/money'
import { useFeeEntries, useFeeSummary } from './api'
import { FEE_ENTRY_TYPE, formatDate, formatDateTime, formatPeriod, formatRateBps } from './format'
import { TableSection } from './TableSection'
import type { FeeEntry, FeeSummary } from './types'

type EntryFilter = 'all' | 'fee' | 'reversal' | 'adjustment'

const ENTRY_FILTERS: Array<{ value: EntryFilter; label: string }> = [
  { value: 'all', label: 'Toutes' },
  { value: 'fee', label: 'Commissions' },
  { value: 'reversal', label: 'Contre-passations' },
  { value: 'adjustment', label: 'Ajustements' },
]

export function FeesPage() {
  return (
    <>
      <PageHeader
        title="Commissions"
        description="Commissions dues à Kassa sur vos paiements confirmés. Vous recevez la totalité des USDT ; les commissions sont facturées périodiquement."
      />
      <FeeSummarySection />
      <FeeEntriesSection />
    </>
  )
}

function FeeSummarySection() {
  const summary = useFeeSummary()

  if (summary.isPending) {
    return (
      <div className="ks-grid ks-grid--4" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i}>
            <CardBody>
              <Skeleton height={60} />
            </CardBody>
          </Card>
        ))}
      </div>
    )
  }
  if (summary.isError) {
    return (
      <Card>
        <ErrorState description={summary.error.message} onRetry={() => void summary.refetch()} />
      </Card>
    )
  }
  return <FeeSummaryView data={summary.data} />
}

function FeeSummaryView({ data }: { data: FeeSummary }) {
  const { rate, ledger, onchain } = data
  const extras = [
    rate.fixed_fee.amount_units !== '0' ? `+ ${formatUsdt(rate.fixed_fee.amount_units)} par paiement` : null,
    rate.min_fee.amount_units !== '0' ? `minimum ${formatUsdt(rate.min_fee.amount_units)}` : null,
  ].filter(Boolean)

  return (
    <>
      {rate.is_demo_value ? (
        <Callout tone="warning" title="Taux de démonstration">
          Le taux affiché est une valeur de démonstration configurable : il ne constitue pas un tarif commercial validé.
        </Callout>
      ) : null}

      <section aria-labelledby="fees-ledger-title" className="ks-stack">
        <div>
          <h2 id="fees-ledger-title" className="ks-h3">
            Comptabilité Kassa
          </h2>
          <p className="ks-small ks-muted">
            Montants calculés dans le registre interne de Kassa. Ils ne correspondent à aucun mouvement de fonds tant
            qu'un règlement n'a pas été vérifié.
          </p>
        </div>
        <div className="ks-grid ks-grid--4">
          <StatCard
            label="Taux applicable"
            value={formatRateBps(rate.rate_bps)}
            sub={
              <>
                {rate.scope === 'business' ? 'Taux spécifique à votre compte' : 'Taux par défaut'}
                {extras.length ? ` · ${extras.join(' · ')}` : ''}
                {rate.is_demo_value ? ' · valeur de démonstration' : ''}
              </>
            }
          />
          <StatCard
            label="Dues non facturées"
            value={formatUsdt(ledger.uninvoiced.amount_units)}
            sub={`Période en cours : ${formatPeriod(data.current_period.start, data.current_period.end)}`}
          />
          <StatCard label="Facturées" value={formatUsdt(ledger.invoiced.amount_units)} sub="Total des factures émises" />
          <StatCard
            label="Réglées"
            value={formatUsdt(ledger.paid.amount_units)}
            sub={
              data.settlements_pending > 0
                ? `${data.settlements_pending} règlement(s) en cours de vérification`
                : 'Règlements vérifiés sur la blockchain'
            }
          />
          <StatCard
            label="Solde restant dû"
            value={formatUsdt(ledger.outstanding.amount_units)}
            sub="Factures ouvertes non réglées"
          />
          <StatCard
            label="Crédit disponible"
            value={formatUsdt(ledger.credit.amount_units)}
            sub="Trop-perçu imputé sur la prochaine facture"
          />
          <StatCard
            label="Prochaine échéance"
            value={data.next_due ? formatDate(data.next_due.due_at) : 'Aucune'}
            sub={
              data.next_due ? (
                <>
                  <Link to={`/app/invoices/${data.next_due.invoice_id}`}>{data.next_due.number}</Link> ·{' '}
                  {formatUsdt(data.next_due.outstanding.amount_units)} restant
                </>
              ) : (
                'Aucune facture ouverte'
              )
            }
          />
          <StatCard
            label="Commissions de la période"
            value={formatUsdt(ledger.period_fees.amount_units)}
            sub={`${ledger.eligible_payments_count} paiement(s) éligible(s) · base ${formatUsdt(ledger.eligible_base.amount_units)}`}
          />
        </div>
      </section>

      <section aria-labelledby="fees-onchain-title" className="ks-stack">
        <div>
          <h2 id="fees-onchain-title" className="ks-h3">
            Constaté sur la blockchain
          </h2>
          <p className="ks-small ks-muted">Paiements confirmés sur TRON pendant la période en cours, reçus directement sur votre adresse.</p>
        </div>
        <div className="ks-grid ks-grid--2">
          <StatCard label="Paiements confirmés" value={String(onchain.confirmed_payments_count)} sub="Période en cours" />
          <StatCard
            label="USDT reçus (on-chain)"
            value={formatUsdt(onchain.confirmed_received.amount_units)}
            sub="Montants vérifiés sur la blockchain"
          />
        </div>
      </section>
    </>
  )
}

function FeeEntriesSection() {
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState<EntryFilter>('all')
  const entries = useFeeEntries(page, filter)

  const columns: Column<FeeEntry>[] = [
    { key: 'date', header: 'Date', cell: (e) => formatDateTime(e.created_at) },
    {
      key: 'type',
      header: 'Type',
      cell: (e) => <Badge tone={e.type === 'fee' ? 'brand' : 'neutral'}>{FEE_ENTRY_TYPE[e.type] ?? e.type}</Badge>,
    },
    {
      key: 'payment',
      header: 'Paiement',
      mono: true,
      cell: (e) => e.payment_request?.reference ?? (e.reason ? <span className="ks-muted">{e.reason}</span> : '—'),
    },
    { key: 'base', header: 'Base', align: 'right', hideOnMobile: true, cell: (e) => formatUsdt(e.base_amount.amount_units) },
    { key: 'rate', header: 'Taux', align: 'right', hideOnMobile: true, cell: (e) => (e.rate_bps === null ? '—' : formatRateBps(e.rate_bps)) },
    { key: 'amount', header: 'Montant', align: 'right', cell: (e) => formatUsdt(e.amount.amount_units) },
    {
      key: 'invoice',
      header: 'Facture',
      cell: (e) => (e.invoice_id ? <Link to={`/app/invoices/${e.invoice_id}`}>Voir</Link> : <span className="ks-muted">Non facturée</span>),
    },
  ]

  return (
    <TableSection title="Détail des écritures">
      <FilterChips
          label="Filtrer par type"
          options={ENTRY_FILTERS}
          value={filter}
          onChange={(value) => {
            setFilter(value)
            setPage(1)
          }}
        />
        {entries.isError ? (
          <ErrorState description={entries.error.message} onRetry={() => void entries.refetch()} />
        ) : (
          <DataTable
            caption="Écritures du registre des commissions"
            columns={columns}
            rows={entries.data?.data}
            getRowId={(e) => e.id}
            loading={entries.isPending}
            empty={
              <EmptyState
                icon={<Receipt size={22} />}
                title="Aucune commission enregistrée"
                description="Une commission est calculée une seule fois, lorsqu'un paiement est confirmé sur la blockchain."
              />
            }
          />
        )}
        {entries.data && entries.data.meta.last_page > 1 ? (
          <Pagination page={page} pageCount={entries.data.meta.last_page} total={entries.data.meta.total} onPageChange={setPage} />
        ) : null}
    </TableSection>
  )
}
