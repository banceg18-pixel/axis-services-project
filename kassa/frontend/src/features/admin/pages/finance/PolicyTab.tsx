import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Card, CardBody, CardHeader, Checkbox, Field, Input, Select, Textarea, useToast } from '@/design-system'
import { api } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { useAdminMutation, useBillingPolicy } from '../../api'
import { QueryState } from '../../components'
import { errorMessage, PERM, usePermissions } from '../../lib'

const intIn = (min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, 'Nombre entier attendu.')
    .refine((v) => Number(v) >= min && Number(v) <= max, `Entre ${min} et ${max}.`)

const schema = z.object({
  cycle: z.enum(['weekly', 'monthly']),
  due_days: intIn(1, 90),
  minimum: z.string().trim().regex(/^\d+([.,]\d{1,6})?$/, 'Montant USDT invalide.'),
  reminders: z
    .string()
    .trim()
    .regex(/^-?\d+(\s*,\s*-?\d+)*$/, 'Liste de jours séparés par des virgules, ex. -3, 0, 3, 7.'),
  suspension_enabled: z.boolean(),
  suspension_after_days: intIn(1, 180),
  reason: z.string().trim().min(5, 'Motif obligatoire (5 caractères minimum).'),
})
type Values = z.infer<typeof schema>

export function PolicyTab() {
  const { can } = usePermissions()
  const toast = useToast()
  const policy = useBillingPolicy()
  const form = useForm<Values>({ resolver: zodResolver(schema) })
  const update = useAdminMutation(
    (body: Record<string, unknown>) => api('/api/admin/billing-policy', { method: 'PUT', body }),
    [['admin', 'finance']],
  )
  const editable = can(PERM.manageFeeRules)

  useEffect(() => {
    if (!policy.data) return
    form.reset({
      cycle: policy.data.cycle,
      due_days: String(policy.data.due_days),
      minimum: formatUsdt(policy.data.minimum.amount_units, { exact: true, withSymbol: false }).replace(/ /g, ''),
      reminders: policy.data.reminder_offsets_days.join(', '),
      suspension_enabled: policy.data.suspension_enabled,
      suspension_after_days: String(policy.data.suspension_after_days),
      reason: '',
    })
  }, [policy.data, form])

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await update.mutateAsync({
        cycle: v.cycle,
        due_days: Number(v.due_days),
        minimum: v.minimum,
        reminder_offsets_days: v.reminders.split(',').map((d) => Number.parseInt(d.trim(), 10)),
        suspension_enabled: v.suspension_enabled,
        suspension_after_days: Number(v.suspension_after_days),
        reason: v.reason,
      })
      toast.show({ tone: 'success', title: 'Politique de facturation enregistrée' })
    } catch (error) {
      toast.show({ tone: 'danger', title: 'Politique refusée', description: errorMessage(error) })
    }
  })

  const errors = form.formState.errors
  return (
    <QueryState isLoading={policy.isLoading} error={policy.error} onRetry={() => void policy.refetch()}>
      <Card>
        <CardHeader title="Politique de facturation" />
        <CardBody>
          <form className="ks-stack" onSubmit={onSubmit} noValidate>
            <fieldset disabled={!editable} style={{ border: 0, padding: 0, margin: 0 }} className="ks-stack">
              <div className="ks-grid ks-grid--2" style={{ gap: 16 }}>
                <Field label="Fréquence de facturation">
                  <Select {...form.register('cycle')}>
                    <option value="monthly">Mensuelle</option>
                    <option value="weekly">Hebdomadaire</option>
                  </Select>
                </Field>
                <Field label="Échéance (jours après émission)" error={errors.due_days?.message}>
                  <Input inputMode="numeric" {...form.register('due_days')} />
                </Field>
                <Field label="Minimum de facturation (USDT)" help="En dessous, les commissions sont reportées sur la période suivante." error={errors.minimum?.message}>
                  <Input inputMode="decimal" {...form.register('minimum')} />
                </Field>
                <Field label="Relances (jours par rapport à l'échéance)" help="Négatif = avant l'échéance." error={errors.reminders?.message}>
                  <Input {...form.register('reminders')} />
                </Field>
                <Checkbox label="Suspendre les comptes en cas d'impayé" {...form.register('suspension_enabled')} />
                <Field label="Suspension après (jours de retard)" error={errors.suspension_after_days?.message}>
                  <Input inputMode="numeric" {...form.register('suspension_after_days')} />
                </Field>
              </div>
              {editable ? (
                <>
                  <Field label="Motif (obligatoire)" help="Enregistré dans le journal d'audit." error={errors.reason?.message}>
                    <Textarea {...form.register('reason')} />
                  </Field>
                  <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
                    <Button type="submit" loading={form.formState.isSubmitting}>
                      Enregistrer la politique
                    </Button>
                  </div>
                </>
              ) : (
                <p className="ks-small ks-muted">Votre rôle permet de consulter la politique, pas de la modifier.</p>
              )}
            </fieldset>
          </form>
        </CardBody>
      </Card>
    </QueryState>
  )
}
