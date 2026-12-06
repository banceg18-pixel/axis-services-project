import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Callout, Field, Input } from '@/design-system'
import { applyServerErrors } from '../forms'
import { useAddWallet, type WalletAddress } from '../api'

// Contrôle de forme seulement : la validité Base58Check est vérifiée par le serveur (TronAddress).
const schema = z.object({
  label: z.string().trim().min(1, 'Donnez un nom à cette adresse.').max(80),
  address: z
    .string()
    .trim()
    .regex(/^T[1-9A-HJ-NP-Za-km-z]{33}$/, 'Une adresse TRON commence par « T » et compte 34 caractères.'),
})
type Values = z.infer<typeof schema>

export function AddWalletForm({ onAdded, onCancel }: { onAdded: (wallet: WalletAddress) => void; onCancel?: () => void }) {
  const add = useAddWallet()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { label: 'Adresse principale', address: '' } })

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      onAdded(await add.mutateAsync(values))
      form.reset()
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, ['label', 'address']))
    }
  })

  return (
    <form className="ks-stack" style={{ gap: 14 }} onSubmit={onSubmit} noValidate>
      {formError ? <Callout tone="danger" title="Ajout impossible">{formError}</Callout> : null}
      <Field label="Nom" help="Pour vous repérer, par exemple « Trésorerie »." error={form.formState.errors.label?.message}>
        <Input {...form.register('label')} />
      </Field>
      <Field
        label="Adresse publique TRON"
        help="L'adresse de réception (T…) de votre portefeuille, sur le réseau TRON."
        error={form.formState.errors.address?.message}
      >
        <Input mono autoComplete="off" spellCheck={false} {...form.register('address')} />
      </Field>
      <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            Annuler
          </Button>
        ) : null}
        <Button type="submit" loading={form.formState.isSubmitting}>
          Ajouter l'adresse
        </Button>
      </div>
    </form>
  )
}
