import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { SESSION_QUERY_KEY, type Business } from '@/lib/session'

// Formats exacts : backend/app/Http/Resources/Account/* et app/Http/Controllers/Account/*.

export interface WalletAddress {
  id: string
  network: string
  address: string
  label: string
  is_primary: boolean
  verification: {
    status: 'unverified' | 'pending' | 'verified' | 'failed'
    method: 'signature' | 'micro_transfer' | null
    expires_at: string | null
    verified_at: string | null
  }
  usable_from: string | null
  archived_at: string | null
  created_at: string | null
}

export interface WalletHistory {
  payment_requests_count: number
  first_used_at: string | null
  last_used_at: string | null
  recent: Array<{ id: string; reference: string; mode: string; status: string; amount_requested_units: string; created_at: string | null }>
}

export interface SignatureChallenge {
  message: string
  expires_at: string
}

export interface TransferChallenge {
  to_address: string
  amount_sun: string
  amount_trx: string
  expires_at: string
}

export type OnboardingStepKey =
  | 'profile'
  | 'billing'
  | 'wallet'
  | 'wallet_verification'
  | 'notifications'
  | 'first_payment_request'
  | 'api_guide'

export interface OnboardingState {
  completed_at: string | null
  steps: Array<{ key: OnboardingStepKey; done: boolean; required: boolean }>
}

export type NotificationPreferences = Record<string, boolean>

export type BusinessInput = Partial<
  Pick<Business, 'name' | 'website' | 'legal_name' | 'country' | 'billing_address' | 'billing_email'>
>

export const accountKeys = {
  business: ['accounts', 'business'] as const,
  onboarding: ['accounts', 'onboarding'] as const,
  wallets: ['accounts', 'wallets'] as const,
  walletHistory: (id: string) => ['accounts', 'wallets', id, 'history'] as const,
  preferences: ['accounts', 'notification-preferences'] as const,
}

export function useBusiness() {
  return useQuery({
    queryKey: accountKeys.business,
    queryFn: async () => (await api<{ data: Business }>('/api/dashboard/business')).data,
  })
}

export function useUpdateBusiness() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: BusinessInput) =>
      (await api<{ data: Business }>('/api/dashboard/business', { method: 'PUT', body: input })).data,
    onSuccess: (business) => {
      client.setQueryData(accountKeys.business, business)
      void client.invalidateQueries({ queryKey: accountKeys.onboarding })
      void client.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
    },
  })
}

export function useOnboarding() {
  return useQuery({
    queryKey: accountKeys.onboarding,
    queryFn: async () => (await api<{ data: OnboardingState }>('/api/dashboard/business/onboarding')).data,
  })
}

export function useCompleteOnboarding() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async () =>
      (await api<{ data: OnboardingState }>('/api/dashboard/business/onboarding/complete', { method: 'POST' })).data,
    onSuccess: (state) => {
      client.setQueryData(accountKeys.onboarding, state)
      void client.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
    },
  })
}

export function useWallets() {
  return useQuery({
    queryKey: accountKeys.wallets,
    queryFn: async () => (await api<{ data: WalletAddress[] }>('/api/dashboard/wallets')).data,
  })
}

export function useWalletHistory(id: string | null) {
  return useQuery({
    queryKey: accountKeys.walletHistory(id ?? ''),
    queryFn: async () => (await api<{ data: WalletHistory }>(`/api/dashboard/wallets/${id}/history`)).data,
    enabled: id !== null,
  })
}

/** Toute modification d'adresse rafraîchit la liste et l'état de l'onboarding. */
function useWalletMutation<I, O>(fn: (input: I) => Promise<O>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: accountKeys.wallets })
      void client.invalidateQueries({ queryKey: accountKeys.onboarding })
    },
  })
}

export function useAddWallet() {
  return useWalletMutation(async (input: { address: string; label: string }) =>
    (await api<{ data: WalletAddress }>('/api/dashboard/wallets', { method: 'POST', body: input })).data,
  )
}

export function useRenameWallet() {
  return useWalletMutation(({ id, label }: { id: string; label: string }) =>
    api(`/api/dashboard/wallets/${id}`, { method: 'PATCH', body: { label } }),
  )
}

export function useMakePrimary() {
  return useWalletMutation(({ id, password }: { id: string; password: string }) =>
    api(`/api/dashboard/wallets/${id}/primary`, { method: 'POST', body: { password } }),
  )
}

export function useArchiveWallet() {
  return useWalletMutation((id: string) => api(`/api/dashboard/wallets/${id}`, { method: 'DELETE' }))
}

export function useVerifySignature() {
  return useWalletMutation(({ id, signature }: { id: string; signature: string }) =>
    api(`/api/dashboard/wallets/${id}/verification/signature`, { method: 'POST', body: { signature } }),
  )
}

export function useVerifyTransfer() {
  return useWalletMutation(({ id, tx_hash }: { id: string; tx_hash: string }) =>
    api(`/api/dashboard/wallets/${id}/verification/transfer`, { method: 'POST', body: { tx_hash } }),
  )
}

export async function requestSignatureChallenge(id: string): Promise<SignatureChallenge> {
  return (await api<{ data: SignatureChallenge }>(`/api/dashboard/wallets/${id}/verification/signature/challenge`, { method: 'POST' })).data
}

export async function requestTransferChallenge(id: string): Promise<TransferChallenge> {
  return (await api<{ data: TransferChallenge }>(`/api/dashboard/wallets/${id}/verification/transfer/challenge`, { method: 'POST' })).data
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: accountKeys.preferences,
    queryFn: async () => (await api<{ data: NotificationPreferences }>('/api/auth/notification-preferences')).data,
  })
}

export function useUpdateNotificationPreferences() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (prefs: NotificationPreferences) =>
      (await api<{ data: NotificationPreferences }>('/api/auth/notification-preferences', { method: 'PUT', body: prefs })).data,
    onSuccess: (prefs) => {
      client.setQueryData(accountKeys.preferences, prefs)
      void client.invalidateQueries({ queryKey: accountKeys.onboarding })
    },
  })
}

export const NOTIFICATION_LABELS: Record<string, { label: string; description: string }> = {
  payment_confirmed: { label: 'Paiement confirmé', description: 'Un e-mail quand un paiement est confirmé sur la blockchain.' },
  payment_review_required: {
    label: 'Vérification manuelle requise',
    description: 'Quand un paiement ne peut pas être rattaché automatiquement.',
  },
  invoice_issued: { label: 'Facture émise', description: 'Quand une facture de commissions est émise.' },
  invoice_due: { label: 'Échéance de facture', description: 'Rappels avant et après la date d\'échéance.' },
  weekly_summary: { label: 'Résumé hebdomadaire', description: 'Un récapitulatif de votre activité chaque semaine.' },
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}
