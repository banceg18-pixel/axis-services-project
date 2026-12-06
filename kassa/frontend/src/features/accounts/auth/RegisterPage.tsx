import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Button, Callout, Checkbox, Field, Input } from '@/design-system'
import { api } from '@/lib/api'
import { SESSION_QUERY_KEY } from '@/lib/session'
import { GoogleSignIn } from './GoogleButton'
import { applyServerErrors } from '../forms'

const schema = z
  .object({
    name: z.string().trim().min(1, 'Saisissez votre nom.').max(255),
    email: z.string().trim().min(1, 'Saisissez votre adresse e-mail.').email('Adresse e-mail invalide.'),
    business_name: z.string().trim().max(255).optional(),
    password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caractères.'),
    password_confirmation: z.string(),
    terms: z.boolean().refine((v) => v, 'Vous devez accepter les conditions d\'utilisation.'),
  })
  .refine((v) => v.password === v.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Les deux mots de passe ne correspondent pas.',
  })
type Values = z.infer<typeof schema>

const FIELDS = ['name', 'email', 'business_name', 'password', 'password_confirmation', 'terms'] as const

export function RegisterPage() {
  const [formError, setFormError] = useState<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // L'adresse saisie sur le site public (« Créer un compte ») arrive en paramètre ?email=.
  const [searchParams] = useSearchParams()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: searchParams.get('email') ?? '', business_name: '', password: '', password_confirmation: '', terms: false },
  })
  const { errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: { ...values, business_name: values.business_name || undefined },
      })
      await queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
      navigate('/app/onboarding', { replace: true })
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, FIELDS))
    }
  })

  return (
    <form className="ks-stack" style={{ gap: 14 }} onSubmit={onSubmit} noValidate>
      <div style={{ marginBottom: 6 }}>
        <h1 className="ks-h1" style={{ margin: 0 }}>
          Créer un compte commerçant
        </h1>
      </div>
      {formError ? <Callout tone="danger" title="Inscription impossible">{formError}</Callout> : null}
      <GoogleSignIn label="S'inscrire avec Google" />
      <div className="ks-grid ks-grid--2" style={{ gap: 12 }}>
        <Field label="Votre nom" error={errors.name?.message}>
          <Input autoComplete="name" {...form.register('name')} />
        </Field>
        <Field label="Entreprise (facultatif)" error={errors.business_name?.message}>
          <Input autoComplete="organization" {...form.register('business_name')} />
        </Field>
      </div>
      <Field label="Adresse e-mail" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...form.register('email')} />
      </Field>
      <div className="ks-grid ks-grid--2" style={{ gap: 12 }}>
        <Field label="Mot de passe" error={errors.password?.message}>
          <Input type="password" autoComplete="new-password" placeholder="12 caractères minimum" {...form.register('password')} />
        </Field>
        <Field label="Confirmation" error={errors.password_confirmation?.message}>
          <Input type="password" autoComplete="new-password" {...form.register('password_confirmation')} />
        </Field>
      </div>
      <div className="ks-field">
        <Checkbox
          {...form.register('terms')}
          aria-invalid={errors.terms ? true : undefined}
          label={
            <>
              J'accepte les <Link to="/legal/terms">conditions d'utilisation</Link>.
            </>
          }
        />
        {errors.terms ? (
          <span className="ks-error" role="alert">
            {errors.terms.message}
          </span>
        ) : null}
      </div>
      <Button type="submit" size="lg" block loading={form.formState.isSubmitting}>
        Créer mon compte
      </Button>
      <span className="ks-small ks-muted" style={{ textAlign: 'center' }}>
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </span>
    </form>
  )
}
