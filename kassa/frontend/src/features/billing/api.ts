import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, getMode } from '@/lib/api'
import type { FeeEntry, FeeSummary, Invoice, Paginated, Settlement, SettlementInstructions } from './types'

// Les clés de cache incluent le mode : les données test et production ne se mélangent jamais.
const key = (...parts: unknown[]) => ['billing', getMode(), ...parts]

export function useFeeSummary() {
  return useQuery({
    queryKey: key('summary'),
    queryFn: () => api<{ data: FeeSummary }>('/api/dashboard/fees/summary').then((r) => r.data),
  })
}

export function useFeeEntries(page: number, type: string) {
  return useQuery({
    queryKey: key('entries', page, type),
    queryFn: () =>
      api<Paginated<FeeEntry>>('/api/dashboard/fees/entries', { query: { page, type: type === 'all' ? undefined : type } }),
    placeholderData: keepPreviousData,
  })
}

export function useInvoices(page: number, status: string) {
  return useQuery({
    queryKey: key('invoices', page, status),
    queryFn: () =>
      api<Paginated<Invoice>>('/api/dashboard/invoices', { query: { page, status: status === 'all' ? undefined : status } }),
    placeholderData: keepPreviousData,
  })
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: key('invoice', id),
    queryFn: () => api<{ data: Invoice }>(`/api/dashboard/invoices/${encodeURIComponent(id)}`).then((r) => r.data),
  })
}

export function useSettlementInstructions() {
  return useQuery({
    queryKey: key('instructions'),
    queryFn: () => api<{ data: SettlementInstructions }>('/api/dashboard/settlements/instructions').then((r) => r.data),
  })
}

export function useSettlements() {
  return useQuery({
    queryKey: key('settlements'),
    queryFn: () => api<Paginated<Settlement>>('/api/dashboard/settlements'),
    // Un règlement en cours de vérification change de statut côté serveur : on rafraîchit.
    refetchInterval: (query) =>
      query.state.data?.data.some((s) => s.status === 'submitted' || s.status === 'verifying') ? 15_000 : false,
  })
}

export function useSubmitSettlement() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (txHash: string) =>
      api<{ data: Settlement }>('/api/dashboard/settlements', { method: 'POST', body: { tx_hash: txHash } }).then((r) => r.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ['billing'] }),
  })
}
