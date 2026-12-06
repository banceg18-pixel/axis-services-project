import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from './api'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('api', () => {
  beforeEach(() => {
    document.cookie = 'XSRF-TOKEN=jeton%3D; path=/'
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/'
  })

  it('envoie le cookie, le jeton XSRF décodé et le mode', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    await api('/api/dashboard/business', { method: 'PUT', body: { name: 'A' } })

    const [, init] = fetchMock.mock.calls[0] as [URL, RequestInit]
    expect(init.credentials).toBe('include')
    expect(init.headers).toMatchObject({ 'X-XSRF-TOKEN': 'jeton=', 'X-Kassa-Mode': 'test' })
  })

  it('expose les erreurs de validation par champ', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(422, { message: 'Données invalides', errors: { email: ['Déjà utilisé'] } })),
    )

    const error = await api('/api/x', { method: 'POST', body: {} }).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(422)
    expect((error as ApiError).firstFieldError('email')).toBe('Déjà utilisé')
  })

  it('lit le format d\'erreur Kassa', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(409, { error: { code: 'provider_not_configured', message: 'Non configuré' } })),
    )

    const error = (await api('/api/x').catch((e: unknown) => e)) as ApiError
    expect(error.code).toBe('provider_not_configured')
    expect(error.message).toBe('Non configuré')
  })

  it('donne un message clair quand le serveur est en panne', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 502 })))

    const error = (await api('/api/x').catch((e: unknown) => e)) as ApiError
    expect(error.message).toMatch(/indisponible/)
  })
})
