import { Button, Card, CardBody, CardHeader, KeyValueList, PageHeader } from '@/design-system'
import { useHealth, type HealthCheck } from '../api'
import { HealthBadge, JsonView, QueryState } from '../components'

const LABELS: Record<string, string> = {
  database: 'Base de données',
  cache: 'Cache',
  queue: "File d'attente",
  blockchain: 'Surveillance blockchain',
}

function details(check: HealthCheck) {
  const items = [{ label: 'État', value: <HealthBadge status={check.status} /> }]
  if (check.latency_ms !== undefined) items.push({ label: 'Latence', value: <>{check.latency_ms} ms</> })
  if (check.connection) items.push({ label: 'Connexion', value: <>{check.connection}</> })
  if (check.failed_last_24h !== undefined) items.push({ label: 'Échecs (24 h)', value: <>{check.failed_last_24h}</> })
  if (check.provider) items.push({ label: 'Fournisseur', value: <>{check.provider}</> })
  if (check.network) items.push({ label: 'Réseau', value: <>{check.network}</> })
  if (check.message) items.push({ label: 'Message', value: <>{check.message}</> })
  if (check.error) items.push({ label: 'Erreur', value: <span className="ks-mono">{check.error}</span> })
  return items
}

export function HealthPage() {
  const { data, isLoading, error, refetch, isFetching } = useHealth()
  return (
    <>
      <PageHeader
        crumb="Administration"
        title="Santé des services"
        action={
          <Button variant="secondary" onClick={() => void refetch()} loading={isFetching}>
            Actualiser
          </Button>
        }
      />
      <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
        {data ? (
          <>
            <Card>
              <CardHeader title="État global" actions={<HealthBadge status={data.status} />} />
            </Card>
            <div className="ks-grid ks-grid--2">
              {Object.entries(data.checks).map(([name, check]) => (
                <Card key={name}>
                  <CardHeader title={LABELS[name] ?? name} level={3} actions={<HealthBadge status={check.status} />} />
                  <CardBody className="ks-stack">
                    <KeyValueList items={details(check)} />
                    {check.details ? <JsonView value={check.details} /> : null}
                  </CardBody>
                </Card>
              ))}
            </div>
          </>
        ) : null}
      </QueryState>
    </>
  )
}
