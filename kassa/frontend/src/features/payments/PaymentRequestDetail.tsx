import { useState } from 'react'
import {
  Badge,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  CopyField,
  ErrorState,
  KeyValueList,
  Skeleton,
  StatusBadge,
  StatusTimeline,
  PAYMENT_STATUS,
  useToast,
} from '@/design-system'
import { ApiError, getMode } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { usePaymentAction, usePaymentRequest, type PaymentRequestDetail, type Transfer } from './api'
import { ATTRIBUTION_LABEL, FINALITY_LABEL, formatBps, formatDateTime } from './format'
import { SimulationPanel } from './SimulationPanel'

const CANCELLABLE = new Set(['created', 'pending'])

/** Détail d'une demande de paiement (page et tiroir latéral) : données de rapprochement et de support. */
export function PaymentRequestDetailView({ id }: { id: string }) {
  const query = usePaymentRequest(id)

  if (query.isPending) {
    return (
      <div className="ks-stack" aria-busy="true">
        <Skeleton height={28} width="50%" />
        <Skeleton height={120} />
        <Skeleton height={160} />
      </div>
    )
  }
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404
    return (
      <ErrorState
        title={notFound ? 'Demande introuvable' : 'Impossible de charger la demande'}
        description={notFound ? "Cette demande n'existe pas dans le mode actuel (test ou production)." : query.error.message}
        onRetry={notFound ? undefined : () => void query.refetch()}
      />
    )
  }
  return <DetailContent request={query.data} />
}

function DetailContent({ request }: { request: PaymentRequestDetail }) {
  const toast = useToast()
  const action = usePaymentAction(request.id)
  const [confirm, setConfirm] = useState<null | 'cancel' | 'accept-underpaid'>(null)
  const difference = request.amount_difference
  const canCancel = CANCELLABLE.has(request.status) && request.payments.length === 0
  const canAcceptUnderpaid = request.status === 'underpaid' && !request.underpaid_accepted_at

  const run = async (kind: 'cancel' | 'accept-underpaid') => {
    try {
      await action.mutateAsync(kind)
      toast.show({ tone: 'success', title: kind === 'cancel' ? 'Demande annulée' : 'Montant reçu accepté' })
    } catch (error) {
      toast.show({ tone: 'danger', title: 'Action impossible', description: error instanceof Error ? error.message : undefined })
    } finally {
      setConfirm(null)
    }
  }

  return (
    <div className="ks-stack">
      <div>
        <div className="ks-row">
          <StatusBadge kind="payment" status={request.status} />
          {request.mode === 'test' ? <Badge tone="neutral">Mode test</Badge> : null}
        </div>
        <div className="ks-stat-text" style={{ marginTop: 10 }}>
          {formatUsdt(request.amount_requested.amount_units)}
        </div>
        <div className="ks-muted ks-small">
          Référence <span className="ks-mono">{request.reference}</span>
          {request.merchant_order_ref ? ` · Commande ${request.merchant_order_ref}` : ''}
        </div>
      </div>

      {difference.direction !== 'none' && request.payments.length > 0 ? (
        <Callout tone="warning" title={difference.direction === 'under' ? 'Montant insuffisant' : 'Montant excédentaire'}>
          Écart de {formatUsdt(difference.amount_units, { exact: true })} par rapport au montant attendu.
          {request.underpaid_accepted_at ? ` Montant reçu accepté le ${formatDateTime(request.underpaid_accepted_at)}.` : ''}
        </Callout>
      ) : null}

      <KeyValueList
        items={[
          { label: 'Montant demandé', value: formatUsdt(request.amount_requested.amount_units, { exact: true }) },
          { label: 'Montant attendu exact', value: formatUsdt(request.amount_expected.amount_units, { exact: true }) },
          { label: 'Montant reçu', value: formatUsdt(request.amount_received.amount_units, { exact: true }) },
          {
            label: 'Écart',
            value:
              difference.direction === 'none'
                ? 'Aucun'
                : `${difference.direction === 'under' ? '−' : '+'} ${formatUsdt(difference.amount_units, { exact: true })}`,
          },
          { label: 'Réseau', value: 'TRON (TRC-20) · USDT' },
          { label: 'Adresse de réception', value: request.receiving_address ?? '—', mono: true },
          { label: 'Créée le', value: `${formatDateTime(request.created_at, true)} · ${request.created_via === 'api' ? 'API' : 'tableau de bord'}` },
          { label: 'Expire le', value: formatDateTime(request.expires_at, true) },
          { label: 'Détectée le', value: formatDateTime(request.detected_at, true) },
          { label: 'Confirmée le', value: formatDateTime(request.confirmed_at, true) },
          {
            label: 'Commission',
            value: request.fee
              ? `${formatUsdt(request.fee.amount_units, { exact: true })}${request.fee.rate_bps !== null ? ` (${formatBps(request.fee.rate_bps)})` : ''}`
              : 'Aucune (calculée à la confirmation)',
          },
        ]}
      />

      <div>
        <div className="ks-label ks-muted" style={{ marginBottom: 8 }}>
          Lien de paiement
        </div>
        <CopyField value={request.hosted_url} copyLabel="Copier le lien" />
      </div>

      <Card>
        <CardHeader title="Transferts rattachés" level={3} />
        <CardBody className="ks-stack">
          {request.payments.length === 0 ? (
            <p className="ks-muted ks-small" style={{ margin: 0 }}>
              Aucun transfert reçu pour l'instant.
            </p>
          ) : (
            request.payments.map((payment) => (
              <TransferBlock key={payment.id} transfer={payment.transfer} attribution={payment.attribution} reason={payment.attribution_reason} />
            ))
          )}
        </CardBody>
      </Card>

      <div>
        <div className="ks-label ks-muted" style={{ marginBottom: 8 }}>
          Historique des statuts
        </div>
        <StatusTimeline
          events={request.status_history.map((h, index) => ({
            id: `${index}-${h.to}`,
            title: PAYMENT_STATUS[h.to]?.label ?? h.to,
            meta: [formatDateTime(h.at, true), h.reason, h.actor_type === 'admin' ? 'administrateur' : null].filter(Boolean).join(' · '),
          }))}
        />
      </div>

      {request.mode === 'test' && getMode() === 'test' ? <SimulationPanel request={request} /> : null}

      {canCancel || canAcceptUnderpaid ? (
        <div className="ks-row">
          {canAcceptUnderpaid ? (
            <Button variant="secondary" onClick={() => setConfirm('accept-underpaid')}>
              Accepter le montant reçu
            </Button>
          ) : null}
          {canCancel ? (
            <Button variant="danger" onClick={() => setConfirm('cancel')}>
              Annuler la demande
            </Button>
          ) : null}
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm === 'cancel'}
        onClose={() => setConfirm(null)}
        title="Annuler cette demande ?"
        description="La page de paiement indiquera au client de ne rien envoyer. Un transfert reçu malgré tout restera visible et sera signalé."
        confirmLabel="Annuler la demande"
        tone="danger"
        onConfirm={() => run('cancel')}
      />
      <ConfirmDialog
        open={confirm === 'accept-underpaid'}
        onClose={() => setConfirm(null)}
        title="Accepter le montant reçu ?"
        description={`Vous considérez la commande comme réglée avec ${formatUsdt(request.amount_received.amount_units, { exact: true })}. La commission Kassa sera calculée sur ce montant reçu. Aucun complément ne sera plus attendu.`}
        confirmLabel="Accepter le montant reçu"
        onConfirm={() => run('accept-underpaid')}
      />
    </div>
  )
}

export function TransferBlock({ transfer, attribution, reason }: { transfer: Transfer; attribution?: string; reason?: string | null }) {
  const amount = 'amount_units' in transfer.amount ? formatUsdt(transfer.amount.amount_units, { exact: true }) : `${transfer.amount.amount_sun} sun (TRX)`
  return (
    <div className="ks-stack" style={{ gap: 8 }}>
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <b>{amount}</b>
        <span className="ks-row">
          {transfer.is_simulated ? <Badge tone="neutral">Simulation</Badge> : null}
          <Badge tone={transfer.status === 'success' ? (transfer.finality === 'solidified' ? 'success' : 'brand') : 'danger'}>
            {transfer.status === 'success' ? FINALITY_LABEL[transfer.finality] ?? transfer.finality : 'Transaction échouée'}
          </Badge>
        </span>
      </div>
      <CopyField value={transfer.tx_hash} copyLabel="Copier le hash" />
      <KeyValueList
        items={[
          { label: 'Émetteur', value: transfer.from_address, mono: true },
          { label: 'Bloc', value: transfer.block_number !== null ? String(transfer.block_number) : '—' },
          { label: 'Horodatage', value: formatDateTime(transfer.block_timestamp, true) },
          ...(attribution ? [{ label: 'Rattachement', value: ATTRIBUTION_LABEL[attribution] ?? attribution }] : []),
          ...(reason ? [{ label: 'Motif', value: reason }] : []),
        ]}
      />
    </div>
  )
}
