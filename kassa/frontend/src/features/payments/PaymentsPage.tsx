import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowDownToLine } from 'lucide-react'
import {
  Badge,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  type Column,
} from '@/design-system'
import { formatUsdt } from '@/lib/money'
import { useTransfers, type Transfer } from './api'
import { FINALITY_LABEL, formatDateTime, shorten } from './format'

/** Montant d'un transfert : USDT (unités 10^6) ou, le cas échéant, TRX natif (sun). */
function transferAmount(t: Transfer): string {
  if ('amount_units' in t.amount) return formatUsdt(t.amount.amount_units, { exact: true })
  return `${formatUsdt(t.amount.amount_sun, { exact: true, withSymbol: false })} TRX`
}

const FINALITY_TONE: Record<string, 'neutral' | 'brand' | 'success'> = {
  seen: 'neutral',
  included: 'brand',
  solidified: 'success',
}

const columns: Column<Transfer>[] = [
  { key: 'date', header: 'Date', cell: (t) => formatDateTime(t.block_timestamp ?? t.verified_at) },
  { key: 'from', header: 'De', mono: true, cell: (t) => shorten(t.from_address) },
  { key: 'amount', header: 'Montant reçu', align: 'right', cell: (t) => transferAmount(t) },
  { key: 'tx', header: 'Transaction', mono: true, hideOnMobile: true, cell: (t) => shorten(t.tx_hash, 8, 6) },
  {
    key: 'finality',
    header: 'Finalité',
    cell: (t) => <Badge tone={FINALITY_TONE[t.finality] ?? 'neutral'}>{FINALITY_LABEL[t.finality] ?? t.finality}</Badge>,
  },
  {
    key: 'request',
    header: 'Demande',
    cell: (t) =>
      t.payment_request_id ? (
        <Link to={`/app/payment-requests/${t.payment_request_id}`}>Voir</Link>
      ) : (
        <span className="ks-muted">—</span>
      ),
  },
  {
    key: 'mode',
    header: 'Mode',
    hideOnMobile: true,
    cell: (t) => (t.is_simulated ? <Badge tone="warning">Simulé</Badge> : <Badge tone="neutral">Réel</Badge>),
  },
]

/**
 * Paiements reçus et vérifiés sur la blockchain (transferts USDT TRC-20 rattachés à une demande).
 * La vérité reste côté serveur : chaque ligne vient d'un transfert constaté on-chain.
 */
export function PaymentsPage() {
  const [page, setPage] = useState(1)
  const query = useTransfers('attributed', page)

  return (
    <>
      <PageHeader
        title="Paiements"
        description="Paiements reçus directement sur votre adresse et vérifiés sur le réseau TRON."
      />
      {query.isError ? (
        <Card>
          <ErrorState description={query.error.message} onRetry={() => void query.refetch()} />
        </Card>
      ) : (
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Paiements reçus et vérifiés sur la blockchain"
            columns={columns}
            rows={query.data?.data}
            loading={query.isPending}
            getRowId={(t) => t.id}
            nowrap
            empty={
              <EmptyState
                icon={<ArrowDownToLine size={22} />}
                title="Aucun paiement reçu"
                description="Les paiements apparaissent ici dès qu'un transfert USDT est détecté et vérifié sur la blockchain."
              />
            }
            footer={
              query.data && query.data.meta.last_page > 1 ? (
                <Pagination
                  page={query.data.meta.current_page}
                  pageCount={query.data.meta.last_page}
                  total={query.data.meta.total}
                  onPageChange={setPage}
                />
              ) : undefined
            }
          />
        </Card>
      )}
    </>
  )
}
