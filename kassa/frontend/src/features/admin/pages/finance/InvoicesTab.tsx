import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  DataTable,
  Field,
  FilterChips,
  Input,
  Pagination,
  Select,
  StatusBadge,
  buttonClass,
  useToast,
  type InvoiceStatus,
} from '@/design-system'
import { api, downloadUrl } from '@/lib/api'
import { pageMeta, useAdminInvoices, useAdminMutation, type AdminInvoice } from '../../api'
import { QueryState, ReasonDialog, Usdt } from '../../components'
import { errorMessage, formatDate, PERM, usePermissions } from '../../lib'

const STATUS_OPTIONS = [
  { value: '', label: 'Toutes' },
  { value: 'issued', label: 'Émises' },
  { value: 'partially_paid', label: 'Partiellement réglées' },
  { value: 'overdue', label: 'En retard' },
  { value: 'paid', label: 'Réglées' },
  { value: 'disputed', label: 'Contestées' },
  { value: 'cancelled', label: 'Annulées' },
]

const generateSchema = z
  .object({
    period_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date requise.'),
    period_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date requise.'),
    business_id: z.string().trim().refine((v) => v === '' || v.length === 26, 'Identifiant de 26 caractères.'),
    mode: z.enum(['live', 'test']),
  })
  .refine((v) => v.period_end >= v.period_start, { path: ['period_end'], message: 'La fin doit suivre le début.' })
type GenerateValues = z.infer<typeof generateSchema>

export function InvoicesTab() {
  const { can } = usePermissions()
  const toast = useToast()
  const [status, setStatus] = useState('')
  const [mode, setMode] = useState<'live' | 'test'>('live')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<{ kind: 'cancel' | 'dispute'; invoice: AdminInvoice } | null>(null)
  const invoices = useAdminInvoices({ status, mode, page })
  const meta = pageMeta(invoices.data?.meta)
  const manage = can(PERM.manageFinance)

  const transition = useAdminMutation(
    ({ id, kind, reason }: { id: string; kind: 'cancel' | 'dispute'; reason: string }) =>
      api(`/api/admin/invoices/${encodeURIComponent(id)}/${kind}`, { method: 'POST', body: { reason } }),
    [['admin', 'finance'], ['admin', 'overview']],
  )
  const generate = useAdminMutation(
    (body: Record<string, unknown>) => api<{ data: AdminInvoice[] }>('/api/admin/invoices/generate', { method: 'POST', body }),
    [['admin', 'finance'], ['admin', 'overview']],
  )
  const form = useForm<GenerateValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: { period_start: '', period_end: '', business_id: '', mode: 'live' },
  })
  const onGenerate = form.handleSubmit(async (v) => {
    try {
      const result = await generate.mutateAsync({
        period_start: v.period_start,
        period_end: v.period_end,
        mode: v.mode,
        ...(v.business_id ? { business_id: v.business_id } : {}),
      })
      toast.show({
        tone: 'success',
        title: `${result.data.length} facture(s) émise(s)`,
        description: 'Une période déjà facturée ne crée jamais de seconde facture.',
      })
    } catch (error) {
      toast.show({ tone: 'danger', title: 'Émission refusée', description: errorMessage(error) })
    }
  })

  return (
    <div className="ks-stack" style={{ gap: 24 }}>
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <FilterChips label="Filtrer par statut" options={STATUS_OPTIONS} value={status} onChange={(v) => { setStatus(v); setPage(1) }} />
        <div className="ks-row">
          <FilterChips
            label="Mode"
            options={[
              { value: 'live', label: 'Production' },
              { value: 'test', label: 'Test' },
            ]}
            value={mode}
            onChange={(v) => { setMode(v); setPage(1) }}
          />
          <a className={buttonClass({ variant: 'secondary', size: 'sm' })} href={downloadUrl('/api/admin/finance/export', { mode })}>
            Export comptable CSV
          </a>
        </div>
      </div>
      <QueryState isLoading={false} error={invoices.error} onRetry={() => void invoices.refetch()}>
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Factures de commissions"
            rows={invoices.data?.data}
            loading={invoices.isLoading}
            getRowId={(i) => i.id}
            empty="Aucune facture pour ces critères."
            footer={<Pagination page={meta.current_page} pageCount={meta.last_page} total={meta.total} onPageChange={setPage} />}
            columns={[
              { key: 'number', header: 'Numéro', mono: true, cell: (i) => i.number },
              { key: 'period', header: 'Période', hideOnMobile: true, cell: (i) => `${formatDate(i.period.start)} → ${formatDate(i.period.end)}` },
              { key: 'status', header: 'Statut', cell: (i) => <StatusBadge kind="invoice" status={i.status as InvoiceStatus} /> },
              { key: 'total', header: 'Total', align: 'right', cell: (i) => <Usdt value={i.total} /> },
              { key: 'outstanding', header: 'Reste dû', align: 'right', cell: (i) => <Usdt value={i.outstanding} /> },
              { key: 'due', header: 'Échéance', hideOnMobile: true, cell: (i) => formatDate(i.due_at) },
              {
                key: 'actions',
                header: <span className="ks-sr-only">Actions</span>,
                align: 'right',
                cell: (i) =>
                  manage && !['cancelled', 'paid'].includes(i.status) ? (
                    <span className="ks-row" style={{ justifyContent: 'flex-end' }}>
                      {i.amount_paid.amount_units === '0' ? (
                        <Button size="sm" variant="ghost" onClick={() => setAction({ kind: 'cancel', invoice: i })}>
                          Annuler
                        </Button>
                      ) : null}
                      {i.status !== 'disputed' ? (
                        <Button size="sm" variant="ghost" onClick={() => setAction({ kind: 'dispute', invoice: i })}>
                          Contester
                        </Button>
                      ) : null}
                    </span>
                  ) : null,
              },
            ]}
          />
        </Card>
      </QueryState>

      {manage ? (
        <Card>
          <CardHeader title="Émettre les factures d'une période" />
          <CardBody>
            <form className="ks-stack" onSubmit={onGenerate} noValidate>
              <div className="ks-grid ks-grid--4" style={{ gap: 16 }}>
                <Field label="Début de période" error={form.formState.errors.period_start?.message}>
                  <Input type="date" {...form.register('period_start')} />
                </Field>
                <Field label="Fin de période" help="Doit être antérieure à aujourd'hui." error={form.formState.errors.period_end?.message}>
                  <Input type="date" {...form.register('period_end')} />
                </Field>
                <Field label="Commerçant (facultatif)" help="Vide = tous les commerçants." error={form.formState.errors.business_id?.message}>
                  <Input mono {...form.register('business_id')} />
                </Field>
                <Field label="Mode">
                  <Select {...form.register('mode')}>
                    <option value="live">Production</option>
                    <option value="test">Test</option>
                  </Select>
                </Field>
              </div>
              <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
                <Button type="submit" loading={form.formState.isSubmitting}>
                  Émettre les factures
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : null}

      <ReasonDialog
        open={action !== null}
        onClose={() => setAction(null)}
        title={action?.kind === 'cancel' ? `Annuler la facture ${action.invoice.number} ?` : `Contester la facture ${action?.invoice.number ?? ''} ?`}
        description={
          action?.kind === 'cancel'
            ? 'Les commissions de cette facture restent enregistrées et ne seront jamais refacturées automatiquement.'
            : 'La facture passe en « Contestée » jusqu’à décision.'
        }
        confirmLabel={action?.kind === 'cancel' ? 'Annuler la facture' : 'Contester'}
        tone="danger"
        successMessage={action?.kind === 'cancel' ? 'Facture annulée' : 'Facture contestée'}
        onConfirm={(reason) => transition.mutateAsync({ id: action?.invoice.id ?? '', kind: action?.kind ?? 'dispute', reason })}
      />
    </div>
  )
}
