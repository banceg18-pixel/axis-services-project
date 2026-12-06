import { useParams } from 'react-router'
import { CircleAlert, CircleX as XCircle, Clock, SearchCheck } from 'lucide-react'
import {
  Avatar,
  Callout,
  CopyField,
  CountdownBanner,
  EmptyState,
  ErrorState,
  NetworkChip,
  QrCode,
  Skeleton,
  StatusBadge,
  SuccessMark,
  buttonClass,
} from '@/design-system'
import { ApiError } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { usePublicPayment, type PublicPayment } from './api'
import { formatDateTime, initialsOf } from './format'

/** Page de paiement hébergée (/pay/:reference). Le statut affiché est toujours celui du serveur. */
export function PublicPayPage() {
  const { reference } = useParams()
  const query = usePublicPayment(reference)

  if (query.isPending) {
    return (
      <div className="ks-pay__body" aria-busy="true">
        <Skeleton height={20} width="60%" />
        <Skeleton height={48} />
        <Skeleton height={200} />
        <Skeleton height={42} />
      </div>
    )
  }

  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404
    return (
      <div className="ks-pay__body">
        {notFound ? (
          <EmptyState
            icon={<SearchCheck size={22} />}
            title="Demande de paiement introuvable"
            description="Vérifiez le lien reçu du commerçant. N'envoyez aucun fonds sans instructions valides."
          />
        ) : (
          <ErrorState
            title="Impossible d'afficher la demande"
            description="Le service est momentanément indisponible. N'envoyez pas de fonds tant que les instructions ne s'affichent pas."
            onRetry={() => void query.refetch()}
          />
        )}
      </div>
    )
  }

  const payment = query.data
  return (
    <>
      <header className="ks-pay__head">
        <Avatar initials={initialsOf(payment.merchant_name)} tone="accent" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{payment.merchant_name}</b>
          <div className="ks-small ks-muted">
            {payment.merchant_order_ref ? `Commande ${payment.merchant_order_ref}` : `Référence ${payment.reference}`}
          </div>
        </div>
        <StatusBadge kind="payment" status={payment.status} />
      </header>
      <div className="ks-pay__body">
        {payment.is_test ? (
          <Callout tone="warning" title="Mode test : n'envoyez pas de fonds réels">
            Cette demande sert uniquement à des essais. Aucun paiement réel n'y sera rattaché.
          </Callout>
        ) : null}
        {payment.provider_degraded ? (
          <Callout tone="warning" title="Vérification retardée">
            La surveillance de la blockchain est momentanément ralentie. Un paiement déjà envoyé sera pris en compte dès
            son rétablissement.
          </Callout>
        ) : null}
        {payment.description ? <p className="ks-muted" style={{ margin: 0 }}>{payment.description}</p> : null}
        <PaymentState payment={payment} />
      </div>
    </>
  )
}

function PaymentState({ payment }: { payment: PublicPayment }) {
  switch (payment.status) {
    case 'confirmed':
    case 'overpaid':
      return <PaidState payment={payment} />
    case 'expired':
      return (
        <Callout tone="danger" title="Délai de paiement dépassé" icon={<Clock size={18} />}>
          Cette demande a expiré. Si vous avez déjà envoyé des fonds, ils seront examinés par le commerçant : contactez-le
          en indiquant la référence <span className="ks-mono">{payment.reference}</span>. Ne renvoyez pas de paiement.
        </Callout>
      )
    case 'cancelled':
      return (
        <Callout tone="danger" title="Demande annulée" icon={<XCircle size={18} />}>
          Le commerçant a annulé cette demande. N'envoyez aucun fonds.
        </Callout>
      )
    case 'failed':
      return (
        <Callout tone="danger" title="Transaction échouée" icon={<XCircle size={18} />}>
          La transaction rattachée à cette demande a échoué sur la blockchain : aucun fonds n'a été transféré. Contactez le
          commerçant avant toute nouvelle tentative.
        </Callout>
      )
    case 'review_required':
      return (
        <Callout tone="warning" title="Vérification manuelle en cours" icon={<CircleAlert size={18} />}>
          Votre paiement nécessite une vérification par l'équipe du commerçant (montant, délai ou correspondance). N'envoyez
          pas de nouveau paiement : vous serez recontacté.
        </Callout>
      )
    default:
      return <AwaitingState payment={payment} />
  }
}

function AwaitingState({ payment }: { payment: PublicPayment }) {
  const partial = payment.status === 'underpaid'
  const toSend = partial ? payment.amount_remaining : payment.amount_expected
  const inProgress = payment.status === 'detected' || payment.status === 'confirming'

  return (
    <>
      {inProgress ? (
        <Callout tone="info" title={payment.status === 'detected' ? 'Paiement détecté' : 'Confirmation en cours'}>
          Votre transaction a été repérée sur la blockchain. Elle sera confirmée une fois le bloc devenu irréversible
          (environ une minute). Gardez cette page ouverte ou revenez plus tard.
        </Callout>
      ) : null}
      {partial ? (
        <Callout tone="warning" title="Montant insuffisant">
          Reçu : {formatUsdt(payment.amount_received.amount_units, { exact: true })}. Il reste{' '}
          {formatUsdt(payment.amount_remaining.amount_units, { exact: true })} à envoyer à la même adresse.
        </Callout>
      ) : null}

      {!inProgress ? (
        <>
          <div style={{ textAlign: 'center' }}>
            <div className="ks-small ks-muted">{partial ? 'Envoyez le complément exact' : 'Envoyez exactement'}</div>
            <div className="ks-stat-text" style={{ marginTop: 2 }} data-testid="amount-to-send">
              {formatUsdt(toSend.amount_units, { exact: true, withSymbol: false })} <span className="ks-muted">USDT</span>
            </div>
            <div className="ks-row" style={{ justifyContent: 'center', marginTop: 8 }}>
              <NetworkChip>USDT</NetworkChip>
              <NetworkChip>TRC-20</NetworkChip>
            </div>
          </div>
          <CopyField
            value={toSend.amount}
            display={`${formatUsdt(toSend.amount_units, { exact: true, withSymbol: false })} USDT`}
            copyLabel="Copier le montant"
          />
          <Callout tone="danger" title="Envoyez uniquement de l'USDT sur le réseau TRON (TRC-20)">
            Un autre token ou un autre réseau (Ethereum, BNB Chain…) entraînerait la perte des fonds. Le montant doit être
            exact, au centième de centime près : il permet d'identifier votre paiement.
          </Callout>
          <div style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
            <QrCode value={payment.receiving_address} label="QR code de l'adresse de réception" />
            <span className="ks-small ks-muted" style={{ textAlign: 'center' }}>
              Le QR code contient uniquement l'adresse : saisissez le montant exact dans votre portefeuille.
            </span>
          </div>
          <CopyField value={payment.receiving_address} copyLabel="Copier l'adresse" />
          {payment.expires_at ? <CountdownBanner expiresAt={payment.expires_at} /> : null}
          <p className="ks-small ks-muted" style={{ margin: 0 }}>
            Cette page se met à jour automatiquement. Le paiement n'est confirmé qu'après vérification sur la blockchain.
          </p>
        </>
      ) : null}
    </>
  )
}

function PaidState({ payment }: { payment: PublicPayment }) {
  return (
    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SuccessMark />
      <h2 className="ks-h2" style={{ margin: 0 }}>
        Paiement confirmé
      </h2>
      <p className="ks-muted" style={{ margin: 0 }}>
        {formatUsdt(payment.amount_received.amount_units, { exact: true })} reçus par {payment.merchant_name}, vérifiés sur
        la blockchain TRON{payment.confirmed_at ? ` le ${formatDateTime(payment.confirmed_at, true)}` : ''}.
      </p>
      {payment.status === 'overpaid' ? (
        <Callout tone="warning" title="Montant supérieur à la demande">
          Vous avez envoyé plus que le montant demandé ({formatUsdt(payment.amount_expected.amount_units, { exact: true })}).
          Contactez le commerçant pour l'excédent : Kassa ne détient pas les fonds et ne peut pas les rembourser.
        </Callout>
      ) : null}
      {payment.return_url ? (
        <a className={buttonClass({ variant: 'primary', size: 'lg', block: true })} href={payment.return_url} rel="noopener">
          Retour à la boutique
        </a>
      ) : null}
    </div>
  )
}
