import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { vi } from 'vitest'
import { ToastProvider } from '@/design-system'

/** Rend un écran avec cache de requêtes (sans retry), toasts et routeur mémoire. */
export function renderWithProviders(ui: ReactElement, { path = '/', routes }: { path?: string; routes?: RouteObject[] } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const router = createMemoryRouter(routes ?? [{ path: '*', element: ui }], { initialEntries: [path] })
  return {
    queryClient,
    router,
    ...render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </QueryClientProvider>,
    ),
  }
}

type Handler = (url: URL, init: RequestInit) => { status?: number; body?: unknown } | undefined

/**
 * Remplace fetch par des réponses JSON définies par méthode + chemin, ex. { 'GET /api/auth/me': () => ({ body: … }) }.
 * Une requête non prévue échoue le test (404) pour ne jamais masquer un appel inattendu.
 */
export function mockApi(routes: Record<string, Handler>) {
  const calls: Array<{ method: string; path: string; body: unknown }> = []
  const fetchMock = vi.fn(async (input: URL | string, init: RequestInit = {}) => {
    const url = new URL(String(input), 'http://localhost')
    const method = (init.method ?? 'GET').toUpperCase()
    calls.push({ method, path: url.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined })
    if (url.pathname === '/sanctum/csrf-cookie') return new Response(null, { status: 204 })
    const result = routes[`${method} ${url.pathname}`]?.(url, init)
    if (!result) return new Response(JSON.stringify({ message: `Non simulé : ${method} ${url.pathname}` }), { status: 404 })
    return new Response(result.body === undefined ? null : JSON.stringify(result.body), {
      status: result.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, calls }
}
