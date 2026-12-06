import { useState } from 'react'
import {
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Dialog,
  EmptyState,
  Field,
  FilterChips,
  KeyValueList,
  PageHeader,
  Pagination,
  Select,
  Textarea,
  useToast,
} from '@/design-system'
import { api } from '@/lib/api'
import { pageMeta, useAdminMutation, useReconciliationCases, type ReconciliationCase } from '../api'
import { QueryState, StateBadge, Usdt } from '../components'
import { errorMessage, formatDateTime, PERM, usePermissions } from '../lib'

const KIND_LABELS: Record<string, string> = {
  ambiguous: 'Correspondance ambiguë',
  late_payment: 'Paiement tardif',
  unmatched_amount: 'Montant non correspondant',
}

const NONE = '__none__'

function ResolveDialog({ item, onClose }: { item: ReconciliationCase; onClose: () => void }) {
  const toast = useToast()
  const [choice, setChoice] = useState(item.candidate_payment_request_ids[0] ?? NONE)
  const [reason, setReason] = useState('')
  const resolve = useAdminMutation(
    () =>
      api(`/api/admin/reconciliation-cases/${encodeURIComponent(item.id)}/resolve`, {
        method: 'POST',
        body: { payment_request_id: choice === NONE ? null : choice, reason: reason.trim() },
      }),
    [['admin', 'reconciliation'], ['admin', 'overview'], ['admin', 'payments']],
  )
  const reasonTooShort = reason.trim().length < 5

  return (
    <Dialog
      open
      onClose={onClose}
      title="Résoudre le rapprochement"
      description="L'attribution manuelle est enregistrée avec votre motif dans le journal d'audit. Le transfert blockchain n'est jamais modifié."
      actions={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="primary"
            disabled={reasonTooShort}
            loading={resolve.isPending}
            onClick={() =>
              resolve.mutate(undefined, {
                onSuccess: () => {
                  toast.show({ tone: 'success', title: 'Rapprochement résolu' })
                  onClose()
                },
                onError: (e) => toast.show({ tone: 'danger', title: 'Résolution refusée', description: errorMessage(e) }),
              })
            }
          >
            Résoudre
          </Button>
        </>
      }
    >
      <div className="ks-stack">
        <Field label="Demande de paiement à associer">
          <Select value={choice} onChange={(e) => setChoice(e.target.value)}>
            {item.candidate_payment_request_ids.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
            <option value={NONE}>Aucune (transfert sans rapport avec une demande)</option>
          </Select>
        </Field>
        <Field label="Motif (obligatoire)" help="Expliquez sur quels éléments repose votre décision." error={reason && reasonTooShort ? '5 caractères minimum.' : undefined}>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}

export function ReconciliationPage() {
  const { can } = usePermissions()
  const [status, setStatus] = useState('open')
  const [page, setPage] = useState(1)
  const [resolving, setResolving] = useState<ReconciliationCase | null>(null)
  const { data, isLoading, error, refetch } = useReconciliationCases(status, page)
  const meta = pageMeta(data?.meta)

  return (
    <>
      <PageHeader
        crumb="Administration"
        title="Rapprochement manuel"
        description="Transferts reçus qui n'ont pas pu être attribués automatiquement à une demande de paiement."
      />
      <FilterChips
        label="Filtrer par état"
        options={[
          { value: 'open', label: 'Ouverts' },
          { value: 'resolved', label: 'Résolus' },
          { value: 'dismissed', label: 'Classés' },
        ]}
        value={status}
        onChange={(v) => {
          setStatus(v)
          setPage(1)
        }}
      />
      <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
        {data && data.data.length === 0 ? (
          <Card>
            <EmptyState title="Aucun cas" description={status === 'open' ? 'Aucun transfert en attente de rapprochement.' : 'Aucun cas dans cet état.'} />
          </Card>
        ) : null}
        <div className="ks-stack">
          {data?.data.map((item) => (
            <Card key={item.id}>
              <CardHeader
                title={KIND_LABELS[item.kind] ?? item.kind}
                level={3}
                actions={
                  <span className="ks-row">
                    <StateBadge status={item.status} />
                    {item.status === 'open' && can(PERM.reconcilePayments) ? (
                      <Button size="sm" onClick={() => setResolving(item)}>
                        Résoudre
                      </Button>
                    ) : null}
                  </span>
                }
              />
              <CardBody className="ks-stack">
                {item.transfer.is_simulated ? (
                  <Callout tone="info" title="Transfert simulé">
                    Ce transfert provient du simulateur du mode test.
                  </Callout>
                ) : null}
                <KeyValueList
                  items={[
                    { label: 'Commerçant', value: item.business?.name ?? 'Non identifié' },
                    { label: 'Hash', value: item.transfer.tx_hash, mono: true },
                    {
                      label: 'Montant',
                      value: 'amount_units' in item.transfer.amount ? <Usdt value={item.transfer.amount} exact /> : `${item.transfer.amount.amount_sun} sun`,
                    },
                    { label: 'De', value: item.transfer.from_address, mono: true },
                    { label: 'Vers', value: item.transfer.to_address, mono: true },
                    { label: 'Bloc', value: item.transfer.block_timestamp ? formatDateTime(item.transfer.block_timestamp) : '—' },
                    { label: 'Finalité', value: item.transfer.finality },
                    {
                      label: 'Demandes candidates',
                      value: item.candidate_payment_request_ids.length ? (
                        <span className="ks-mono">{item.candidate_payment_request_ids.join(', ')}</span>
                      ) : (
                        'Aucune'
                      ),
                    },
                    ...(item.resolution ? [{ label: 'Résolution', value: item.resolution }] : []),
                  ]}
                />
              </CardBody>
            </Card>
          ))}
        </div>
        {data && meta.last_page > 1 ? <Pagination page={meta.current_page} pageCount={meta.last_page} total={meta.total} onPageChange={setPage} /> : null}
      </QueryState>
      {resolving ? <ResolveDialog item={resolving} onClose={() => setResolving(null)} /> : null}
    </>
  )
}
