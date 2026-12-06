import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FileText } from 'lucide-react'
import {
  DataTable,
  EmptyState,
  ErrorState,
  FilterChips,
  PageHeader,
  Pagination,
  StatusBadge,
  type Column,
} from '@/design-system'
import { formatUsdt } from '@/lib/money'
import { useInvoices } from './api'
import { formatDate, formatPeriod } from './format'
import { SettlementInstructionsCard, SettlementsCard } from './SettlementPanel'
import { TableSection } from './TableSection'
import type { Invoice } from './types'

type StatusFilter = 'all' | 'issued' | 'partially_paid' | 'overdue' | 'paid'

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Toutes' },
  { value: 'issued', label: 'Émises' },
  { value: 'partially_paid', label: 'Partiellement réglées' },
  { value: 'overdue', label: 'En retard' },
  { value: 'paid', label: 'Réglées' },
]

export function InvoicesPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<StatusFilter>('all')
  const invoices = useInvoices(page, status)

  const columns: Column<Invoice>[] = [
    { key: 'number', header: 'Facture', mono: true, cell: (i) => i.number },
    { key: 'period', header: 'Période', hideOnMobile: true, cell: (i) => formatPeriod(i.period.start, i.period.end) },
    { key: 'status', header: 'Statut', cell: (i) => <StatusBadge kind="invoice" status={i.status} /> },
    { key: 'total', header: 'Total', align: 'right', cell: (i) => formatUsdt(i.total.amount_units) },
    { key: 'paid', header: 'Réglé', align: 'right', hideOnMobile: true, cell: (i) => formatUsdt(i.amount_paid.amount_units) },
    { key: 'due', header: 'Échéance', cell: (i) => formatDate(i.due_at) },
  ]

  return (
    <>
      <PageHeader
        title="Factures"
        description="Factures de commissions émises par Kassa et règlements associés."
      />
      <TableSection title="Factures émises">
          <FilterChips
            label="Filtrer par statut"
            options={STATUS_FILTERS}
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          />
          {invoices.isError ? (
            <ErrorState description={invoices.error.message} onRetry={() => void invoices.refetch()} />
          ) : (
            <DataTable
              caption="Factures de commissions"
              columns={columns}
              rows={invoices.data?.data}
              getRowId={(i) => i.id}
              loading={invoices.isPending}
              onRowClick={(i) => void navigate(`/app/invoices/${i.id}`)}
              empty={
                <EmptyState
                  icon={<FileText size={22} />}
                  title="Aucune facture"
                  description="Les commissions sont regroupées dans une facture à la fin de chaque période de facturation."
                />
              }
            />
          )}
          {invoices.data && invoices.data.meta.last_page > 1 ? (
            <Pagination page={page} pageCount={invoices.data.meta.last_page} total={invoices.data.meta.total} onPageChange={setPage} />
          ) : null}
      </TableSection>
      <div className="ks-grid ks-grid--2">
        <SettlementInstructionsCard />
        <SettlementsCard />
      </div>
    </>
  )
}
