import type { FeatureRoutes } from '../types'
import { OverviewPage } from './OverviewPage'
import { PaymentRequestDetailPage } from './PaymentRequestDetailPage'
import { PaymentRequestsPage } from './PaymentRequestsPage'
import { PaymentsPage } from './PaymentsPage'
import { PublicPayPage } from './PublicPayPage'

// Paiements : vue d'ensemble, paiements reçus, demandes, et page de paiement publique.
export const routes: FeatureRoutes = {
  merchant: [
    { index: true, element: <OverviewPage /> },
    { path: 'payments', element: <PaymentsPage /> },
    { path: 'payment-requests', element: <PaymentRequestsPage /> },
    { path: 'payment-requests/:id', element: <PaymentRequestDetailPage /> },
  ],
  pay: [{ index: true, element: <PublicPayPage /> }],
}
