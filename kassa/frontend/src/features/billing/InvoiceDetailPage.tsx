import { Link, useParams } from 'react-router'
import { Download } from 'lucide-react'
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  CopyField,
  DataTable,
  EmptyState,
  ErrorState,
  KeyValueList,
  PageHeader,
  Skeleton,
  StatusBadge,
  buttonClass,
  type Column,
} from '@/design-system'
import { ApiError, downloadUrl } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { useInvoice } from './api'
import { FEE_ENTRY_TYPE, formatDate, formatDateTime, formatPeriod, formatRateBps, shortHash } from './format'
import { SettlementInstructionsCard } from './SettlementPanel'
import { TableSection } from './TableSection'
import type { Invoice, InvoiceAllocation, InvoiceItem } from './types'

export function InvoiceDetailPage() {
  const { id = '' } = useParams()
  const invoice = useInvoice(id)

  if (invoice.isPending) {
    return (
      <>
        <PageHeader title="Facture" crumb={<Link to="/app/invoices">Factures</Link>} />
        <Card>
          <CardBody>
            <Skeleton height={160} />
          </CardBody>
        </Card>
      </>
    )
  }
  if (invoice.isError) {
    const notFound = invoice.error instanceof ApiError && invoice.error.status === 404
    return (
      <>
        <PageHeader title="Facture" crumb={<Link to="/app/invoices">Factures</Link>} />
        <Card>
          {notFound ? (
            <EmptyState title="Facture introuvable" description="Cette facture n'existe pas ou n'appartient pas à votre compte." />
          ) : (
            <ErrorState description={invoice.error.message} onRetry={() => void invoice.refetch()} />
          )}
        </Card>
      </>
    )
  }
  return <InvoiceView invoice={invoice.data} />
}

function InvoiceView({ invoice }: { invoice: Invoice }) {
  const open = ['issued', 'partially_paid', 'overdue'].includes(invoice.status)

  const itemColumns: Column<InvoiceItem>[] = [
    { key: 'date', header: 'Date', hideOnMobile: true, cell: (i) => formatDateTime(i.recorded_at) },
    { key: 'type', header: 'Type', cell: (i) => FEE_ENTRY_TYPE[i.type] ?? i.type },
    {
      key: 'payment',
      header: 'Paiement',
      mono: true,
      cell: (i) => i.payment_request?.reference ?? (i.reason ? <span className="ks-muted">{i.reason}</span> : '—'),
    },
    {
      key: 'order',
      header: 'Commande',
      hideOnMobile: true,
      cell: (i) => i.payment_request?.merchant_order_ref ?? '—',
    },
    { key: 'base', header: 'Base', align: 'right', hideOnMobile: true, cell: (i) => formatUsdt(i.base_amount.amount_units) },
    { key: 'rate', header: 'Taux', align: 'right', hideOnMobile: true, cell: (i) => (i.rate_bps === null ? '—' : formatRateBps(i.rate_bps)) },
    { key: 'amount', header: 'Montant', align: 'right', cell: (i) => formatUsdt(i.amount.amount_units) },
  ]

  const allocationColumns: Column<InvoiceAllocation>[] = [
    {
      key: 'hash',
      header: 'Transaction',
      cell: (a) => <CopyField value={a.tx_hash} display={shortHash(a.tx_hash)} copyLabel="Copier le hash" />,
    },
    { key: 'verified', header: 'Vérifié le', cell: (a) => formatDateTime(a.verified_at) },
    { key: 'amount', header: 'Montant imputé', align: 'right', cell: (a) => formatUsdt(a.amount_allocated.amount_units) },
  ]

  return (
    <>
      <PageHeader
        title={`Facture ${invoice.number}`}
        crumb={<Link to="/app/invoices">Factures</Link>}
        description={`Période du ${formatPeriod(invoice.period.start, invoice.period.end)}`}
        action={
          <a
            className={buttonClass({ variant: 'secondary' })}
            href={downloadUrl(`/api/dashboard/invoices/${encodeURIComponent(invoice.id)}/export`)}
            download
          >
            <Download size={16} aria-hidden="true" />
            Exporter en CSV
          </a>
        }
      />
      <div className="ks-grid ks-grid--2">
        <Card>
          <CardHeader
            title="Récapitulatif"
            actions={
              <>
                {invoice.mode === 'test' ? <Badge tone="neutral">Mode test</Badge> : null}
                <StatusBadge kind="invoice" status={invoice.status} />
              </>
            }
          />
          <CardBody>
            <KeyValueList
              items={[
                { label: 'Sous-total', value: formatUsdt(invoice.subtotal.amount_units) },
                { label: 'Ajustements', value: formatUsdt(invoice.adjustments.amount_units) },
                { label: 'Total', value: <strong>{formatUsdt(invoice.total.amount_units)}</strong> },
                { label: 'Réglé (vérifié)', value: formatUsdt(invoice.amount_paid.amount_units) },
                { label: 'Reste à régler', value: formatUsdt(invoice.outstanding.amount_units, { exact: true }) },
                { label: 'Émise le', value: formatDate(invoice.issued_at) },
                { label: 'Échéance', value: formatDate(invoice.due_at) },
                ...(invoice.paid_at ? [{ label: 'Réglée le', value: formatDate(invoice.paid_at) }] : []),
              ]}
            />
          </CardBody>
        </Card>
        {open ? <SettlementInstructionsCard /> : null}
      </div>
      <TableSection title="Lignes de la facture">
        <DataTable
          caption="Commissions incluses dans la facture"
          columns={itemColumns}
          rows={invoice.items ?? []}
          getRowId={(i) => i.id}
          empty={<EmptyState title="Aucune ligne" />}
        />
      </TableSection>
      <TableSection title="Règlements imputés">
          <DataTable
            caption="Règlements vérifiés imputés sur cette facture"
            columns={allocationColumns}
            rows={invoice.settlements ?? []}
            getRowId={(a) => `${a.settlement_id}-${a.tx_hash}`}
            empty={
              <EmptyState
                title="Aucun règlement imputé"
                description="Un règlement n'est imputé qu'après sa vérification sur la blockchain."
              />
            }
          />
      </TableSection>
    </>
  )
}
