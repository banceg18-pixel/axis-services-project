import { useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  Badge,
  Button,
  Callout,
  Card,
  DataTable,
  DetailDrawer,
  Dialog,
  Field,
  FilterChips,
  KeyValueList,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatusBadge,
  StatusTimeline,
  Textarea,
  useToast,
  type Column,
  type PaymentStatus,
} from '@/design-system'
import { api } from '@/lib/api'
import { pageMeta, useAdminMutation, useAdminPayment, useAdminPayments, type AdminPaymentRequest, type Transfer } from '../api'
import { JsonView, QueryState, Usdt } from '../components'
import { errorMessage, formatDateTime, PERM, shortId, usePermissions } from '../lib'

const STATUS_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'review_required', label: 'Vérification manuelle' },
  { value: 'underpaid', label: 'Insuffisants' },
  { value: 'overpaid', label: 'Excédentaires' },
  { value: 'confirmed', label: 'Confirmés' },
  { value: 'pending', label: 'En attente' },
]

/** Statuts cibles possibles depuis « Vérification manuelle » (PaymentStatus::ReviewRequired côté backend). */
const CORRECTION_TARGETS: Array<{ value: PaymentStatus; label: string }> = [
  { value: 'confirmed', label: 'Confirmé' },
  { value: 'underpaid', label: 'Montant insuffisant' },
  { value: 'overpaid', label: 'Montant excédentaire' },
  { value: 'expired', label: 'Expiré' },
  { value: 'failed', label: 'Échoué' },
]

const columns: Column<AdminPaymentRequest>[] = [
  { key: 'reference', header: 'Référence', mono: true, cell: (p) => p.reference },
  { key: 'status', header: 'Statut', cell: (p) => <StatusBadge kind="payment" status={p.status as PaymentStatus} /> },
  { key: 'mode', header: 'Mode', hideOnMobile: true, cell: (p) => (p.mode === 'live' ? 'Production' : <Badge>Test</Badge>) },
  { key: 'expected', header: 'Attendu', align: 'right', cell: (p) => <Usdt value={p.amount_expected} exact /> },
  { key: 'received', header: 'Reçu', align: 'right', cell: (p) => <Usdt value={p.amount_received} exact /> },
  { key: 'created', header: 'Création', hideOnMobile: true, cell: (p) => formatDateTime(p.created_at) },
]

function transferAmount(t: Transfer) {
  return 'amount_units' in t.amount ? <Usdt value={t.amount} exact /> : <>{t.amount.amount_sun} sun (TRX)</>
}

function PaymentDetail({ id }: { id: string }) {
  const { can } = usePermissions()
  const toast = useToast()
  const { data, isLoading, error, refetch } = useAdminPayment(id)
  const [correcting, setCorrecting] = useState(false)
  const [target, setTarget] = useState<PaymentStatus>('confirmed')
  const [reason, setReason] = useState('')
  const correct = useAdminMutation(
    () => api(`/api/admin/payment-requests/${encodeURIComponent(id)}/correct-status`, { method: 'POST', body: { status: target, reason: reason.trim() } }),
    [['admin', 'payments'], ['admin', 'overview']],
  )

  return (
    <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
      {data ? (
        <div className="ks-stack">
          <div>
            <StatusBadge kind="payment" status={data.data.status as PaymentStatus} />
            <div className="ks-stat__value" style={{ marginTop: 10 }}>
              <Usdt value={data.data.amount_expected} exact />
            </div>
            <div className="ks-small ks-muted">{data.business.name}</div>
          </div>
          <KeyValueList
            items={[
              { label: 'Mode', value: data.data.mode === 'live' ? 'Production' : 'Test' },
              { label: 'Demandé', value: <Usdt value={data.data.amount_requested} exact /> },
              { label: 'Reçu', value: <Usdt value={data.data.amount_received} exact /> },
              {
                label: 'Écart',
                value:
                  data.data.amount_difference.direction === 'none' ? (
                    'Aucun'
                  ) : (
                    <>
                      {data.data.amount_difference.direction === 'under' ? 'Manque ' : 'Excédent '}
                      <Usdt value={data.data.amount_difference} exact />
                    </>
                  ),
              },
              { label: 'Adresse', value: data.data.receiving_address ?? '—', mono: true },
              { label: 'Commande', value: data.data.merchant_order_ref ?? '—' },
              { label: 'Commission', value: data.data.fee ? <Usdt value={data.data.fee} /> : 'Aucune' },
              { label: 'Détecté', value: formatDateTime(data.data.detected_at) },
              { label: 'Confirmé', value: formatDateTime(data.data.confirmed_at) },
            ]}
          />

          <div className="ks-label ks-muted">Historique des statuts</div>
          <StatusTimeline
            events={data.data.status_history.map((h, i) => ({
              id: `${i}-${h.to}`,
              title: `${h.from ?? '—'} → ${h.to}`,
              meta: `${formatDateTime(h.at)} · ${h.actor_type}${h.reason ? ` · ${h.reason}` : ''}`,
            }))}
          />

          <div className="ks-label ks-muted">Transferts attribués</div>
          {data.data.payments.length === 0 ? (
            <p className="ks-small ks-muted">Aucun transfert attribué.</p>
          ) : (
            data.data.payments.map((p) => (
              <Card key={p.id} style={{ padding: 14, boxShadow: 'none' }}>
                <KeyValueList
                  items={[
                    { label: 'Hash', value: p.transfer.tx_hash, mono: true },
                    { label: 'Montant', value: transferAmount(p.transfer) },
                    { label: 'De', value: p.transfer.from_address, mono: true },
                    { label: 'Finalité', value: p.transfer.finality },
                    { label: 'Statut on-chain', value: p.transfer.status },
                    { label: 'Attribution', value: `${p.attribution}${p.attribution_reason ? ` — ${p.attribution_reason}` : ''}` },
                    { label: 'Simulé', value: p.transfer.is_simulated ? 'Oui (mode test)' : 'Non' },
                  ]}
                />
              </Card>
            ))
          )}

          <div className="ks-label ks-muted">Événements reçus</div>
          {data.blockchain_events.length === 0 ? (
            <p className="ks-small ks-muted">Aucun événement enregistré.</p>
          ) : (
            <JsonView value={data.blockchain_events} />
          )}

          {data.data.status === 'review_required' && can(PERM.reconcilePayments) ? (
            <Button variant="secondary" onClick={() => setCorrecting(true)}>
              Corriger le statut
            </Button>
          ) : null}

          <Dialog
            open={correcting}
            onClose={() => setCorrecting(false)}
            title="Corriger le statut"
            description="La correction modifie uniquement le statut de la demande. Elle n'altère jamais les données blockchain enregistrées."
            actions={
              <>
                <Button variant="ghost" onClick={() => setCorrecting(false)}>
                  Annuler
                </Button>
                <Button
                  variant="danger"
                  disabled={reason.trim().length < 5}
                  loading={correct.isPending}
                  onClick={() =>
                    correct.mutate(undefined, {
                      onSuccess: () => {
                        toast.show({ tone: 'success', title: 'Statut corrigé' })
                        setCorrecting(false)
                        setReason('')
                        void refetch()
                      },
                      onError: (e) => toast.show({ tone: 'danger', title: 'Correction refusée', description: errorMessage(e) }),
                    })
                  }
                >
                  Appliquer
                </Button>
              </>
            }
          >
            <div className="ks-stack">
              <Field label="Nouveau statut">
                <Select value={target} onChange={(e) => setTarget(e.target.value as PaymentStatus)}>
                  {CORRECTION_TARGETS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Motif (obligatoire)" help="Enregistré dans le journal d'audit.">
                <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
              </Field>
            </div>
          </Dialog>
        </div>
      ) : null}
    </QueryState>
  )
}

export function PaymentsPage() {
  const [params] = useSearchParams()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState(params.get('status') ?? '')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string | null>(null)
  const { data, isLoading, error, refetch } = useAdminPayments({ q: q.trim(), status, mode: '', page })
  const meta = pageMeta(data?.meta)
  const health = (data as { provider_health?: { configured?: boolean; degraded?: boolean } } | undefined)?.provider_health

  return (
    <>
      <PageHeader crumb="Administration" title="Paiements" description="Recherche par référence exacte, identifiant ou hash de transaction." />
      {health && (!health.configured || health.degraded) ? (
        <Callout tone="warning" title="Surveillance blockchain">
          {health.configured ? 'Le fournisseur est dégradé : des confirmations peuvent être retardées.' : 'Aucun fournisseur configuré : aucun paiement de production ne peut être confirmé.'}
        </Callout>
      ) : null}
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <div style={{ flex: 1, maxWidth: 480 }}>
          <SearchInput
            label="Rechercher un paiement"
            placeholder="Référence ou hash de transaction"
            value={q}
            onChange={(v) => {
              setQ(v)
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
            caption="Demandes de paiement"
            columns={columns}
            rows={data?.data}
            loading={isLoading}
            getRowId={(p) => p.id}
            selectedId={selected ?? undefined}
            onRowClick={(p) => setSelected(p.id)}
            empty="Aucune demande ne correspond à cette recherche."
            footer={<Pagination page={meta.current_page} pageCount={meta.last_page} total={meta.total} onPageChange={setPage} />}
          />
        </Card>
      </QueryState>
      <DetailDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={<span className="ks-mono">{selected ? shortId(data?.data.find((p) => p.id === selected)?.reference ?? selected, 12) : ''}</span>}
      >
        {selected ? <PaymentDetail id={selected} /> : null}
      </DetailDrawer>
    </>
  )
}
