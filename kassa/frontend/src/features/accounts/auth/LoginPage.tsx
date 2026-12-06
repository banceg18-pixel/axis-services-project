import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Button, Callout, Field, Input, OtpInput } from '@/design-system'
import { api } from '@/lib/api'
import { SESSION_QUERY_KEY, type Session } from '@/lib/session'
import { applyServerErrors, errorMessage, safeRedirect } from '../forms'
import { DemoBanner } from './DemoBanner'
import { GoogleSignIn, oauthErrorMessage } from './GoogleButton'

const schema = z.object({
  email: z.string().trim().min(1, 'Saisissez votre adresse e-mail.').email('Adresse e-mail invalide.'),
  password: z.string().min(1, 'Saisissez votre mot de passe.'),
})
type Values = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // Retour de Google : ?two_factor=1 si le compte exige le code 2FA, ?oauth=… en cas d'échec.
  const [step, setStep] = useState<'credentials' | 'two-factor'>(params.get('two_factor') === '1' ? 'two-factor' : 'credentials')
  const [formError, setFormError] = useState<string | null>(oauthErrorMessage(params.get('oauth')))
  const queryClient = useQueryClient()

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  /** Recharge la session puis redirige vers la destination demandée, ou l'espace adapté au compte. */
  const finish = async () => {
    const session = (await api<{ data: Session }>('/api/auth/me')).data
    queryClient.setQueryData(SESSION_QUERY_KEY, session)
    navigate(safeRedirect(params.get('redirect'), session.user.is_staff ? '/admin' : '/app'), { replace: true })
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      const result = await api<{ two_factor?: boolean }>('/api/auth/login', { method: 'POST', body: values })
      if (result?.two_factor) {
        setStep('two-factor')
        return
      }
      await finish()
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, ['email', 'password']))
    }
  })

  return step === 'credentials' ? (
    <form className="ks-stack" style={{ gap: 16 }} onSubmit={onSubmit} noValidate>
      <div style={{ marginBottom: 8 }}>
        <h1 className="ks-h1" style={{ margin: 0 }}>
          Se connecter
        </h1>
      </div>
      <DemoBanner
        onFill={(email, password) => {
          form.setValue('email', email)
          form.setValue('password', password)
        }}
      />
      {formError ? <Callout tone="danger" title="Connexion impossible">{formError}</Callout> : null}
      <GoogleSignIn />
      <Field label="Adresse e-mail" error={form.formState.errors.email?.message}>
        <Input type="email" autoComplete="email" {...form.register('email')} />
      </Field>
      <Field label="Mot de passe" error={form.formState.errors.password?.message}>
        <Input type="password" autoComplete="current-password" {...form.register('password')} />
      </Field>
      <div className="ks-small" style={{ textAlign: 'right' }}>
        <Link to="/forgot-password">Mot de passe oublié ?</Link>
      </div>
      <Button type="submit" size="lg" block loading={form.formState.isSubmitting}>
        Se connecter
      </Button>
      <span className="ks-small ks-muted" style={{ textAlign: 'center' }}>
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </span>
    </form>
  ) : (
    <TwoFactorStep onSuccess={finish} onBack={() => setStep('credentials')} />
  )
}

function TwoFactorStep({ onSuccess, onBack }: { onSuccess: () => Promise<void>; onBack: () => void }) {
  const [useRecovery, setUseRecovery] = useState(false)
  const [code, setCode] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await api('/api/auth/two-factor-challenge', {
        method: 'POST',
        body: useRecovery ? { recovery_code: recoveryCode.trim() } : { code },
      })
      await onSuccess()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const ready = useRecovery ? recoveryCode.trim().length > 0 : code.length === 6

  return (
    <form className="ks-stack" style={{ gap: 18 }} onSubmit={submit} noValidate>
      <div>
        <h1 className="ks-h1" style={{ margin: 0 }}>
          Vérification en deux étapes
        </h1>
        <p className="ks-muted" style={{ margin: '6px 0 0' }}>
          {useRecovery
            ? 'Saisissez l\'un de vos codes de secours.'
            : 'Saisissez le code à 6 chiffres de votre application d\'authentification.'}
        </p>
      </div>
      {error ? <Callout tone="danger" title="Code refusé">{error}</Callout> : null}
      {useRecovery ? (
        <Field label="Code de secours">
          <Input mono autoComplete="one-time-code" value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value)} />
        </Field>
      ) : (
        <OtpInput value={code} onChange={setCode} label="Code de vérification" />
      )}
      <Button type="submit" size="lg" block loading={busy} disabled={!ready}>
        Vérifier
      </Button>
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <Button variant="ghost" size="sm" onClick={() => setUseRecovery((v) => !v)}>
          {useRecovery ? 'Utiliser l\'application' : 'Utiliser un code de secours'}
        </Button>
        <Button variant="ghost" size="sm" onClick={onBack}>
          Retour
        </Button>
      </div>
    </form>
  )
}
