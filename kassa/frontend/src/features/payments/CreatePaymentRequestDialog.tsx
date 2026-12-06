import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Callout, CopyField, Dialog, Field, Input, QrCode, Textarea } from '@/design-system'
import { ApiError } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { useCreatePaymentRequest, type PaymentRequest } from './api'

// Le montant reste une chaîne de bout en bout : le serveur le convertit en unités exactes.
export const createPaymentRequestSchema = z.object({
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,7}([.,]\d{1,6})?$/, 'Saisissez un montant positif avec au plus 6 décimales (ex. 120,50).')
    .refine((v) => /[1-9]/.test(v), 'Le montant doit être supérieur à zéro.'),
  merchant_order_ref: z.string().trim().max(255, '255 caractères maximum.').optional(),
  description: z.string().trim().max(500, '500 caractères maximum.').optional(),
  expires_in_minutes: z
    .string()
    .trim()
    .regex(/^\d*$/, 'Nombre de minutes entier.')
    .optional(),
  return_url: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Adresse web valide attendue (https://…).')
    .optional(),
})

type FormValues = z.infer<typeof createPaymentRequestSchema>

export function CreatePaymentRequestDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreatePaymentRequest()
  const [created, setCreated] = useState<PaymentRequest | null>(null)
  const form = useForm<FormValues>({
    resolver: zodResolver(createPaymentRequestSchema),
    defaultValues: { amount: '', merchant_order_ref: '', description: '', expires_in_minutes: '', return_url: '' },
  })
  const { errors } = form.formState

  const close = () => {
    setCreated(null)
    form.reset()
    create.reset()
    onClose()
  }

  const submit = form.handleSubmit(async (values) => {
    try {
      const result = await create.mutateAsync({
        amount: values.amount.replace(',', '.'),
        merchant_order_ref: values.merchant_order_ref || undefined,
        description: values.description || undefined,
        expires_in_minutes: values.expires_in_minutes ? parseInt(values.expires_in_minutes, 10) : undefined,
        return_url: values.return_url || undefined,
      })
      setCreated(result)
    } catch (error) {
      if (error instanceof ApiError) {
        for (const field of Object.keys(createPaymentRequestSchema.shape) as Array<keyof FormValues>) {
          const message = error.firstFieldError(field)
          if (message) form.setError(field, { message })
        }
        if (Object.keys(error.fieldErrors).length === 0) form.setError('root', { message: error.message })
      } else {
        form.setError('root', { message: 'La demande n\'a pas pu être créée. Réessayez.' })
      }
    }
  })

  if (created) {
    return (
      <Dialog
        open={open}
        onClose={close}
        title="Demande créée"
        description="Partagez ce lien avec votre client. Il y trouvera le montant exact, l'adresse et le statut en direct."
        actions={<Button onClick={close}>Fermer</Button>}
      >
        <div className="ks-stack">
          <p style={{ margin: 0 }}>
            Montant exact attendu : <b>{formatUsdt(created.amount_expected.amount_units, { exact: true })}</b>
          </p>
          <CopyField value={created.hosted_url} copyLabel="Copier le lien" />
          <div style={{ display: 'grid', justifyItems: 'center' }}>
            <QrCode value={created.hosted_url} label="QR code du lien de paiement" />
          </div>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Créer une demande de paiement"
      description="Le client paie directement votre adresse principale, en USDT sur TRON."
      actions={
        <>
          <Button variant="ghost" onClick={close}>
            Annuler
          </Button>
          <Button type="submit" form="create-payment-request" loading={create.isPending}>
            Créer la demande
          </Button>
        </>
      }
    >
      <form id="create-payment-request" className="ks-stack" onSubmit={(e) => void submit(e)} noValidate>
        {errors.root?.message ? <Callout tone="danger" title="Création impossible">{errors.root.message}</Callout> : null}
        <Field label="Montant (USDT)" error={errors.amount?.message} help="Un léger suffixe unique (moins de 0,10 USDT) sera ajouté pour identifier le paiement.">
          <Input inputMode="decimal" autoComplete="off" placeholder="120,50" {...form.register('amount')} />
        </Field>
        <Field label="Référence de commande" error={errors.merchant_order_ref?.message}>
          <Input {...form.register('merchant_order_ref')} />
        </Field>
        <Field label="Description" error={errors.description?.message}>
          <Textarea rows={2} {...form.register('description')} />
        </Field>
        <Field label="Expiration (minutes)" error={errors.expires_in_minutes?.message} help="Laissez vide pour la durée par défaut.">
          <Input inputMode="numeric" {...form.register('expires_in_minutes')} />
        </Field>
        <Field label="URL de retour" error={errors.return_url?.message} help="Proposée au client après confirmation.">
          <Input type="url" placeholder="https://" {...form.register('return_url')} />
        </Field>
      </form>
    </Dialog>
  )
}
