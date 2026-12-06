import { useSearchParams } from 'react-router'
import { Callout, PageHeader, StatCard, Tabs, tabPanelProps } from '@/design-system'
import { useFinanceSummary } from '../../api'
import { QueryState, Usdt } from '../../components'
import { CorrectionsTab } from './CorrectionsTab'
import { FeeRulesTab } from './FeeRulesTab'
import { InvoicesTab } from './InvoicesTab'
import { PolicyTab } from './PolicyTab'
import { SettlementsTab } from './SettlementsTab'

const TABS = [
  { value: 'invoices', label: 'Factures' },
  { value: 'settlements', label: 'Règlements' },
  { value: 'rules', label: 'Taux de commission' },
  { value: 'policy', label: 'Politique' },
  { value: 'corrections', label: 'Corrections' },
] as const
type Tab = (typeof TABS)[number]['value']

function Summary() {
  const { data, isLoading, error, refetch } = useFinanceSummary()
  return (
    <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
      {data ? (
        <>
          {!data.fee_collection_address_configured ? (
            <Callout tone="danger" title="Adresse de réception des commissions non configurée">
              Les commerçants ne peuvent pas régler leurs factures tant qu'un super-administrateur n'a pas saisi l'adresse dans
              Configuration.
            </Callout>
          ) : null}
          <section aria-label="Synthèse des commissions (production)" className="ks-grid ks-grid--4">
            <StatCard label="Calculées" value={<Usdt value={data.calculated} />} sub={<>dont non facturées : <Usdt value={data.uninvoiced} /></>} />
            <StatCard label="Facturées" value={<Usdt value={data.invoiced} />} sub={<>imputées : <Usdt value={data.allocated} /></>} />
            <StatCard label="Encaissées" value={<Usdt value={data.collected} />} sub="Règlements vérifiés on-chain" />
            <StatCard
              label="Impayées"
              value={<Usdt value={data.unpaid} />}
              sub={
                <>
                  {data.overdue.count} en retard (<Usdt value={data.overdue.amount} />) · {data.settlements_review_required} règlement(s) à vérifier
                </>
              }
            />
          </section>
        </>
      ) : null}
    </QueryState>
  )
}

export function FinancePage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab')
  const tab: Tab = TABS.some((t) => t.value === requested) ? (requested as Tab) : 'invoices'

  return (
    <>
      <PageHeader crumb="Administration" title="Commissions & factures" description="Montants de production. Les commissions sont des créances comptables, distinctes des fonds reçus par les commerçants." />
      <Summary />
      <Tabs
        label="Sections finance"
        idPrefix="admin-finance"
        items={[...TABS]}
        value={tab}
        onChange={(value) => setParams({ tab: value }, { replace: true })}
      />
      <div {...tabPanelProps('admin-finance', tab)}>
        {tab === 'invoices' ? <InvoicesTab /> : null}
        {tab === 'settlements' ? <SettlementsTab /> : null}
        {tab === 'rules' ? <FeeRulesTab /> : null}
        {tab === 'policy' ? <PolicyTab /> : null}
        {tab === 'corrections' ? <CorrectionsTab /> : null}
      </div>
    </>
  )
}
