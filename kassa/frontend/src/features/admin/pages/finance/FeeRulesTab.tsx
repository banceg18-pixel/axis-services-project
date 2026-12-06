import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Badge, Button, Callout, Card, CardBody, CardHeader, DataTable, Field, Input, Select, Textarea, useToast } from '@/design-system'
import { api } from '@/lib/api'
import { useAdminMutation, useFeeRules } from '../../api'
import { QueryState, Usdt } from '../../components'
import { bpsToPercent, errorMessage, formatDateTime, percentToBps, PERM, usePermissions } from '../../lib'

const AMOUNT = /^\d+([.,]\d{1,6})?$/

const schema = z
  .object({
    scope: z.enum(['default', 'business']),
    business_id: z.string().trim(),
    rate: z.string().trim().refine((v) => percentToBps(v) !== null, 'Taux invalide : entre 0 et 100 %, deux décimales au plus (ex. 2,5).'),
    min_fee: z.string().trim().refine((v) => v === '' || AMOUNT.test(v), 'Montant USDT invalide.'),
    fixed_fee: z.string().trim().refine((v) => v === '' || AMOUNT.test(v), 'Montant USDT invalide.'),
    reason: z.string().trim().min(5, 'Motif obligatoire (5 caractères minimum).'),
  })
  .refine((v) => v.scope === 'default' || v.business_id.length === 26, {
    path: ['business_id'],
    message: 'Identifiant de commerçant requis (26 caractères).',
  })
type Values = z.infer<typeof schema>

export function FeeRulesTab() {
  const { can } = usePermissions()
  const toast = useToast()
  const rules = useFeeRules()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { scope: 'default', business_id: '', rate: '', min_fee: '', fixed_fee: '', reason: '' },
  })
  const create = useAdminMutation(
    (body: Record<string, unknown>) => api('/api/admin/fee-rules', { method: 'POST', body }),
    [['admin', 'finance']],
  )
  const scope = form.watch('scope')

  const onSubmit = form.handleSubmit(async (values) => {
    const body: Record<string, unknown> = {
      scope: values.scope,
      rate_bps: percentToBps(values.rate),
      reason: values.reason,
    }
    if (values.scope === 'business') body.business_id = values.business_id
    if (values.min_fee) body.min_fee = values.min_fee
    if (values.fixed_fee) body.fixed_fee = values.fixed_fee
    try {
      await create.mutateAsync(body)
      toast.show({ tone: 'success', title: 'Règle de commission enregistrée', description: 'Elle ne s’applique qu’aux paiements confirmés à partir de maintenant.' })
      form.reset()
    } catch (error) {
      toast.show({ tone: 'danger', title: 'Règle refusée', description: errorMessage(error) })
    }
  })

  return (
    <div className="ks-stack" style={{ gap: 24 }}>
      <QueryState isLoading={rules.isLoading} error={rules.error} onRetry={() => void rules.refetch()}>
        <Card style={{ overflow: 'hidden' }}>
          <CardHeader title="Règles de commission" />
          <DataTable
            caption="Règles de commission, de la plus récente à la plus ancienne"
            rows={rules.data}
            getRowId={(r) => r.id}
            empty="Aucune règle enregistrée."
            columns={[
              { key: 'scope', header: 'Portée', cell: (r) => (r.scope === 'default' ? 'Défaut' : <span className="ks-mono">{r.business_id}</span>) },
              {
                key: 'rate',
                header: 'Taux',
                align: 'right',
                cell: (r) => (
                  <span className="ks-row" style={{ justifyContent: 'flex-end' }}>
                    {bpsToPercent(r.rate_bps)}
                    {r.is_demo_value ? <Badge tone="warning">Valeur de démonstration</Badge> : null}
                  </span>
                ),
              },
              { key: 'min', header: 'Minimum', align: 'right', hideOnMobile: true, cell: (r) => <Usdt value={r.min_fee} /> },
              { key: 'fixed', header: 'Fixe', align: 'right', hideOnMobile: true, cell: (r) => <Usdt value={r.fixed_fee} /> },
              { key: 'from', header: 'Depuis', cell: (r) => formatDateTime(r.valid_from) },
              { key: 'to', header: "Jusqu'au", cell: (r) => (r.valid_to ? formatDateTime(r.valid_to) : 'En vigueur') },
            ]}
          />
        </Card>
      </QueryState>

      {can(PERM.manageFeeRules) ? (
        <Card>
          <CardHeader title="Nouvelle règle" />
          <CardBody>
            <form className="ks-stack" onSubmit={onSubmit} noValidate>
              <Callout tone="info" title="Jamais rétroactif">
                Une nouvelle règle clôt la précédente et ne s'applique qu'aux paiements confirmés après son entrée en vigueur. Les
                commissions déjà calculées ne changent pas.
              </Callout>
              <div className="ks-grid ks-grid--2" style={{ gap: 16 }}>
                <Field label="Portée">
                  <Select {...form.register('scope')}>
                    <option value="default">Taux par défaut</option>
                    <option value="business">Exception pour un commerçant</option>
                  </Select>
                </Field>
                {scope === 'business' ? (
                  <Field label="Identifiant du commerçant" error={form.formState.errors.business_id?.message}>
                    <Input mono {...form.register('business_id')} />
                  </Field>
                ) : (
                  <div />
                )}
                <Field label="Taux (%)" help="Exemple : 2,5 pour 2,5 %." error={form.formState.errors.rate?.message}>
                  <Input inputMode="decimal" {...form.register('rate')} />
                </Field>
                <Field label="Commission minimale (USDT, facultatif)" error={form.formState.errors.min_fee?.message}>
                  <Input inputMode="decimal" {...form.register('min_fee')} />
                </Field>
                <Field label="Part fixe par paiement (USDT, facultatif)" error={form.formState.errors.fixed_fee?.message}>
                  <Input inputMode="decimal" {...form.register('fixed_fee')} />
                </Field>
              </div>
              <Field label="Motif (obligatoire)" help="Enregistré dans le journal d'audit." error={form.formState.errors.reason?.message}>
                <Textarea {...form.register('reason')} />
              </Field>
              <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
                <Button type="submit" loading={form.formState.isSubmitting}>
                  Enregistrer la règle
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : null}
    </div>
  )
}
