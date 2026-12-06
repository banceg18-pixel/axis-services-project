// Mode démo : faux serveur qui répond aux appels /api/* du frontend, sans backend.
// Les réponses reprennent exactement les formats de l'API Laravel (voir src/features/*/api.ts).

import { db, save, type Mode, type MockDb, type MockUser } from './db'

export interface MockRequest {
  method: string
  path: string
  query: URLSearchParams
  body: Record<string, unknown>
  mode: Mode
  params: Record<string, string>
  db: MockDb
}

type Handler = (req: MockRequest) => unknown

interface Route {
  method: string
  pattern: RegExp
  keys: string[]
  handler: Handler
}

const routes: Route[] = []

/** Déclare une route : `/api/dashboard/wallets/:id` → params.id. */
export function route(method: string, path: string, handler: Handler): void {
  const keys: string[] = []
  const pattern = new RegExp(
    '^' + path.replace(/:([a-z_]+)/g, (_, key: string) => (keys.push(key), '([^/]+)')) + '/?$',
  )
  routes.push({ method, pattern, keys, handler })
}

/** Erreur HTTP au format de l'API : {"error": {"type","code","message"}, "errors"?}. */
export class MockHttpError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]> | undefined
  readonly code: string | undefined

  constructor(status: number, message: string, errors?: Record<string, string[]>, code?: string) {
    super(message)
    this.status = status
    this.errors = errors
    this.code = code
  }
}

export const fail = (status: number, message: string, code?: string) => {
  throw new MockHttpError(status, message, undefined, code)
}

export const invalid = (field: string, message: string): never => {
  throw new MockHttpError(422, message, { [field]: [message] }, 'validation_failed')
}

export const notFound = (): never => fail(404, 'Ressource introuvable.', 'not_found') as never

/** Réponse sans corps (204). */
export const NO_CONTENT = Symbol('no-content')

export function currentUser(req: MockRequest): MockUser {
  const user = req.db.users.find((u) => u.id === req.db.session_user_id)
  if (!user) throw new MockHttpError(401, 'Non authentifié.', undefined, 'unauthenticated')
  return user
}

export function currentBusinessId(req: MockRequest): string {
  const user = currentUser(req)
  if (!user.business_id) fail(403, 'Aucune entreprise associée à ce compte.', 'forbidden')
  return user.business_id as string
}

export function requireStaff(req: MockRequest): MockUser {
  const user = currentUser(req)
  if (!user.is_staff) fail(403, 'Accès réservé à l’administration.', 'forbidden')
  return user
}

/** Pagination au format Laravel : { data, meta: { current_page, last_page, per_page, total } }. */
export function paginate<T>(items: T[], query: URLSearchParams, perPageDefault = 20, extraMeta: Record<string, unknown> = {}) {
  const perPage = Math.max(1, Number(query.get('per_page')) || perPageDefault)
  const total = items.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const page = Math.min(Math.max(1, Number(query.get('page')) || 1), lastPage)
  return {
    data: items.slice((page - 1) * perPage, page * perPage),
    meta: { current_page: page, last_page: lastPage, per_page: perPage, total, ...extraMeta },
  }
}

export const byNewest = <T extends { created_at: string | null }>(a: T, b: T) => (b.created_at ?? '').localeCompare(a.created_at ?? '')

let registered = false

async function ensureRoutes() {
  if (registered) return
  registered = true
  const [auth, merchant, admin] = await Promise.all([import('./auth'), import('./merchant'), import('./admin')])
  auth.register()
  merchant.register()
  admin.register()
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

/** Remplace `fetch` en mode démo pour les chemins /api/* et /sanctum/*. */
export async function mockFetch(input: string | URL, init: RequestInit = {}): Promise<Response> {
  await ensureRoutes()
  const url = new URL(String(input), window.location.origin)
  const method = (init.method ?? 'GET').toUpperCase()
  if (url.pathname.startsWith('/sanctum/')) return new Response(null, { status: 204 })

  // Petite latence pour que les états de chargement restent visibles, comme en vrai.
  await new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 180))

  const headers = new Headers(init.headers)
  let body: Record<string, unknown> = {}
  if (typeof init.body === 'string' && init.body) {
    try {
      body = JSON.parse(init.body) as Record<string, unknown>
    } catch {
      body = {}
    }
  }

  for (const r of routes) {
    if (r.method !== method) continue
    const match = r.pattern.exec(url.pathname)
    if (!match) continue
    const params: Record<string, string> = {}
    r.keys.forEach((key, i) => (params[key] = decodeURIComponent(match[i + 1] ?? '')))
    const req: MockRequest = {
      method,
      path: url.pathname,
      query: url.searchParams,
      body,
      mode: headers.get('X-Kassa-Mode') === 'live' ? 'live' : 'test',
      params,
      db: db(),
    }
    try {
      const result = r.handler(req)
      save()
      if (result === NO_CONTENT) return new Response(null, { status: 204 })
      return json(method === 'POST' && isCreated(result) ? 201 : 200, result ?? {})
    } catch (error) {
      if (error instanceof MockHttpError) {
        return json(error.status, {
          message: error.message,
          errors: error.errors,
          error: { type: error.status === 422 ? 'invalid_request_error' : 'api_error', code: error.code, message: error.message, errors: error.errors },
        })
      }
      console.error('[démo] erreur du faux serveur', error)
      return json(500, { error: { type: 'api_error', code: 'server_error', message: 'Erreur interne du mode démo.' } })
    }
  }

  return json(404, { error: { type: 'invalid_request_error', code: 'not_found', message: `Route non simulée en mode démo : ${method} ${url.pathname}` } })
}

const CREATED = Symbol('created')
/** Marque une réponse comme « 201 Created ». */
export function created<T extends object>(body: T): T {
  Object.defineProperty(body, CREATED, { value: true, enumerable: false })
  return body
}
function isCreated(result: unknown): boolean {
  return typeof result === 'object' && result !== null && CREATED in result
}
