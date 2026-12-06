import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type {
  ApiKey,
  ApiKeyWithSecret,
  ApiRequestLog,
  KeyMode,
  NotificationPage,
  WebhookDelivery,
  WebhookEndpoint,
} from './types'

const KEYS = ['developer', 'api-keys'] as const
const HOOKS = ['developer', 'webhooks'] as const
const NOTIFS = ['developer', 'notifications'] as const

export function useApiKeys() {
  return useQuery({ queryKey: KEYS, queryFn: () => api<{ data: ApiKey[] }>('/api/dashboard/api-keys').then((r) => r.data) })
}

export function useCreateApiKey() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { name: string; mode: KeyMode; scopes: string[]; password?: string }) =>
      api<ApiKeyWithSecret>('/api/dashboard/api-keys', { method: 'POST', body }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEYS }),
  })
}

export function useRollApiKey() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, immediately }: { id: string; immediately: boolean }) =>
      api<ApiKeyWithSecret>(`/api/dashboard/api-keys/${encodeURIComponent(id)}/roll`, { method: 'POST', body: { immediately } }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEYS }),
  })
}

export function useRevokeApiKey() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<{ data: ApiKey }>(`/api/dashboard/api-keys/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEYS }),
  })
}

export function useApiKeyLogs(id: string | null) {
  return useQuery({
    queryKey: [...KEYS, 'logs', id],
    queryFn: () => api<{ data: ApiRequestLog[] }>(`/api/dashboard/api-keys/${encodeURIComponent(id ?? '')}/logs`).then((r) => r.data),
    enabled: id !== null,
  })
}

export function useWebhookEndpoints() {
  return useQuery({
    queryKey: HOOKS,
    queryFn: () => api<{ data: WebhookEndpoint[] }>('/api/dashboard/webhook-endpoints').then((r) => r.data),
  })
}

export function useCreateWebhookEndpoint() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { url: string; events: string[]; mode: KeyMode }) =>
      api<{ data: WebhookEndpoint; secret: string }>('/api/dashboard/webhook-endpoints', { method: 'POST', body }),
    onSuccess: () => client.invalidateQueries({ queryKey: HOOKS }),
  })
}

function useEndpointAction<T>(path: (id: string) => string, method: 'POST' | 'DELETE' = 'POST') {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<T>(path(encodeURIComponent(id)), { method }),
    onSuccess: () => client.invalidateQueries({ queryKey: HOOKS }),
  })
}

export const useRotateWebhookSecret = () =>
  useEndpointAction<{ secret: string }>((id) => `/api/dashboard/webhook-endpoints/${id}/rotate-secret`)
export const useEnableWebhookEndpoint = () => useEndpointAction<unknown>((id) => `/api/dashboard/webhook-endpoints/${id}/enable`)
export const useTestWebhookEndpoint = () => useEndpointAction<unknown>((id) => `/api/dashboard/webhook-endpoints/${id}/test`)
export const useDeleteWebhookEndpoint = () => useEndpointAction<unknown>((id) => `/api/dashboard/webhook-endpoints/${id}`, 'DELETE')

export function useWebhookDeliveries(id: string | null) {
  return useQuery({
    queryKey: [...HOOKS, 'deliveries', id],
    queryFn: () =>
      api<{ data: WebhookDelivery[] }>(`/api/dashboard/webhook-endpoints/${encodeURIComponent(id ?? '')}/deliveries`).then((r) => r.data),
    enabled: id !== null,
  })
}

export function useRetryDelivery() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<unknown>(`/api/dashboard/webhook-deliveries/${encodeURIComponent(id)}/retry`, { method: 'POST' }),
    onSuccess: () => client.invalidateQueries({ queryKey: HOOKS }),
  })
}

export function useNotifications(page: number) {
  return useQuery({
    queryKey: [...NOTIFS, page],
    queryFn: () => api<NotificationPage>('/api/dashboard/notifications', { query: { page } }),
  })
}

export function useMarkNotificationRead() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<unknown>(`/api/dashboard/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
    onSuccess: () => client.invalidateQueries({ queryKey: NOTIFS }),
  })
}

export function useMarkAllNotificationsRead() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<unknown>('/api/dashboard/notifications/read-all', { method: 'POST' }),
    onSuccess: () => client.invalidateQueries({ queryKey: NOTIFS }),
  })
}
