import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, DataTable, FilterChips, PageHeader, Pagination, SearchInput, type Column } from '@/design-system'
import { pageMeta, useMerchants, type MerchantRow } from '../api'
import { QueryState, StateBadge } from '../components'
import { formatDate } from '../lib'

const STATUS_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'active', label: 'Actifs' },
  { value: 'suspended', label: 'Suspendus' },
  { value: 'closed', label: 'Fermés' },
]

const columns: Column<MerchantRow>[] = [
  {
    key: 'name',
    header: 'Commerçant',
    cell: (m) => (
      <>
        <b>{m.name}</b>
        <br />
        <span className="ks-small ks-muted">{m.billing_email ?? m.website ?? '—'}</span>
      </>
    ),
  },
  { key: 'status', header: 'Statut', cell: (m) => <StateBadge status={m.status} /> },
  { key: 'requests', header: 'Demandes', align: 'right', cell: (m) => m.payment_requests_count },
  { key: 'wallets', header: 'Adresses', align: 'right', hideOnMobile: true, cell: (m) => m.wallet_addresses_count },
  { key: 'created', header: 'Inscription', hideOnMobile: true, cell: (m) => formatDate(m.created_at) },
]

export function MerchantsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useMerchants({ search, status, page })
  const meta = pageMeta(data?.meta)

  return (
    <>
      <PageHeader crumb="Administration" title="Commerçants" description="Recherche par nom, e-mail ou identifiant." />
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <div style={{ flex: 1, maxWidth: 420 }}>
          <SearchInput
            label="Rechercher un commerçant"
            placeholder="Nom, e-mail, identifiant…"
            value={search}
            onChange={(v) => {
              setSearch(v)
              setPage(1)
            }}
          />
        </div>
        <FilterChips
          label="Filtrer par statut"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
        />
      </div>
      <QueryState isLoading={false} error={error} onRetry={() => void refetch()}>
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Liste des commerçants"
            columns={columns}
            rows={data?.data}
            loading={isLoading}
            getRowId={(m) => m.id}
            onRowClick={(m) => navigate(`/admin/merchants/${m.id}`)}
            empty="Aucun commerçant ne correspond à ces critères."
            footer={<Pagination page={meta.current_page} pageCount={meta.last_page} total={meta.total} onPageChange={setPage} />}
          />
        </Card>
      </QueryState>
    </>
  )
}
