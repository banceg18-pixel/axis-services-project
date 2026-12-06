import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Callout, ErrorState, Field, Input, Skeleton, Switch, Textarea, useToast } from '@/design-system'
import type { Business } from '@/lib/session'
import { applyServerErrors, errorMessage } from '../forms'
import {
  NOTIFICATION_LABELS,
  useBusiness,
  useNotificationPreferences,
  useUpdateBusiness,
  useUpdateNotificationPreferences,
} from '../api'

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || /^https?:\/\/\S+\.\S+/.test(v), 'Adresse web invalide (https://…).')

const schema = z.object({
  name: z.string().trim().min(1, 'Le nom commercial est obligatoire.').max(255),
  website: optionalUrl,
  legal_name: z.string().trim().max(255),
  country: z
    .string()
    .trim()
    .refine((v) => v === '' || /^[A-Za-z]{2}$/.test(v), 'Code pays à 2 lettres (ex. FR).'),
  billing_address: z.string().trim().max(1000),
  billing_email: z
    .string()
    .trim()
    .refine((v) => v === '' || z.email().safeParse(v).success, 'Adresse e-mail invalide.'),
})
type Values = z.infer<typeof schema>
const FIELDS = ['name', 'website', 'legal_name', 'country', 'billing_address', 'billing_email'] as const

function toValues(b: Business): Values {
  return {
    name: b.name ?? '',
    website: b.website ?? '',
    legal_name: b.legal_name ?? '',
    country: b.country ?? '',
    billing_address: b.billing_address ?? '',
    billing_email: b.billing_email ?? '',
  }
}

/**
 * Profil et facturation de l'entreprise (PUT /api/dashboard/business envoie toujours le formulaire complet).
 * `section` limite l'affichage dans l'onboarding ; les autres champs sont renvoyés tels quels.
 */
export function BusinessForm({ section = 'all', onSaved, submitLabel = 'Enregistrer' }: {
  section?: 'all' | 'profile' | 'billing'
  onSaved?: () => void
  submitLabel?: string
}) {
  const business = useBusiness()
  if (business.isLoading) return <Skeleton height={180} />
  if (business.isError || !business.data) {
    return <ErrorState description={errorMessage(business.error)} onRetry={() => void business.refetch()} />
  }
  return <BusinessFormInner key={business.data.id} business={business.data} section={section} onSaved={onSaved} submitLabel={submitLabel} />
}

function BusinessFormInner({ business, section, onSaved, submitLabel }: {
  business: Business
  section: 'all' | 'profile' | 'billing'
  onSaved?: () => void
  submitLabel: string
}) {
  const toast = useToast()
  const update = useUpdateBusiness()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(business) })
  const { errors } = form.formState
  const showProfile = section !== 'billing'
  const showBilling = section !== 'profile'

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    const nullable = (v: string) => (v.trim() === '' ? null : v.trim())
    try {
      await update.mutateAsync({
        name: values.name.trim(),
        website: nullable(values.website),
        legal_name: nullable(values.legal_name),
        country: values.country.trim() === '' ? null : values.country.trim().toUpperCase(),
        billing_address: nullable(values.billing_address),
        billing_email: nullable(values.billing_email),
      })
      toast.show({ tone: 'success', title: 'Informations enregistrées' })
      onSaved?.()
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, FIELDS))
    }
  })

  return (
    <form className="ks-stack" style={{ gap: 16 }} onSubmit={onSubmit} noValidate>
      {formError ? <Callout tone="danger" title="Enregistrement impossible">{formError}</Callout> : null}
      {showProfile ? (
        <div className="ks-grid ks-grid--2" style={{ gap: 16 }}>
          <Field label="Nom commercial" help="Affiché à vos clients sur la page de paiement." error={errors.name?.message}>
            <Input autoComplete="organization" {...form.register('name')} />
          </Field>
          <Field label="Site web" error={errors.website?.message}>
            <Input type="url" placeholder="https://" {...form.register('website')} />
          </Field>
        </div>
      ) : null}
      {showBilling ? (
        <>
          <div className="ks-grid ks-grid--2" style={{ gap: 16 }}>
            <Field label="Raison sociale" error={errors.legal_name?.message}>
              <Input {...form.register('legal_name')} />
            </Field>
            <Field label="Pays" help="Code à 2 lettres, ex. FR." error={errors.country?.message}>
              <Input maxLength={2} style={{ textTransform: 'uppercase' }} {...form.register('country')} />
            </Field>
          </div>
          <Field label="Adresse de facturation" error={errors.billing_address?.message}>
            <Textarea rows={3} {...form.register('billing_address')} />
          </Field>
          <Field label="E-mail de facturation" help="Reçoit les factures de commissions." error={errors.billing_email?.message}>
            <Input type="email" {...form.register('billing_email')} />
          </Field>
        </>
      ) : null}
      <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
        <Button type="submit" loading={form.formState.isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

/** Préférences d'e-mails (GET/PUT /api/auth/notification-preferences). */
export function NotificationPreferencesForm({ onSaved }: { onSaved?: () => void }) {
  const toast = useToast()
  const prefs = useNotificationPreferences()
  const update = useUpdateNotificationPreferences()
  const [draft, setDraft] = useState<Record<string, boolean> | null>(null)

  if (prefs.isLoading) return <Skeleton height={160} />
  if (prefs.isError || !prefs.data) return <ErrorState description={errorMessage(prefs.error)} onRetry={() => void prefs.refetch()} />

  const values = draft ?? prefs.data
  const save = async () => {
    try {
      await update.mutateAsync(values)
      setDraft(null)
      toast.show({ tone: 'success', title: 'Préférences enregistrées' })
      onSaved?.()
    } catch (e) {
      toast.show({ tone: 'danger', title: 'Enregistrement impossible', description: errorMessage(e) })
    }
  }

  return (
    <div className="ks-stack" style={{ gap: 12 }}>
      {Object.keys(prefs.data).map((key) => (
        <Switch
          key={key}
          checked={Boolean(values[key])}
          onChange={(checked) => setDraft({ ...values, [key]: checked })}
          label={NOTIFICATION_LABELS[key]?.label ?? key}
          description={NOTIFICATION_LABELS[key]?.description}
        />
      ))}
      <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
        <Button onClick={save} loading={update.isPending}>
          Enregistrer les préférences
        </Button>
      </div>
    </div>
  )
}
