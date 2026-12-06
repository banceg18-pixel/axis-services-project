import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { buttonClass } from '@/design-system'
import { DEMO_MODE, api } from '@/lib/api'
import { SESSION_QUERY_KEY } from '@/lib/session'

/** Fournisseurs de connexion activés côté serveur (le bouton Google n'apparaît que s'il est configuré). */
function useAuthProviders() {
  return useQuery({
    queryKey: ['auth-providers'],
    queryFn: async () => (await api<{ data: { google: boolean } }>('/api/auth/providers')).data,
    staleTime: Infinity,
    retry: false,
  })
}

// Logo « G » officiel, à utiliser tel quel pour un bouton de connexion Google.
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  )
}

/**
 * « Continuer avec Google » suivi d'un séparateur « ou ». Navigation plein écran vers le backend,
 * qui redirige vers Google puis revient sur l'application. Inactif si Google n'est pas configuré.
 */
export function GoogleSignIn({ label = 'Continuer avec Google' }: { label?: string }) {
  const { data } = useAuthProviders()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const className = `${buttonClass({ variant: 'secondary', size: 'lg', block: true })} ks-btn--google`

  // Mode démo : connexion Google simulée (compte « Utilisateur Google »), sans redirection externe.
  const demoSignIn = async () => {
    setBusy(true)
    try {
      const { redirect } = await api<{ redirect: string }>('/api/demo/google', { method: 'POST' })
      await queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
      navigate(redirect, { replace: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {DEMO_MODE ? (
        <button type="button" className={className} onClick={demoSignIn} disabled={busy}>
          <GoogleMark />
          {label}
        </button>
      ) : data?.google ? (
        <a href="/auth/google/redirect" className={className}>
          <GoogleMark />
          {label}
        </a>
      ) : (
        // Tant que GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET ne sont pas renseignés côté serveur, le bouton reste inactif.
        <button type="button" className={className} disabled title="Connexion Google non configurée sur ce serveur">
          <GoogleMark />
          {label}
        </button>
      )}
      <div className="ks-auth__or">ou avec votre e-mail</div>
    </>
  )
}

/** Message affiché au retour de Google lorsque la connexion n'a pas abouti (?oauth=…). */
// eslint-disable-next-line react-refresh/only-export-components -- utilitaire lié au bouton Google.
export function oauthErrorMessage(code: string | null): string | null {
  switch (code) {
    case 'cancelled':
      return 'La connexion avec Google a été annulée.'
    case 'unverified':
      return "Google n'a pas confirmé cette adresse e-mail. Utilisez une adresse vérifiée ou votre mot de passe."
    case 'unavailable':
      return "La connexion avec Google n'est pas disponible pour le moment."
    case 'error':
      return 'La connexion avec Google a échoué. Réessayez.'
    default:
      return null
  }
}
