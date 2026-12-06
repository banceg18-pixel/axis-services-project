import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button, Card, CardBody, DataTable, DetailDrawer, Field, Input, KeyValueList, PageHeader, Pagination } from '@/design-system'
import { pageMeta, useAuditLogs, type AuditEntry } from '../api'
import { JsonView, QueryState } from '../components'
import { formatDateTime } from '../lib'

const FILTERS = ['action', 'business_id', 'actor_id', 'subject_id', 'from', 'to'] as const
type Filter = (typeof FILTERS)[number]
const LABELS: Record<Filter, string> = {
  action: 'Action (préfixe)',
  business_id: 'Commerçant',
  actor_id: 'Acteur',
  subject_id: 'Objet',
  from: 'Du',
  to: 'Au',
}

export function AuditPage() {
  const [params] = useSearchParams()
  const initial = Object.fromEntries(FILTERS.map((f) => [f, params.get(f) ?? ''])) as Record<Filter, string>
  const [draft, setDraft] = useState(initial)
  const [filters, setFilters] = useState(initial)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<AuditEntry | null>(null)
  const query = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '')) as Record<string, string>
  const { data, isLoading, error, refetch } = useAuditLogs({ ...query, page })
  const meta = pageMeta(data?.meta)

  return (
    <>
      <PageHeader crumb="Administration" title="Journal d'audit" description="Actions sensibles enregistrées, sans secrets. Le journal ne peut pas être modifié." />
      <Card>
        <CardBody>
          <form
            className="ks-grid ks-grid--3"
            style={{ gap: 16, alignItems: 'end' }}
            onSubmit={(e) => {
              e.preventDefault()
              setFilters(draft)
              setPage(1)
            }}
          >
            {FILTERS.map((f) => (
              <Field key={f} label={LABELS[f]}>
                <Input
                  type={f === 'from' || f === 'to' ? 'date' : 'text'}
                  mono={f !== 'action' && f !== 'from' && f !== 'to'}
                  value={draft[f]}
                  onChange={(e) => setDraft({ ...draft, [f]: e.target.value })}
                />
              </Field>
            ))}
            <div className="ks-row">
              <Button type="submit">Filtrer</Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  const empty = Object.fromEntries(FILTERS.map((f) => [f, ''])) as Record<Filter, string>
                  setDraft(empty)
                  setFilters(empty)
                  setPage(1)
                }}
              >
                Réinitialiser
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
      <QueryState isLoading={false} error={error} onRetry={() => void refetch()}>
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Entrées du journal d'audit"
            rows={data?.data}
            loading={isLoading}
            getRowId={(a) => a.id}
            onRowClick={setSelected}
            selectedId={selected?.id}
            empty="Aucune entrée pour ces filtres."
            footer={<Pagination page={meta.current_page} pageCount={meta.last_page} total={meta.total} onPageChange={setPage} />}
            columns={[
              { key: 'date', header: 'Date', cell: (a) => formatDateTime(a.created_at) },
              { key: 'action', header: 'Action', mono: true, cell: (a) => a.action },
              { key: 'actor', header: 'Acteur', hideOnMobile: true, cell: (a) => `${a.actor_type}${a.actor_id ? ` · ${a.actor_id}` : ''}` },
              { key: 'reason', header: 'Motif', cell: (a) => a.reason ?? '—' },
            ]}
          />
        </Card>
      </QueryState>
      <DetailDrawer open={selected !== null} onClose={() => setSelected(null)} title={<span className="ks-mono">{selected?.action}</span>}>
        {selected ? (
          <div className="ks-stack">
            <KeyValueList
              items={[
                { label: 'Date', value: formatDateTime(selected.created_at) },
                { label: 'Acteur', value: `${selected.actor_type}${selected.actor_id ? ` · ${selected.actor_id}` : ''}` },
                { label: 'Commerçant', value: selected.business_id ?? '—', mono: true },
                { label: 'Objet', value: selected.subject_type ? `${selected.subject_type} · ${selected.subject_id ?? ''}` : '—', mono: true },
                { label: 'Motif', value: selected.reason ?? '—' },
                { label: 'Adresse IP', value: selected.ip ?? '—', mono: true },
              ]}
            />
            <div className="ks-label ks-muted">Avant</div>
            <JsonView value={selected.before} />
            <div className="ks-label ks-muted">Après</div>
            <JsonView value={selected.after} />
          </div>
        ) : null}
      </DetailDrawer>
    </>
  )
}
