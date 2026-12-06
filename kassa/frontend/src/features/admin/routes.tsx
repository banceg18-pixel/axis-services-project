import type { FeatureRoutes } from '../types'
import { AuditPage } from './pages/AuditPage'
import { FinancePage } from './pages/finance/FinancePage'
import { HealthPage } from './pages/HealthPage'
import { MerchantDetailPage } from './pages/MerchantDetailPage'
import { MerchantsPage } from './pages/MerchantsPage'
import { OverviewPage } from './pages/OverviewPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { ReconciliationPage } from './pages/ReconciliationPage'
import { SettingsPage } from './pages/SettingsPage'
import { StaffPage } from './pages/StaffPage'

// Console d'administration. L'accès (staff + 2FA) est contrôlé par AdminLayout et, surtout, par le serveur.
export const routes: FeatureRoutes = {
  admin: [
    { index: true, element: <OverviewPage /> },
    { path: 'merchants', element: <MerchantsPage /> },
    { path: 'merchants/:id', element: <MerchantDetailPage /> },
    { path: 'payments', element: <PaymentsPage /> },
    { path: 'reconciliation', element: <ReconciliationPage /> },
    { path: 'finance', element: <FinancePage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: 'staff', element: <StaffPage /> },
    { path: 'health', element: <HealthPage /> },
    { path: 'audit', element: <AuditPage /> },
  ],
}
