import { lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router'
import { Skeleton } from '@/design-system'
import { AdminLayout } from './layouts/AdminLayout'
import { AuthLayout } from './layouts/AuthLayout'
import { MerchantLayout } from './layouts/MerchantLayout'
import { PayLayout } from './layouts/PayLayout'
import { PublicLayout } from './layouts/PublicLayout'
import { HomePage } from './pages/HomePage'
import type { FeatureRoutes } from '@/features/types'
import { routes as accountsRoutes } from '@/features/accounts/routes'
import { routes as adminRoutes } from '@/features/admin/routes'
import { routes as billingRoutes } from '@/features/billing/routes'
import { routes as developerRoutes } from '@/features/developer/routes'
import { routes as paymentsRoutes } from '@/features/payments/routes'
import { routes as siteRoutes } from '@/features/site/routes'
import {
  AuthPlaceholderPage,
  NotFoundPage,
  PayPage,
  PublicPlaceholderPage,
  UnderConstructionPage,
} from './pages/Placeholders'

const ComponentsCatalog = lazy(() => import('./pages/ComponentsCatalog'))

const merchantPages: Array<{ path: string; title: string; description?: string }> = [
  { path: 'payments', title: 'Paiements', description: 'Paiements reçus et vérifiés sur la blockchain.' },
  { path: 'payment-requests', title: 'Demandes de paiement' },
  { path: 'fees', title: 'Commissions', description: 'Commissions calculées sur vos paiements confirmés.' },
  { path: 'invoices', title: 'Factures', description: 'Factures de commissions et règlements.' },
  { path: 'wallets', title: 'Portefeuilles', description: 'Adresses TRON de réception.' },
  { path: 'developers', title: 'Développeurs', description: 'Clés API et documentation.' },
  { path: 'webhooks', title: 'Webhooks' },
  { path: 'notifications', title: 'Notifications' },
  { path: 'settings', title: 'Paramètres' },
  { path: 'security', title: 'Sécurité & 2FA' },
  { path: 'support', title: 'Assistance' },
]

const adminPages: Array<{ path: string; title: string }> = [
  { path: 'merchants', title: 'Commerçants' },
  { path: 'payments', title: 'Paiements' },
  { path: 'reconciliation', title: 'Rapprochement manuel' },
  { path: 'finance', title: 'Commissions & factures' },
  { path: 'settings', title: 'Configuration' },
  { path: 'health', title: 'Santé des services' },
  { path: 'audit', title: "Journal d'audit" },
]

const publicPages: Array<{ path: string; title: string; legal?: boolean }> = [
  { path: 'features', title: 'Fonctionnalités' },
  { path: 'solutions', title: 'Solutions pour commerçants' },
  { path: 'pricing', title: 'Tarification' },
  { path: 'security', title: 'Sécurité' },
  { path: 'developers', title: 'Documentation développeur' },
  { path: 'faq', title: 'Questions fréquentes' },
  { path: 'contact', title: 'Contact et assistance' },
  { path: 'legal/terms', title: "Conditions d'utilisation", legal: true },
  { path: 'legal/privacy', title: 'Politique de confidentialité', legal: true },
  { path: 'legal/payments', title: 'Politique de paiements et remboursements', legal: true },
]

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/components',
        element: (
          <Suspense fallback={<Skeleton height={200} />}>
            <ComponentsCatalog />
          </Suspense>
        ),
      },
    ]
  : []

const features: FeatureRoutes[] = [
  accountsRoutes,
  paymentsRoutes,
  billingRoutes,
  developerRoutes,
  adminRoutes,
  siteRoutes,
]

/** Routes des modules pour une zone, puis les écrans provisoires dont aucun module ne fournit le chemin. */
function zone(key: keyof FeatureRoutes, fallbacks: RouteObject[]): RouteObject[] {
  const provided = features.flatMap((f) => f[key] ?? [])
  const taken = new Set(provided.map((r) => (r.index ? '' : r.path)))
  return [...provided, ...fallbacks.filter((r) => !taken.has(r.index ? '' : r.path))]
}

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: zone('public', [
      { index: true, element: <HomePage /> },
      ...publicPages.map((p) => ({ path: p.path, element: <PublicPlaceholderPage title={p.title} legal={p.legal} /> })),
      { path: '*', element: <NotFoundPage /> },
    ]),
  },
  {
    element: <AuthLayout />,
    children: zone('auth', [
      { path: 'login', element: <AuthPlaceholderPage title="Se connecter" /> },
      { path: 'register', element: <AuthPlaceholderPage title="Créer un compte commerçant" /> },
      { path: 'forgot-password', element: <AuthPlaceholderPage title="Mot de passe oublié" /> },
    ]),
  },
  {
    path: 'app',
    element: <MerchantLayout />,
    children: zone('merchant', [
      { index: true, element: <UnderConstructionPage title="Vue d'ensemble" /> },
      ...merchantPages.map((p) => ({
        path: p.path,
        element: <UnderConstructionPage title={p.title} description={p.description} />,
      })),
      { path: '*', element: <UnderConstructionPage title="Page introuvable" /> },
    ]),
  },
  {
    path: 'admin',
    element: <AdminLayout />,
    children: zone('admin', [
      { index: true, element: <UnderConstructionPage title="Vue d'ensemble" crumb="Administration" /> },
      ...adminPages.map((p) => ({ path: p.path, element: <UnderConstructionPage title={p.title} crumb="Administration" /> })),
    ]),
  },
  {
    path: 'pay/:reference',
    element: <PayLayout />,
    children: zone('pay', [{ index: true, element: <PayPage /> }]),
  },
  ...devRoutes,
]
