import { Link } from 'react-router'
import { Callout, Card, CardBody, CardHeader, KeyValueList, PageHeader, StatCard } from '@/design-system'
import { useOverview } from '../api'
import { HealthBadge, QueryState, Usdt } from '../components'

const CHECK_LABELS: Record<string, string> = {
  database: 'Base de données',
  cache: 'Cache',
  queue: "File d'attente",
  blockchain: 'Surveillance blockchain',
}

export function OverviewPage() {
  const { data, isLoading, error, refetch } = useOverview()
  const blockchain = data?.health.checks.blockchain

  return (
    <>
      <PageHeader crumb="Administration" title="Vue d'ensemble" description="Indicateurs calculés en temps réel à partir des données de la plateforme." />
      <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
        {data ? (
          <>
            {blockchain && blockchain.status !== 'ok' ? (
              <Callout tone={blockchain.status === 'not_configured' || blockchain.status === 'down' ? 'danger' : 'warning'} title="Surveillance blockchain">
                {blockchain.message ??
                  (blockchain.status === 'unknown'
                    ? "L'état du fournisseur blockchain n'a pas pu être déterminé."
                    : 'Le fournisseur blockchain est dégradé : les confirmations de paiement peuvent être retardées.')}
              </Callout>
            ) : null}

            <section aria-label="Commerçants et paiements" className="ks-grid ks-grid--4">
              <StatCard
                label="Commerçants"
                value={data.merchants.total}
                sub={`${data.merchants.active} actifs · ${data.merchants.suspended} suspendus`}
              />
              <StatCard
                label="Demandes de paiement"
                value={data.payment_requests.total}
                sub={`${data.payment_requests.live} en production · ${data.payment_requests.confirmed_live} confirmées`}
              />
              <StatCard label="Volume confirmé (production)" value={<Usdt value={data.confirmed_volume} />} sub="Montants vérifiés on-chain" />
              <StatCard
                label="Interventions requises"
                value={
                  data.needs_attention.review_required +
                  data.needs_attention.open_reconciliation_cases +
                  data.needs_attention.settlements_to_review
                }
                sub={
                  <>
                    <Link to="/admin/payments?status=review_required">{data.needs_attention.review_required} paiements</Link>
                    {' · '}
                    <Link to="/admin/reconciliation">{data.needs_attention.open_reconciliation_cases} rapprochements</Link>
                    {' · '}
                    <Link to="/admin/finance?tab=settlements">{data.needs_attention.settlements_to_review} règlements</Link>
                  </>
                }
              />
            </section>

            <section aria-label="Commissions" className="ks-grid ks-grid--4">
              <StatCard label="Commissions calculées" value={<Usdt value={data.fees.calculated} />} sub="Registre interne (production)" />
              <StatCard label="Commissions facturées" value={<Usdt value={data.fees.invoiced} />} />
              <StatCard label="Commissions encaissées" value={<Usdt value={data.fees.collected} />} sub="Règlements vérifiés on-chain" />
              <StatCard
                label="Commissions impayées"
                value={<Usdt value={data.fees.unpaid} />}
                sub={`${data.fees.overdue_invoices} facture(s) en retard`}
              />
            </section>

            <Card>
              <CardHeader title="État des services" actions={<HealthBadge status={data.health.status} />} />
              <CardBody>
                <KeyValueList
                  items={Object.entries(data.health.checks).map(([name, check]) => ({
                    label: CHECK_LABELS[name] ?? name,
                    value: (
                      <span className="ks-row">
                        <HealthBadge status={check.status} />
                        {check.provider ? <span className="ks-small ks-muted">Fournisseur : {check.provider}</span> : null}
                      </span>
                    ),
                  }))}
                />
              </CardBody>
            </Card>
          </>
        ) : null}
      </QueryState>
    </>
  )
}
