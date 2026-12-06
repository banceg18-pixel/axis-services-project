import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ShieldCheck } from 'lucide-react'
import {
  Badge,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  CodeBlock,
  Dialog,
  Field,
  Input,
  OtpInput,
  PageHeader,
  QrCode,
  Skeleton,
  useToast,
} from '@/design-system'
import { api } from '@/lib/api'
import { useInvalidateSession, useSession } from '@/lib/session'
import { applyServerErrors, errorMessage } from '../forms'

export function SecurityPage() {
  return (
    <>
      <PageHeader title="Sécurité & 2FA" description="Mot de passe, double authentification et sessions." />
      <TwoFactorCard />
      <PasswordCard />
      <OtherDevicesCard />
    </>
  )
}

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Saisissez votre mot de passe actuel.'),
    password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caractères.'),
    password_confirmation: z.string(),
  })
  .refine((v) => v.password === v.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Les deux mots de passe ne correspondent pas.',
  })
type PasswordValues = z.infer<typeof passwordSchema>

function PasswordCard() {
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: '', password: '', password_confirmation: '' },
  })
  const { errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      await api('/api/auth/user/password', { method: 'PUT', body: values })
      form.reset()
      toast.show({ tone: 'success', title: 'Mot de passe modifié' })
    } catch (error) {
      setFormError(applyServerErrors(error, form.setError, ['current_password', 'password', 'password_confirmation']))
    }
  })

  return (
    <Card>
      <CardHeader title="Mot de passe" />
      <CardBody>
        <form className="ks-stack" style={{ gap: 14, maxWidth: 480 }} onSubmit={onSubmit} noValidate>
          {formError ? <Callout tone="danger" title="Modification impossible">{formError}</Callout> : null}
          <Field label="Mot de passe actuel" error={errors.current_password?.message}>
            <Input type="password" autoComplete="current-password" {...form.register('current_password')} />
          </Field>
          <Field label="Nouveau mot de passe" help="12 caractères minimum." error={errors.password?.message}>
            <Input type="password" autoComplete="new-password" {...form.register('password')} />
          </Field>
          <Field label="Confirmation" error={errors.password_confirmation?.message}>
            <Input type="password" autoComplete="new-password" {...form.register('password_confirmation')} />
          </Field>
          <div>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Modifier le mot de passe
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}

type TwoFactorStage = 'idle' | 'password' | 'setup' | 'codes'

function TwoFactorCard() {
  const session = useSession()
  const refreshSession = useInvalidateSession()
  const toast = useToast()
  const [stage, setStage] = useState<TwoFactorStage>('idle')
  const [action, setAction] = useState<'enable' | 'disable'>('enable')
  const [otpUrl, setOtpUrl] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const enabled = session.data?.user.two_factor_enabled ?? false

  const run = async (fn: () => Promise<void>) => {
    setError(null)
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  /** Après confirmation du mot de passe (exigée par le serveur pour toute action 2FA). */
  const afterPassword = () =>
    run(async () => {
      if (action === 'disable') {
        await api('/api/auth/user/two-factor-authentication', { method: 'DELETE' })
        await refreshSession()
        setStage('idle')
        toast.show({ tone: 'info', title: 'Double authentification désactivée' })
        return
      }
      await api('/api/auth/user/two-factor-authentication', { method: 'POST' })
      // L'URL otpauth est rendue en QR par notre propre composant : aucun SVG n'est injecté dans la page.
      const qr = await api<{ svg: string; url: string }>('/api/auth/user/two-factor-qr-code')
      setOtpUrl(qr.url)
      setStage('setup')
    })

  const confirmCode = () =>
    run(async () => {
      await api('/api/auth/user/confirmed-two-factor-authentication', { method: 'POST', body: { code } })
      setRecoveryCodes(await api<string[]>('/api/auth/user/two-factor-recovery-codes'))
      await refreshSession()
      setStage('codes')
    })

  const close = () => {
    setStage('idle')
    setCode('')
    setError(null)
    setOtpUrl(null)
    setRecoveryCodes([])
  }

  return (
    <Card>
      <CardHeader
        title="Double authentification"
        actions={enabled ? <Badge tone="success">Active</Badge> : <Badge tone="warning">Inactive</Badge>}
      />
      <CardBody className="ks-stack" style={{ gap: 12 }}>
        {session.isLoading ? (
          <Skeleton height={40} />
        ) : (
          <>
            <p className="ks-muted" style={{ margin: 0 }}>
              Un code à 6 chiffres issu d'une application d'authentification (TOTP) est demandé à chaque connexion.
            </p>
            {session.data?.user.requires_two_factor_setup ? (
              <Callout tone="warning" title="Obligatoire pour l'administration">
                Votre compte fait partie du personnel Kassa : activez la double authentification pour accéder à la console.
              </Callout>
            ) : null}
            <div>
              <Button
                variant={enabled ? 'danger' : 'primary'}
                icon={enabled ? undefined : <ShieldCheck size={16} aria-hidden="true" />}
                onClick={() => {
                  setAction(enabled ? 'disable' : 'enable')
                  setStage('password')
                }}
              >
                {enabled ? 'Désactiver la double authentification' : 'Activer la double authentification'}
              </Button>
            </div>
          </>
        )}
      </CardBody>
      <ConfirmPasswordDialog
        open={stage === 'password'}
        onClose={close}
        onConfirmed={afterPassword}
        description={
          action === 'enable'
            ? 'Confirmez votre mot de passe pour configurer la double authentification.'
            : 'Confirmez votre mot de passe pour désactiver la double authentification.'
        }
      />
      <Dialog
        open={stage === 'setup'}
        onClose={close}
        title="Scannez le QR code"
        description="Avec votre application d'authentification, puis saisissez le code affiché."
        actions={
          <>
            <Button variant="ghost" onClick={close}>
              Annuler
            </Button>
            <Button onClick={confirmCode} loading={busy} disabled={code.length !== 6}>
              Confirmer
            </Button>
          </>
        }
      >
        {otpUrl ? <QrCode value={otpUrl} label="QR code de configuration de la double authentification" /> : null}
        {error ? <Callout tone="danger" title="Code refusé">{error}</Callout> : null}
        <OtpInput value={code} onChange={setCode} />
      </Dialog>
      <Dialog
        open={stage === 'codes'}
        onClose={close}
        title="Codes de secours"
        description="Conservez-les en lieu sûr : chacun permet une connexion si vous perdez votre téléphone. Ils ne seront plus affichés."
        actions={<Button onClick={close}>J'ai conservé mes codes</Button>}
      >
        <CodeBlock label="Codes de secours">{recoveryCodes.join('\n')}</CodeBlock>
      </Dialog>
    </Card>
  )
}

/** Confirmation du mot de passe (POST /api/auth/user/confirm-password). */
function ConfirmPasswordDialog({ open, onClose, onConfirmed, description }: {
  open: boolean
  onClose: () => void
  onConfirmed: () => Promise<void> | void
  description: string
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    setError(null)
    setBusy(true)
    try {
      await api('/api/auth/user/confirm-password', { method: 'POST', body: { password } })
      setPassword('')
      await onConfirmed()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Confirmez votre mot de passe"
      description={description}
      actions={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={confirm} loading={busy} disabled={!password}>
            Continuer
          </Button>
        </>
      }
    >
      <Field label="Mot de passe" error={error ?? undefined}>
        <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
    </Dialog>
  )
}

function OtherDevicesCard() {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setError(null)
    setBusy(true)
    try {
      await api('/api/auth/logout-other-devices', { method: 'POST', body: { password } })
      toast.show({ tone: 'success', title: 'Autres sessions déconnectées' })
      setOpen(false)
      setPassword('')
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader title="Sessions" />
      <CardBody className="ks-stack" style={{ gap: 12 }}>
        <p className="ks-muted" style={{ margin: 0 }}>
          Vous pensez qu'un autre appareil est resté connecté ? Déconnectez toutes les sessions sauf celle-ci.
        </p>
        <div>
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Déconnecter les autres appareils
          </Button>
        </div>
      </CardBody>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Déconnecter les autres appareils"
        actions={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button onClick={submit} loading={busy} disabled={!password}>
              Déconnecter
            </Button>
          </>
        }
      >
        <Field label="Mot de passe" error={error ?? undefined}>
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
      </Dialog>
    </Card>
  )
}
