import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// En test (jsdom + routeur mémoire), les navigations et requêtes utilisent des chemins relatifs,
// mais le Request de Node (undici) exige une URL absolue. On résout les chemins « / » contre une
// origine locale pour que la navigation client fonctionne ; aucun appel réseau réel n'en découle.
const OriginalRequest = globalThis.Request
class RelativeRequest extends OriginalRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    const url = typeof input === 'string' && input.startsWith('/') ? new URL(input, 'http://localhost') : input
    // Le signal d'abandon de jsdom n'est pas celui qu'attend undici (realms distincts) : on l'écarte en test.
    if (init && 'signal' in init) {
      const rest = { ...init }
      delete rest.signal
      super(url, rest)
    } else {
      super(url, init)
    }
  }
}
globalThis.Request = RelativeRequest as typeof Request

// jsdom n'implémente pas IntersectionObserver, utilisé par les animations d'apparition au défilement
// (motion `whileInView`) du site public. Le bouchon n'observe rien : les éléments gardent leur état initial.
class NoopIntersectionObserver implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = '0px'
  readonly thresholds = [0]
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
}
globalThis.IntersectionObserver ??= NoopIntersectionObserver

afterEach(() => {
  cleanup()
})
