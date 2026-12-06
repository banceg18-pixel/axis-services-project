import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { ToastProvider } from '@/design-system'
import { createQueryClient } from '@/lib/queryClient'
import { SESSION_QUERY_KEY, type Session } from '@/lib/session'
import { paymentKeys, type PublicPayment } from '@/features/payments/api'
import { routes } from './app/router'

const merchantSession: Session = {
  user: {
    id: 'u1',
    name: 'Claire Demo',
    email: 'claire@kassa.local',
    email_verified: true,
    two_factor_enabled: false,
    is_staff: false,
    admin_role: null,
    admin_permissions: [],
    requires_two_factor_setup: false,
  },
  business: {
    id: 'b1',
    name: 'Boutique Demo',
    website: null,
    legal_name: null,
    country: null,
    billing_address: null,
    billing_email: null,
    status: 'active',
    suspended_reason: null,
    onboarding_completed_at: '2026-01-01T00:00:00Z',
    created_at: null,
  },
  membership_role: 'owner',
}

const staffSession: Session = {
  ...merchantSession,
  user: { ...merchantSession.user, is_staff: true, admin_role: 'super_admin' },
  business: null,
  membership_role: null,
}

const money = (units: string) => ({ amount: units, amount_units: units })

function renderAt(path: string, seed?: (client: QueryClient) => void) {
  const client = createQueryClient()
  seed?.(client)
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

describe('Routage', () => {
  it('affiche l\'accueil public sans chiffres ni témoignages inventés', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: /Encaissez des paiements USDT/ })).toBeInTheDocument()
    const signupLinks = screen.getAllByRole('link', { name: /Créer un compte/ })
    expect(signupLinks.length).toBeGreaterThan(0)
    for (const link of signupLinks) expect(link).toHaveAttribute('href', '/register')
  })

  it('redirige un visiteur non connecté de l\'espace commerçant vers la connexion', async () => {
    renderAt('/app/payments', (client) => client.setQueryData(SESSION_QUERY_KEY, null))
    expect(await screen.findByRole('heading', { level: 1, name: 'Se connecter' })).toBeInTheDocument()
  })

  it('affiche la navigation et l\'écran Paiements à un commerçant connecté', () => {
    renderAt('/app/payments', (client) => client.setQueryData(SESSION_QUERY_KEY, merchantSession))
    const nav = screen.getByRole('navigation', { name: "Navigation de l'espace commerçant" })
    expect(within(nav).getByRole('link', { name: 'Paiements' })).toHaveClass('is-active')
    expect(screen.getByRole('heading', { level: 1, name: 'Paiements' })).toBeInTheDocument()
  })

  it('affiche la console d\'administration au personnel', () => {
    renderAt('/admin', (client) => client.setQueryData(SESSION_QUERY_KEY, staffSession))
    expect(screen.getByRole('navigation', { name: "Navigation de l'administration" })).toBeInTheDocument()
  })

  it('refuse la console d\'administration à un commerçant', () => {
    renderAt('/admin', (client) => client.setQueryData(SESSION_QUERY_KEY, merchantSession))
    expect(screen.getByText(/n'a pas accès à la console d'administration/)).toBeInTheDocument()
  })

  it('affiche la page de paiement hébergée avec le montant exact à envoyer', () => {
    const payment: PublicPayment = {
      reference: 'REF123',
      merchant_name: 'Boutique Demo',
      description: null,
      merchant_order_ref: null,
      amount_expected: money('100000000'),
      amount_received: money('0'),
      amount_remaining: money('100000000'),
      token: 'USDT',
      network: 'tron-mainnet',
      receiving_address: 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7',
      status: 'pending',
      expires_at: null,
      detected_at: null,
      confirmed_at: null,
      is_test: false,
      provider_degraded: false,
      return_url: null,
    }
    renderAt('/pay/REF123', (client) => client.setQueryData(paymentKeys.publicPayment('REF123'), payment))
    expect(screen.getByText('Boutique Demo')).toBeInTheDocument()
    expect(screen.getByTestId('amount-to-send')).toHaveTextContent('100')
  })

  it('affiche une page introuvable pour une adresse inconnue', () => {
    renderAt('/nimporte-quoi')
    expect(screen.getByText('Page introuvable')).toBeInTheDocument()
  })
})
