import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Download, Plus } from 'lucide-react'
import {
  Button,
  Card,
  DataTable,
  DetailDrawer,
  EmptyState,
  ErrorState,
  Field,
  FilterChips,
  Input,
  PageHeader,
  Pagination,
  SearchInput,
  StatusBadge,
  buttonClass,
  type Column,
  type SortState,
} from '@/design-system'
import { downloadUrl } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { usePaymentRequests, type PaymentRequest, type PaymentRequestFilters } from './api'
import { CreatePaymentRequestDialog } from './CreatePaymentRequestDialog'
import { formatDateTime, shorten } from './format'
import { PaymentRequestDetailView } from './PaymentRequestDetail'

const STATUS_FILTERS = [
  { value: 'all', label: 'Toutes' },
  { value: 'pending,detected,confirming', label: 'En attente' },
  { value: 'confirmed,overpaid', label: 'Confirmées' },
  { value: 'underpaid', label: 'Insuffisantes' },
  { value: 'review_required,failed', label: 'À traiter' },
  { value: 'expired,cancelled', label: 'Expirées / annulées' },
] as const

type StatusFilter = (typeof STATUS_FILTERS)[number]['value']

const columns: Column<PaymentRequest>[] = [
  { key: 'reference', header: 'Référence', mono: true, cell: (r) => r.reference },
  { key: 'created_at', header: 'Date', sortable: true, cell: (r) => formatDateTime(r.created_at) },
  { key: 'amount', header: 'Attendu', align: 'right', sortable: true, cell: (r) => formatUsdt(r.amount_expected.amount_units, { exact: true }) },
  { key: 'received', header: 'Reçu', align: 'right', cell: (r) => formatUsdt(r.amount_received.amount_units, { exact: true }) },
  { key: 'status', header: 'Statut', cell: (r) => <StatusBadge kind="payment" status={r.status} /> },
  { key: 'order', header: 'Commande', hideOnMobile: true, cell: (r) => r.merchant_order_ref ?? '—' },
  {
    key: 'hash',
    header: 'Transaction',
    mono: true,
    hideOnMobile: true,
    cell: (r) => (r.tx_hashes && r.tx_hashes.length > 0 ? r.tx_hashes.map((h) => shorten(h, 8, 6)).join(', ') : '—'),
  },
  { key: 'address', header: 'Adresse', mono: true, hideOnMobile: true, cell: (r) => (r.receiving_address ? shorten(r.receiving_address) : '—') },
  { key: 'fee', header: 'Commission', align: 'right', hideOnMobile: true, cell: (r) => (r.fee ? formatUsdt(r.fee.amount_units, { exact: true }) : '—') },
]

/** Liste des demandes de paiement : filtres dans l'URL (partageables), pagination et tri côté serveur. */
export function PaymentRequestsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [creating, setCreating] = useState(params.get('new') === '1')
  const [search, setSearch] = useState(params.get('q') ?? '')

  const status = (params.get('status') ?? 'all') as StatusFilter
  const sortParam = (params.get('sort') ?? '-created_at') as NonNullable<PaymentRequestFilters['sort']>
  const filters: PaymentRequestFilters = {
    status: status === 'all' ? undefined : status,
    q: params.get('q') || undefined,
    from: params.get('from') || undefined,
    to: params.get('to') || undefined,
    sort: sortParam,
    page: Number.parseInt(params.get('page') ?? '1', 10) || 1,
  }
  const selected = params.get('selected')
  const query = usePaymentRequests(filters)

  const update = (changes: Record<string, string | undefined>, resetPage = true) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (resetPage) next.delete('page')
    setParams(next, { replace: true })
  }

  const sort: SortState = {
    key: sortParam.replace('-', ''),
    direction: sortParam.startsWith('-') ? 'desc' : 'asc',
  }
  const exportHref = downloadUrl('/api/dashboard/payment-requests/export', {
    status: filters.status,
    q: filters.q,
    from: filters.from,
    to: filters.to,
    sort: filters.sort,
  })
  const hasFilters = Boolean(filters.status || filters.q || filters.from || filters.to)

  return (
    <>
      <PageHeader
        title="Demandes de paiement"
        description="Chaque demande produit une page de paiement hébergée et un montant exact unique."
        action={
          <>
            <a className={buttonClass({ variant: 'secondary' })} href={exportHref} download>
              <Download size={16} aria-hidden="true" />
              Exporter en CSV
            </a>
            <Button icon={<Plus size={16} aria-hidden="true" />} onClick={() => setCreating(true)}>
              Créer une demande
            </Button>
          </>
        }
      />

      <form
        className="ks-row"
        style={{ alignItems: 'flex-end' }}
        onSubmit={(e) => {
          e.preventDefault()
          update({ q: search.trim() || undefined })
        }}
      >
        <div style={{ flex: '1 1 260px', maxWidth: 420 }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Référence, commande ou hash…" label="Rechercher une demande" />
        </div>
        <Field label="Du">
          <Input type="date" value={filters.from ?? ''} onChange={(e) => update({ from: e.target.value || undefined })} />
        </Field>
        <Field label="Au">
          <Input type="date" value={filters.to ?? ''} onChange={(e) => update({ to: e.target.value || undefined })} />
        </Field>
        <Button type="submit" variant="secondary">
          Rechercher
        </Button>
      </form>
      <FilterChips options={[...STATUS_FILTERS]} value={status} onChange={(value) => update({ status: value === 'all' ? undefined : value })} label="Filtrer par statut" />

      {query.isError ? (
        <Card>
          <ErrorState description={query.error.message} onRetry={() => void query.refetch()} />
        </Card>
      ) : (
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Demandes de paiement"
            columns={columns}
            rows={query.data?.data}
            loading={query.isPending}
            getRowId={(r) => r.id}
            sort={sort}
            onSortChange={(s) => update({ sort: `${s.direction === 'desc' ? '-' : ''}${s.key === 'amount' ? 'amount' : 'created_at'}` })}
            onRowClick={(r) => update({ selected: r.id }, false)}
            selectedId={selected ?? undefined}
            nowrap
            empty={
              <EmptyState
                title={hasFilters ? 'Aucune demande ne correspond' : 'Aucune demande de paiement'}
                description={hasFilters ? 'Modifiez la recherche ou les filtres.' : 'Créez une première demande pour obtenir un lien de paiement.'}
                action={hasFilters ? undefined : <Button onClick={() => setCreating(true)}>Créer une demande</Button>}
              />
            }
            footer={
              query.data && query.data.meta.last_page > 1 ? (
                <Pagination
                  page={query.data.meta.current_page}
                  pageCount={query.data.meta.last_page}
                  total={query.data.meta.total}
                  onPageChange={(page) => update({ page: String(page) }, false)}
                />
              ) : undefined
            }
          />
        </Card>
      )}

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => update({ selected: undefined }, false)}
        title="Détail de la demande"
        footer={
          selected ? (
            <Button variant="secondary" block onClick={() => navigate(`/app/payment-requests/${selected}`)}>
              Ouvrir en pleine page
            </Button>
          ) : undefined
        }
      >
        {selected ? <PaymentRequestDetailView id={selected} /> : null}
      </DetailDrawer>

      <CreatePaymentRequestDialog
        open={creating}
        onClose={() => {
          setCreating(false)
          if (params.get('new')) update({ new: undefined }, false)
        }}
      />
    </>
  )
}
