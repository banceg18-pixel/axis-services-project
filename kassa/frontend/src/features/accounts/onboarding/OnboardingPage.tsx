import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CircleCheck } from 'lucide-react'
import {
  Badge,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  NonCustodialCallout,
  PageHeader,
  Skeleton,
  Stepper,
  buttonClass,
  useToast,
} from '@/design-system'
import { errorMessage } from '../forms'
import { useCompleteOnboarding, useOnboarding, useWallets, type OnboardingStepKey } from '../api'
import { BusinessForm, NotificationPreferencesForm } from '../settings/BusinessForms'
import { AddWalletForm } from '../wallets/AddWalletForm'
import { WalletVerification } from '../wallets/WalletVerification'

export const ONBOARDING_STEPS: Array<{ key: OnboardingStepKey; label: string; title: string }> = [
  { key: 'profile', label: 'Profil', title: 'Profil professionnel' },
  { key: 'billing', label: 'Facturation', title: 'Informations de facturation' },
  { key: 'wallet', label: 'Portefeuille', title: 'Adresse de réception' },
  { key: 'wallet_verification', label: 'Vérification', title: "Vérification de l'adresse" },
  { key: 'notifications', label: 'Notifications', title: 'Notifications' },
  { key: 'first_payment_request', label: 'Première demande', title: 'Première demande de paiement' },
  { key: 'api_guide', label: 'API', title: "Guide d'intégration" },
]

export function OnboardingPage() {
  const onboarding = useOnboarding()
  const complete = useCompleteOnboarding()
  const navigate = useNavigate()
  const toast = useToast()
  const [chosen, setChosen] = useState<number | null>(null)

  if (onboarding.isLoading) {
    return (
      <>
        <PageHeader title="Configurer votre espace" />
        <Skeleton height={320} />
      </>
    )
  }
  if (onboarding.isError || !onboarding.data) {
    return (
      <>
        <PageHeader title="Configurer votre espace" />
        <Card>
          <ErrorState description={errorMessage(onboarding.error)} onRetry={() => void onboarding.refetch()} />
        </Card>
      </>
    )
  }

  const state = onboarding.data
  const done = (key: OnboardingStepKey) => state.steps.find((s) => s.key === key)?.done ?? false
  const required = (key: OnboardingStepKey) => state.steps.find((s) => s.key === key)?.required ?? false
  const firstPending = ONBOARDING_STEPS.findIndex((s) => !done(s.key))
  const current = chosen ?? (firstPending === -1 ? ONBOARDING_STEPS.length - 1 : firstPending)
  const step = ONBOARDING_STEPS[current] ?? ONBOARDING_STEPS[0]!
  const requiredDone = state.steps.filter((s) => s.required).every((s) => s.done)
  const next = () => setChosen(Math.min(current + 1, ONBOARDING_STEPS.length - 1))

  const finish = async () => {
    try {
      await complete.mutateAsync()
      toast.show({ tone: 'success', title: 'Configuration terminée' })
      navigate('/app')
    } catch (e) {
      toast.show({ tone: 'danger', title: 'Configuration incomplète', description: errorMessage(e) })
    }
  }

  return (
    <>
      <PageHeader
        crumb="Bienvenue"
        title="Configurer votre espace"
        description="Quelques étapes pour recevoir vos premiers paiements USDT."
      />
      {state.completed_at ? (
        <Callout tone="info" title="Configuration terminée">
          Vous pouvez revenir sur chaque étape à tout moment.
        </Callout>
      ) : null}
      <Stepper steps={ONBOARDING_STEPS.map((s) => ({ label: s.label }))} current={current} />
      <div className="ks-row" role="list" aria-label="Étapes de configuration">
        {ONBOARDING_STEPS.map((s, index) => (
          <button
            key={s.key}
            type="button"
            role="listitem"
            className={buttonClass({ variant: index === current ? 'secondary' : 'ghost', size: 'sm' })}
            onClick={() => setChosen(index)}
            aria-current={index === current ? 'step' : undefined}
          >
            {done(s.key) ? <CircleCheck size={14} aria-label="terminée" /> : null}
            {s.label}
            {!required(s.key) ? <span className="ks-muted">(facultatif)</span> : null}
          </button>
        ))}
      </div>
      <Card>
        <CardHeader
          title={step.title}
          actions={done(step.key) ? <Badge tone="success">Terminée</Badge> : required(step.key) ? <Badge tone="warning">À faire</Badge> : <Badge>Facultatif</Badge>}
        />
        <CardBody className="ks-stack">
          <StepContent stepKey={step.key} onDone={next} />
        </CardBody>
      </Card>
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <Button variant="ghost" onClick={() => setChosen(Math.max(current - 1, 0))} disabled={current === 0}>
          Étape précédente
        </Button>
        <div className="ks-row">
          {current < ONBOARDING_STEPS.length - 1 ? (
            <Button variant="secondary" onClick={next}>
              Étape suivante
            </Button>
          ) : null}
          <Button onClick={finish} loading={complete.isPending} disabled={!requiredDone}>
            Terminer la configuration
          </Button>
        </div>
      </div>
      {!requiredDone ? (
        <p className="ks-small ks-muted" style={{ margin: 0 }}>
          Profil, facturation, adresse principale et vérification de l'adresse sont nécessaires pour terminer.
        </p>
      ) : null}
    </>
  )
}

function StepContent({ stepKey, onDone }: { stepKey: OnboardingStepKey; onDone: () => void }) {
  switch (stepKey) {
    case 'profile':
      return <BusinessForm section="profile" onSaved={onDone} submitLabel="Enregistrer et continuer" />
    case 'billing':
      return (
        <>
          <p className="ks-small ks-muted" style={{ margin: 0 }}>
            Ces informations figurent sur les factures de commissions que Kassa vous adresse.
          </p>
          <BusinessForm section="billing" onSaved={onDone} submitLabel="Enregistrer et continuer" />
        </>
      )
    case 'wallet':
      return <WalletStep onDone={onDone} />
    case 'wallet_verification':
      return <VerificationStep onDone={onDone} />
    case 'notifications':
      return <NotificationPreferencesForm onSaved={onDone} />
    case 'first_payment_request':
      return (
        <div className="ks-stack" style={{ gap: 10 }}>
          <p style={{ margin: 0 }}>
            Créez une demande en mode test pour découvrir la page de paiement et simuler un paiement, sans fonds réels.
          </p>
          <div>
            <Link to="/app/payment-requests" className={buttonClass({ variant: 'primary' })}>
              Créer une demande de paiement
            </Link>
          </div>
        </div>
      )
    case 'api_guide':
      return (
        <div className="ks-stack" style={{ gap: 10 }}>
          <p style={{ margin: 0 }}>
            Intégrez Kassa à votre site : clés API, idempotence et webhooks signés.
          </p>
          <div className="ks-row">
            <Link to="/app/developers" className={buttonClass({ variant: 'primary' })}>
              Créer une clé API
            </Link>
            <Link to="/developers" className={buttonClass({ variant: 'secondary' })}>
              Lire la documentation
            </Link>
          </div>
        </div>
      )
  }
}

function WalletStep({ onDone }: { onDone: () => void }) {
  const wallets = useWallets()
  const primary = wallets.data?.find((w) => w.is_primary)
  if (wallets.isLoading) return <Skeleton height={120} />
  if (primary) {
    return (
      <div className="ks-stack" style={{ gap: 10 }}>
        <Callout tone="info" title="Adresse principale enregistrée">
          <span className="ks-mono">{primary.address}</span>
        </Callout>
        <div>
          <Button onClick={onDone}>Continuer</Button>
        </div>
      </div>
    )
  }
  return (
    <>
      <NonCustodialCallout />
      <AddWalletForm onAdded={onDone} />
    </>
  )
}

function VerificationStep({ onDone }: { onDone: () => void }) {
  const wallets = useWallets()
  const primary = wallets.data?.find((w) => w.is_primary)
  if (wallets.isLoading) return <Skeleton height={120} />
  if (!primary) {
    return <Callout tone="warning" title="Aucune adresse principale">Ajoutez d'abord votre adresse de réception.</Callout>
  }
  return (
    <>
      <p className="ks-small" style={{ margin: 0 }}>
        Adresse : <span className="ks-mono">{primary.address}</span>
      </p>
      <WalletVerification wallet={primary} onVerified={onDone} />
    </>
  )
}
