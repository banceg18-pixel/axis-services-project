import type { FeatureRoutes } from '../types'
import { FeesPage } from './FeesPage'
import { InvoiceDetailPage } from './InvoiceDetailPage'
import { InvoicesPage } from './InvoicesPage'

// Commissions, factures et règlements.
export const routes: FeatureRoutes = {
  merchant: [
    { path: 'fees', element: <FeesPage /> },
    { path: 'invoices', element: <InvoicesPage /> },
    { path: 'invoices/:id', element: <InvoiceDetailPage /> },
  ],
}
