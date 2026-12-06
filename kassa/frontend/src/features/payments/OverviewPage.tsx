import { Link, useNavigate } from 'react-router'
import { ArrowRight, Plus, Wallet } from 'lucide-react'
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
  StatCard,
  StatusBadge,
  type Column,
} from '@/design-system'
import { useSession } from '@/lib/session'
import { formatUsdt } from '@/lib/money'
import { useFeeSummary } from '@/features/billing/api'
import { usePaymentRequests, type PaymentRequest } from './api'
import { formatDateTime } from './format'

/**
 * Vue d'ensemble de l'espace commerçant : indicateurs calculés à partir des données réelles du
 * backend (aucun chiffre inventé). Un compte vide affiche un état vide guidé plutôt que de faux chiffres.
 */
export function OverviewPage() {
  const session = useSession()
  const business = session.data?.business ?? null

  return (
    <>
      <PageHeader
        title="Vue d'ensemble"
        description={business ? business.name : 'Votre activité Kassa en un coup d’œil.'}
      />
      <OverviewMetrics />
      <RecentActivity />
    </>
  )
}

function OverviewMetrics() {
  const summary = useFeeSummary()
  const pending = usePaymentRequests({ status: 'pending,detected,confirming', per_page: 1 })

  if (summary.isPending) {
    return (
      <div className="ks-grid ks-grid--3" aria-busy="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Card key={i} style={{ padding: 'var(--space-4)' }}>
            <Skeleton height={56} />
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

  const { onchain, ledger, next_due } = summary.data
  const pendingCount = pending.data?.meta.total

  return (
    <div className="ks-grid ks-grid--3">
      <StatCard label="Paiements confirmés" value={String(onchain.confirmed_payments_count)} sub="Sur la période en cours" />
      <StatCard
        label="USDT reçus (on-chain)"
        value={formatUsdt(onchain.confirmed_received.amount_units)}
        sub="Vérifiés sur la blockchain TRON"
      />
      <StatCard
        label="Demandes en attente"
        value={pendingCount === undefined ? '…' : String(pendingCount)}
        sub="En attente de paiement ou de confirmation"
      />
      <StatCard
        label="Commissions dues"
        value={formatUsdt(ledger.outstanding.amount_units)}
        sub="Factures ouvertes non réglées"
      />
      <StatCard label="Commissions réglées" value={formatUsdt(ledger.paid.amount_units)} sub="Règlements vérifiés" />
      <StatCard
        label="Prochaine échéance"
        value={next_due ? formatUsdt(next_due.outstanding.amount_units) : '—'}
        sub={
          next_due ? (
            <Link to={`/app/invoices/${next_due.invoice_id}`}>{next_due.number}</Link>
          ) : (
            'Aucune facture ouverte'
          )
        }
      />
    </div>
  )
}

const columns: Column<PaymentRequest>[] = [
  { key: 'reference', header: 'Référence', mono: true, cell: (r) => r.reference },
  { key: 'created_at', header: 'Date', cell: (r) => formatDateTime(r.created_at) },
  { key: 'expected', header: 'Attendu', align: 'right', cell: (r) => formatUsdt(r.amount_expected.amount_units, { exact: true }) },
  { key: 'received', header: 'Reçu', align: 'right', cell: (r) => formatUsdt(r.amount_received.amount_units, { exact: true }) },
  { key: 'status', header: 'Statut', cell: (r) => <StatusBadge kind="payment" status={r.status} /> },
]

function RecentActivity() {
  const navigate = useNavigate()
  const recent = usePaymentRequests({ sort: '-created_at', per_page: 5 })

  return (
    <section aria-labelledby="overview-recent-title" className="ks-stack">
      <div className="ks-row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2 id="overview-recent-title" className="ks-h3" style={{ margin: 0 }}>
          Activité récente
        </h2>
        <Button variant="secondary" size="sm" icon={<Plus size={16} aria-hidden="true" />} onClick={() => navigate('/app/payment-requests?new=1')}>
          Créer une demande
        </Button>
      </div>
      {recent.isError ? (
        <Card>
          <ErrorState description={recent.error.message} onRetry={() => void recent.refetch()} />
        </Card>
      ) : (
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Dernières demandes de paiement"
            columns={columns}
            rows={recent.data?.data}
            loading={recent.isPending}
            getRowId={(r) => r.id}
            onRowClick={(r) => navigate(`/app/payment-requests/${r.id}`)}
            empty={
              <EmptyState
                icon={<Wallet size={22} />}
                title="Aucune activité pour l'instant"
                description="Créez une demande de paiement pour obtenir un lien et une page de paiement hébergée."
                action={
                  <Button icon={<ArrowRight size={16} aria-hidden="true" />} onClick={() => navigate('/app/payment-requests?new=1')}>
                    Créer ma première demande
                  </Button>
                }
              />
            }
          />
        </Card>
      )}
    </section>
  )
}
