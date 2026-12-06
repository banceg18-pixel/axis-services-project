import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from './api'

/** Entreprise telle que renvoyée par BusinessResource (backend/app/Http/Resources/Account). */
export interface Business {
  id: string
  name: string
  website: string | null
  legal_name: string | null
  country: string | null
  billing_address: string | null
  billing_email: string | null
  status: 'active' | 'suspended' | 'closed' | string
  suspended_reason?: string | null
  onboarding_completed_at: string | null
  created_at: string | null
}

/** Contenu de `data` dans la réponse de GET /api/auth/me (MeController::show). */
export interface Session {
  user: {
    id: string
    name: string
    email: string
    email_verified: boolean
    two_factor_enabled: boolean
    is_staff: boolean
    admin_role: string | null
    admin_permissions: string[]
    requires_two_factor_setup: boolean
  }
  business: Business | null
  membership_role: string | null
}

export const SESSION_QUERY_KEY = ['session'] as const

/** Session courante ; `null` si l'utilisateur n'est pas connecté (401). */
export function useSession() {
  return useQuery({
    queryKey: SESSION_QUERY_KEY,
    queryFn: async (): Promise<Session | null> => {
      try {
        return (await api<{ data: Session }>('/api/auth/me')).data
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: 60_000,
  })
}

export function useInvalidateSession() {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
}

/** Déconnexion : la session est effacée du cache avant toute redirection. */
export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<void>('/api/auth/logout', { method: 'POST' }),
    onSettled: () => {
      client.setQueryData(SESSION_QUERY_KEY, null)
      client.removeQueries({ predicate: (q) => q.queryKey[0] !== SESSION_QUERY_KEY[0] })
    },
  })
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || '?'
}
