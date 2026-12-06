import type { FeatureRoutes } from '../types'
import { DevelopersPage } from './DevelopersPage'
import { NotificationsPage } from './NotificationsPage'
import { WebhooksPage } from './WebhooksPage'

// Clés API, webhooks, notifications.
export const routes: FeatureRoutes = {
  merchant: [
    { path: 'developers', element: <DevelopersPage /> },
    { path: 'webhooks', element: <WebhooksPage /> },
    { path: 'notifications', element: <NotificationsPage /> },
  ],
}
