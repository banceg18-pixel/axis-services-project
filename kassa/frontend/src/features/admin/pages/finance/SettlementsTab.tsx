import { useState } from 'react'
import { Button, Card, DataTable, FilterChips, Pagination } from '@/design-system'
import { api } from '@/lib/api'
import { pageMeta, useAdminMutation, useAdminSettlements, type AdminSettlement } from '../../api'
import { QueryState, ReasonDialog, StateBadge, Usdt } from '../../components'
import { formatDateTime, PERM, shortId, usePermissions } from '../../lib'

const STATUS_OPTIONS = [
  { value: 'review_required', label: 'À vérifier' },
  { value: 'submitted', label: 'Soumis' },
  { value: 'verifying', label: 'En vérification' },
  { value: 'confirmed', label: 'Confirmés' },
  { value: 'rejected', label: 'Rejetés' },
]

export function SettlementsTab() {
  const { can } = usePermissions()
  const [status, setStatus] = useState('review_required')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<{ kind: 'approve' | 'reject'; settlement: AdminSettlement } | null>(null)
  const settlements = useAdminSettlements(status, page)
  const meta = pageMeta(settlements.data?.meta)
  const decide = useAdminMutation(
    ({ id, kind, reason }: { id: string; kind: 'approve' | 'reject'; reason: string }) =>
      api(`/api/admin/settlements/${encodeURIComponent(id)}/${kind}`, { method: 'POST', body: { reason } }),
    [['admin', 'finance'], ['admin', 'overview']],
  )
  const manage = can(PERM.manageFinance)

  return (
    <div className="ks-stack">
      <p className="ks-small ks-muted" style={{ margin: 0 }}>
        Un règlement passe en vérification manuelle quand le transfert a été vérifié on-chain mais envoyé depuis une adresse que le
        commerçant n'a pas vérifiée. Un règlement n'est jamais confirmé sur simple déclaration.
      </p>
      <FilterChips label="Filtrer par statut" options={STATUS_OPTIONS} value={status} onChange={(v) => { setStatus(v); setPage(1) }} />
      <QueryState isLoading={false} error={settlements.error} onRetry={() => void settlements.refetch()}>
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Règlements de commissions"
            rows={settlements.data?.data}
            loading={settlements.isLoading}
            getRowId={(s) => s.id}
            empty="Aucun règlement dans cet état."
            footer={<Pagination page={meta.current_page} pageCount={meta.last_page} total={meta.total} onPageChange={setPage} />}
            columns={[
              { key: 'hash', header: 'Transaction', mono: true, cell: (s) => <span title={s.tx_hash}>{shortId(s.tx_hash, 10)}</span> },
              { key: 'business', header: 'Commerçant', mono: true, hideOnMobile: true, cell: (s) => s.business_id ?? '—' },
              { key: 'from', header: 'Envoyé depuis', mono: true, hideOnMobile: true, cell: (s) => s.from_address ?? '—' },
              { key: 'status', header: 'Statut', cell: (s) => <StateBadge status={s.status} /> },
              { key: 'amount', header: 'Montant', align: 'right', cell: (s) => <Usdt value={s.amount} exact /> },
              { key: 'date', header: 'Soumis', hideOnMobile: true, cell: (s) => formatDateTime(s.created_at) },
              {
                key: 'actions',
                header: <span className="ks-sr-only">Actions</span>,
                align: 'right',
                cell: (s) =>
                  manage && s.status === 'review_required' ? (
                    <span className="ks-row" style={{ justifyContent: 'flex-end' }}>
                      <Button size="sm" onClick={() => setAction({ kind: 'approve', settlement: s })}>
                        Approuver
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setAction({ kind: 'reject', settlement: s })}>
                        Rejeter
                      </Button>
                    </span>
                  ) : null,
              },
            ]}
          />
        </Card>
      </QueryState>
      <ReasonDialog
        open={action !== null}
        onClose={() => setAction(null)}
        title={action?.kind === 'approve' ? 'Approuver ce règlement ?' : 'Rejeter ce règlement ?'}
        description={
          action?.kind === 'approve'
            ? 'Le montant vérifié on-chain sera imputé sur les factures ouvertes, de la plus ancienne à la plus récente.'
            : 'Le règlement ne sera imputé sur aucune facture.'
        }
        confirmLabel={action?.kind === 'approve' ? 'Approuver' : 'Rejeter'}
        tone={action?.kind === 'reject' ? 'danger' : 'primary'}
        successMessage={action?.kind === 'approve' ? 'Règlement approuvé' : 'Règlement rejeté'}
        onConfirm={(reason) => decide.mutateAsync({ id: action?.settlement.id ?? '', kind: action?.kind ?? 'reject', reason })}
      />
    </div>
  )
}
