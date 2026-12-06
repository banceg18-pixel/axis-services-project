import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Callout, Card, CardBody, CardHeader, Field, Input, Select, Textarea, useToast } from '@/design-system'
import { api } from '@/lib/api'
import { useAdminMutation } from '../../api'
import { errorMessage, PERM, usePermissions } from '../../lib'

const ULID = z.string().trim().length(26, 'Identifiant de 26 caractères.')
const REASON = z.string().trim().min(5, 'Motif obligatoire (5 caractères minimum).')

const reverseSchema = z.object({ entry_id: ULID, reason: REASON })
const adjustSchema = z.object({
  business_id: ULID,
  amount: z
    .string()
    .trim()
    .regex(/^-?\d+([.,]\d{1,6})?$/, 'Montant USDT signé, 6 décimales au plus (ex. -5 ou 12,50).')
    .refine((v) => !/^-?0+([.,]0+)?$/.test(v), 'Le montant ne peut pas être nul.'),
  mode: z.enum(['live', 'test']),
  reason: REASON,
})

export function CorrectionsTab() {
  const { can } = usePermissions()
  const toast = useToast()
  const reverseForm = useForm<z.infer<typeof reverseSchema>>({ resolver: zodResolver(reverseSchema), defaultValues: { entry_id: '', reason: '' } })
  const adjustForm = useForm<z.infer<typeof adjustSchema>>({
    resolver: zodResolver(adjustSchema),
    defaultValues: { business_id: '', amount: '', mode: 'live', reason: '' },
  })
  const reverse = useAdminMutation(
    ({ entry_id, reason }: z.infer<typeof reverseSchema>) =>
      api(`/api/admin/fee-entries/${encodeURIComponent(entry_id)}/reverse`, { method: 'POST', body: { reason } }),
    [['admin', 'finance']],
  )
  const adjust = useAdminMutation(
    ({ business_id, ...body }: z.infer<typeof adjustSchema>) =>
      api(`/api/admin/businesses/${encodeURIComponent(business_id)}/fee-adjustments`, { method: 'POST', body }),
    [['admin', 'finance']],
  )

  if (!can(PERM.manageFinance)) {
    return <p className="ks-small ks-muted">Votre rôle ne permet pas de corriger le registre des commissions.</p>
  }

  const run = <T,>(promise: Promise<T>, success: string, reset: () => void) =>
    promise.then(
      () => {
        toast.show({ tone: 'success', title: success })
        reset()
      },
      (error: unknown) => toast.show({ tone: 'danger', title: 'Correction refusée', description: errorMessage(error) }),
    )

  return (
    <div className="ks-stack" style={{ gap: 24 }}>
      <Callout tone="info" title="Registre en écriture seule">
        Une commission enregistrée n'est jamais modifiée ni supprimée : toute correction crée une nouvelle écriture, motivée et visible dans
        le journal d'audit.
      </Callout>
      <div className="ks-grid ks-grid--2">
        <Card>
          <CardHeader title="Contre-passer une écriture" level={3} />
          <CardBody>
            <form
              className="ks-stack"
              noValidate
              onSubmit={reverseForm.handleSubmit((v) => run(reverse.mutateAsync(v), 'Écriture contre-passée', () => reverseForm.reset()))}
            >
              <Field label="Identifiant de l'écriture" error={reverseForm.formState.errors.entry_id?.message}>
                <Input mono {...reverseForm.register('entry_id')} />
              </Field>
              <Field label="Motif (obligatoire)" error={reverseForm.formState.errors.reason?.message}>
                <Textarea {...reverseForm.register('reason')} />
              </Field>
              <Button type="submit" variant="danger" loading={reverseForm.formState.isSubmitting}>
                Contre-passer
              </Button>
            </form>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Ajustement pour un commerçant" level={3} />
          <CardBody>
            <form
              className="ks-stack"
              noValidate
              onSubmit={adjustForm.handleSubmit((v) => run(adjust.mutateAsync(v), 'Ajustement enregistré', () => adjustForm.reset()))}
            >
              <Field label="Identifiant du commerçant" error={adjustForm.formState.errors.business_id?.message}>
                <Input mono {...adjustForm.register('business_id')} />
              </Field>
              <Field label="Montant (USDT)" help="Négatif = avoir en faveur du commerçant." error={adjustForm.formState.errors.amount?.message}>
                <Input inputMode="decimal" {...adjustForm.register('amount')} />
              </Field>
              <Field label="Mode">
                <Select {...adjustForm.register('mode')}>
                  <option value="live">Production</option>
                  <option value="test">Test</option>
                </Select>
              </Field>
              <Field label="Motif (obligatoire)" error={adjustForm.formState.errors.reason?.message}>
                <Textarea {...adjustForm.register('reason')} />
              </Field>
              <Button type="submit" loading={adjustForm.formState.isSubmitting}>
                Enregistrer l'ajustement
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
