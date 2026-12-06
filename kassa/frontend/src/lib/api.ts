// Client HTTP de l'API Kassa. Session Sanctum SPA : cookie de session + jeton XSRF lu dans le cookie
// XSRF-TOKEN et renvoyé dans l'en-tête X-XSRF-TOKEN. Le backend reste la source de vérité :
// ce client ne calcule ni statut ni montant.

export type KassaMode = 'test' | 'live'

/** Mode démo (VITE_MOCK_API=true) : un faux serveur dans le navigateur répond à la place du backend. */
export const DEMO_MODE = import.meta.env.VITE_MOCK_API === 'true'

async function send(url: URL | string, init: RequestInit): Promise<Response> {
  if (DEMO_MODE) {
    const { mockFetch } = await import('@/mocks/server')
    return mockFetch(url, init)
  }
  return fetch(url, init)
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string | undefined
  /** Erreurs de validation par champ (422). */
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, code?: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }

  firstFieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }
}

const MODE_STORAGE_KEY = 'kassa.mode'

export function getMode(): KassaMode {
  try {
    return localStorage.getItem(MODE_STORAGE_KEY) === 'live' ? 'live' : 'test'
  } catch {
    return 'test'
  }
}

export function setMode(mode: KassaMode): void {
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode)
  } catch {
    // Préférence non persistée (navigation privée) : le mode test reste la valeur sûre.
  }
}

function readCookie(name: string): string | undefined {
  const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined
}

let csrfReady: Promise<void> | null = null

/** Obtient le cookie XSRF-TOKEN avant la première requête qui modifie l'état. */
function ensureCsrfCookie(): Promise<void> {
  if (DEMO_MODE || readCookie('XSRF-TOKEN')) return Promise.resolve()
  csrfReady ??= fetch('/sanctum/csrf-cookie', { credentials: 'include' }).then(() => undefined)
  return csrfReady
}

async function parseError(response: Response): Promise<ApiError> {
  let body: unknown = null
  try {
    body = await response.json()
  } catch {
    // Réponse non JSON (proxy, panne) : message générique ci-dessous.
  }
  const data = (body ?? {}) as {
    message?: string
    errors?: Record<string, string[]>
    error?: { message?: string; code?: string; errors?: Record<string, string[]> }
  }
  const message =
    data.error?.message ??
    data.message ??
    (response.status >= 500 ? 'Le service est momentanément indisponible. Réessayez dans un instant.' : 'La requête a échoué.')
  return new ApiError(response.status, message, data.error?.code, data.errors ?? data.error?.errors ?? {})
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | boolean | undefined | null>
  signal?: AbortSignal
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET'
  if (method !== 'GET') await ensureCsrfCookie()

  const url = new URL(path, window.location.origin)
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  }

  const headers: Record<string, string> = { Accept: 'application/json', 'X-Kassa-Mode': getMode() }
  const xsrf = readCookie('XSRF-TOKEN')
  if (xsrf) headers['X-XSRF-TOKEN'] = xsrf
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await send(url, {
    method,
    headers,
    credentials: 'include',
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  })

  if (response.status === 419) {
    // Jeton CSRF expiré : on le renouvelle une fois.
    csrfReady = null
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/'
    if (method !== 'GET' && !(options as { _retried?: boolean })._retried) {
      return api<T>(path, { ...options, _retried: true } as RequestOptions)
    }
  }
  if (!response.ok) throw await parseError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** URL de téléchargement (CSV) : même origine, cookie de session inclus par le navigateur. */
export function downloadUrl(path: string, query: RequestOptions['query'] = {}): string {
  const url = new URL(path, window.location.origin)
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  }
  return url.pathname + url.search
}
