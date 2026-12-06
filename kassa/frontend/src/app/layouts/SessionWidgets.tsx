import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { Avatar, Button, Callout, useToast } from '@/design-system'
import { api, getMode, setMode, type KassaMode } from '@/lib/api'
import { initials, useLogout, type Session } from '@/lib/session'

/** Encart entreprise de la barre latérale (ks-store de la référence). */
export function BusinessCard({ session }: { session: Session }) {
  const business = session.business
  if (!business) return null
  return (
    <div className="ks-store">
      <Avatar initials={initials(business.name)} tone="accent" />
      <span style={{ flex: 1, minWidth: 0 }}>
        {business.name}
        <small>{business.status === 'suspended' ? 'Compte suspendu' : (business.website ?? 'Espace commerçant')}</small>
      </span>
    </div>
  )
}

/**
 * Choix du mode : test (simulations, aucun fonds réel) ou production.
 * Toutes les données en cache sont rechargées au changement ; la production exige un e-mail vérifié.
 */
export function ModeSwitch({ session }: { session: Session }) {
  const queryClient = useQueryClient()
  const [mode, setLocalMode] = useState<KassaMode>(getMode)
  const canLive = session.user.email_verified
  const effective: KassaMode = canLive ? mode : 'test'

  const change = (next: KassaMode) => {
    if (next === effective) return
    setMode(next)
    setLocalMode(next)
    void queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
  }

  return (
    <div className="ks-stack" style={{ gap: 6, margin: '0 0 var(--space-3)' }}>
      <div className="ks-tabs" role="radiogroup" aria-label="Mode des données">
        {(['test', 'live'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={effective === value}
            className={effective === value ? 'is-active' : undefined}
            disabled={value === 'live' && !canLive}
            onClick={() => change(value)}
          >
            {value === 'test' ? 'Test' : 'Production'}
          </button>
        ))}
      </div>
      {!canLive ? (
        <span className="ks-small ks-muted">La production est disponible une fois votre adresse e-mail vérifiée.</span>
      ) : effective === 'test' ? (
        <span className="ks-small ks-muted">Mode test : paiements simulés, aucun fonds réel.</span>
      ) : null}
    </div>
  )
}

/** Profil et déconnexion en pied de barre latérale. */
export function ProfileFooter({ session }: { session: Session }) {
  const logout = useLogout()
  const navigate = useNavigate()
  const toast = useToast()

  const signOut = async () => {
    try {
      await logout.mutateAsync()
    } catch {
      // La session locale est effacée quoi qu'il arrive (onSettled) ; le serveur l'expirera de lui-même.
      toast.show({ tone: 'info', title: 'Déconnexion locale effectuée' })
    }
    navigate('/login', { replace: true })
  }

  return (
    <div className="ks-row" style={{ padding: 12, borderTop: '1px solid var(--line)', marginTop: 8, flexWrap: 'nowrap' }}>
      <Avatar initials={initials(session.user.name)} />
      <span className="ks-small" style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
        <b>{session.user.name}</b>
        <br />
        <span className="ks-muted">{session.user.email}</span>
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={signOut}
        loading={logout.isPending}
        aria-label="Se déconnecter"
        icon={<LogOut size={16} aria-hidden="true" />}
      />
    </div>
  )
}

/** Bandeau de vérification d'e-mail avec renvoi du lien. */
export function EmailVerificationBanner() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const resend = async () => {
    setBusy(true)
    try {
      const result = await api<{ message: string }>('/api/auth/email/verification-notification', { method: 'POST' })
      toast.show({ tone: 'success', title: result.message })
    } catch (e) {
      toast.show({ tone: 'danger', title: 'Envoi impossible', description: e instanceof Error ? e.message : undefined })
    } finally {
      setBusy(false)
    }
  }
  return (
    <Callout tone="warning" title="Vérifiez votre adresse e-mail">
      <span>Un lien vous a été envoyé. La vérification est nécessaire pour utiliser le mode production.</span>
      <div style={{ marginTop: 8 }}>
        <Button size="sm" variant="secondary" onClick={resend} loading={busy}>
          Renvoyer le lien
        </Button>
      </div>
    </Callout>
  )
}

export function SessionErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <Callout tone="danger" title="Impossible de vérifier votre session">
      <span>Le service ne répond pas. Les données de cette page ne peuvent pas être chargées pour le moment.</span>
      <div style={{ marginTop: 8 }}>
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Réessayer
        </Button>
      </div>
    </Callout>
  )
}

export function OnboardingBanner() {
  return (
    <Callout tone="info" title="Terminez la configuration de votre espace">
      <span>Associez et vérifiez votre adresse de réception pour recevoir vos premiers paiements.</span>{' '}
      <Link to="/app/onboarding">Reprendre la configuration</Link>
    </Callout>
  )
}
