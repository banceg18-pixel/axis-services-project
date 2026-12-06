import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useSearchParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { CircleCheck } from 'lucide-react'
import { Button, Callout, EmptyState, Field, Input, Skeleton, buttonClass } from '@/design-system'
import { api, ApiError } from '@/lib/api'
import { SESSION_QUERY_KEY } from '@/lib/session'
import { applyServerErrors, errorMessage } from '../forms'

const emailSchema = z.object({
  email: z.string().trim().min(1, 'Saisissez votre adresse e-mail.').email('Adresse e-mail invalide.'),
})

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<z.infer<typeof emailSchema>>({ resolver: zodResolver(emailSchema), defaultValues: { email: '' } })

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      await api('/api/auth/forgot-password', { method: 'POST', body: values })
      setSent(true)
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, ['email']))
    }
  })

  if (sent) {
    return (
      <EmptyState
        icon={<CircleCheck size={22} />}
        title="Vérifiez votre boîte de réception"
        description="Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé. Il expire dans 60 minutes."
        action={
          <Link to="/login" className={buttonClass({ variant: 'secondary' })}>
            Retour à la connexion
          </Link>
        }
      />
    )
  }

  return (
    <form className="ks-stack" style={{ gap: 18 }} onSubmit={onSubmit} noValidate>
      <div>
        <h1 className="ks-h1" style={{ margin: 0 }}>
          Mot de passe oublié
        </h1>
      </div>
      {formError ? <Callout tone="danger" title="Envoi impossible">{formError}</Callout> : null}
      <Field label="Adresse e-mail" error={form.formState.errors.email?.message}>
        <Input type="email" autoComplete="email" {...form.register('email')} />
      </Field>
      <Button type="submit" size="lg" block loading={form.formState.isSubmitting}>
        Envoyer le lien
      </Button>
      <Link to="/login" className="ks-small" style={{ textAlign: 'center' }}>
        Retour à la connexion
      </Link>
    </form>
  )
}

const resetSchema = z
  .object({
    password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caractères.'),
    password_confirmation: z.string(),
  })
  .refine((v) => v.password === v.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Les deux mots de passe ne correspondent pas.',
  })

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const [done, setDone] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', password_confirmation: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      await api('/api/auth/reset-password', { method: 'POST', body: { ...values, token, email } })
      setDone(true)
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, ['password', 'password_confirmation']))
    }
  })

  if (!token || !email) {
    return (
      <EmptyState
        title="Lien incomplet"
        description="Ce lien de réinitialisation est invalide. Demandez-en un nouveau."
        action={
          <Link to="/forgot-password" className={buttonClass({ variant: 'primary' })}>
            Demander un nouveau lien
          </Link>
        }
      />
    )
  }

  if (done) {
    return (
      <EmptyState
        icon={<CircleCheck size={22} />}
        title="Mot de passe modifié"
        description="Vous pouvez maintenant vous connecter avec votre nouveau mot de passe."
        action={
          <Link to="/login" className={buttonClass({ variant: 'primary' })}>
            Se connecter
          </Link>
        }
      />
    )
  }

  return (
    <form className="ks-stack" style={{ gap: 18 }} onSubmit={onSubmit} noValidate>
      <div>
        <h1 className="ks-h1" style={{ margin: 0 }}>
          Nouveau mot de passe
        </h1>
        <p className="ks-muted" style={{ margin: '6px 0 0' }}>
          Compte : <b>{email}</b>
        </p>
      </div>
      {formError ? <Callout tone="danger" title="Réinitialisation impossible">{formError}</Callout> : null}
      <Field label="Nouveau mot de passe" help="12 caractères minimum." error={form.formState.errors.password?.message}>
        <Input type="password" autoComplete="new-password" {...form.register('password')} />
      </Field>
      <Field label="Confirmation" error={form.formState.errors.password_confirmation?.message}>
        <Input type="password" autoComplete="new-password" {...form.register('password_confirmation')} />
      </Field>
      <Button type="submit" size="lg" block loading={form.formState.isSubmitting}>
        Enregistrer le mot de passe
      </Button>
    </form>
  )
}

/**
 * Traite le lien de vérification envoyé par e-mail : le paramètre `url` est l'URL signée relative du backend.
 * Seules les URL de vérification de l'API Kassa sont appelées.
 */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const signedUrl = params.get('url') ?? ''
  const queryClient = useQueryClient()
  const [state, setState] = useState<{ status: 'pending' | 'done' | 'error' | 'login'; message?: string }>({ status: 'pending' })
  const started = useRef(false)
  const valid = /^\/api\/auth\/email\/verify\/[^/?#]+\/[^/?#]+\?/.test(signedUrl)

  useEffect(() => {
    if (!valid || started.current) return
    started.current = true
    api(signedUrl)
      .then(() => {
        setState({ status: 'done' })
        void queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) setState({ status: 'login' })
        else setState({ status: 'error', message: errorMessage(error) })
      })
  }, [signedUrl, valid, queryClient])

  if (!valid) {
    return <EmptyState title="Lien invalide" description="Ce lien de vérification est incomplet ou mal formé." />
  }
  if (state.status === 'pending') {
    return (
      <div className="ks-stack" aria-busy="true">
        <h1 className="ks-h1">Vérification de votre adresse…</h1>
        <Skeleton height={42} />
      </div>
    )
  }
  if (state.status === 'login') {
    const redirect = `/verify-email?url=${encodeURIComponent(signedUrl)}`
    return (
      <EmptyState
        title="Connectez-vous pour terminer"
        description="Pour des raisons de sécurité, la vérification se fait depuis votre session."
        action={
          <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className={buttonClass({ variant: 'primary' })}>
            Se connecter
          </Link>
        }
      />
    )
  }
  if (state.status === 'error') {
    return (
      <EmptyState
        title="Vérification impossible"
        description={`${state.message ?? ''} Le lien a peut-être expiré : demandez-en un nouveau depuis votre espace.`}
        action={
          <Link to="/app" className={buttonClass({ variant: 'secondary' })}>
            Aller à mon espace
          </Link>
        }
      />
    )
  }
  return (
    <EmptyState
      icon={<CircleCheck size={22} />}
      title="Adresse e-mail vérifiée"
      description="Vous pouvez désormais utiliser le mode production."
      action={
        <Link to="/app" className={buttonClass({ variant: 'primary' })}>
          Aller à mon espace
        </Link>
      }
    />
  )
}
