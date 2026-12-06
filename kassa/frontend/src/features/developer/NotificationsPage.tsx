import { useState } from 'react'
import { Bell } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  Skeleton,
  useToast,
} from '@/design-system'
import { formatDateTime } from '@/features/billing/format'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from './api'
import type { AppNotification } from './types'

export function NotificationsPage() {
  const [page, setPage] = useState(1)
  const notifications = useNotifications(page)
  const markOne = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const toast = useToast()

  const unread = notifications.data?.meta.unread ?? 0
  // Non lues d'abord, puis par date (ordre du serveur conservé dans chaque groupe).
  const items = [...(notifications.data?.data ?? [])].sort((a, b) => Number(a.read_at !== null) - Number(b.read_at !== null))

  const fail = (error: unknown) =>
    toast.show({ tone: 'danger', title: 'Action impossible', description: error instanceof Error ? error.message : undefined })

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Paiements, factures et événements de sécurité de votre compte."
        action={
          <Button
            variant="secondary"
            disabled={unread === 0}
            loading={markAll.isPending}
            onClick={() => markAll.mutateAsync().catch(fail)}
          >
            Tout marquer comme lu
          </Button>
        }
      />
      <Card>
        <CardHeader title={unread > 0 ? `${unread} non lue(s)` : 'Toutes vos notifications'} />
        <CardBody className="ks-stack">
          {notifications.isPending ? (
            <Skeleton height={120} />
          ) : notifications.isError ? (
            <ErrorState description={notifications.error.message} onRetry={() => void notifications.refetch()} />
          ) : items.length === 0 ? (
            <EmptyState icon={<Bell size={22} />} title="Aucune notification" description="Vous serez prévenu ici lorsqu'un paiement sera confirmé ou qu'une facture sera émise." />
          ) : (
            <ul className="ks-stack" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {items.map((n) => (
                <NotificationItem key={n.id} notification={n} busy={markOne.isPending && markOne.variables === n.id} onRead={() => markOne.mutateAsync(n.id).catch(fail)} />
              ))}
            </ul>
          )}
          {notifications.data && notifications.data.meta.last_page > 1 ? (
            <Pagination page={page} pageCount={notifications.data.meta.last_page} total={notifications.data.meta.total} onPageChange={setPage} />
          ) : null}
        </CardBody>
      </Card>
    </>
  )
}

function NotificationItem({ notification: n, busy, onRead }: { notification: AppNotification; busy: boolean; onRead: () => void }) {
  const unread = n.read_at === null
  return (
    <li
      className="ks-row"
      style={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: 12,
        borderRadius: 'var(--radius-md)',
        background: unread ? 'var(--brand-soft)' : 'transparent',
        flexWrap: 'nowrap',
      }}
    >
      <div className="ks-stack" style={{ gap: 2, minWidth: 0 }}>
        <div className="ks-row">
          {unread ? <Badge tone="brand">Non lue</Badge> : null}
          <strong>{n.title || 'Notification'}</strong>
        </div>
        {n.message ? <span>{n.message}</span> : null}
        <span className="ks-small ks-muted">{formatDateTime(n.created_at)}</span>
      </div>
      {unread ? (
        <Button size="sm" variant="ghost" loading={busy} onClick={onRead}>
          Marquer comme lue
        </Button>
      ) : null}
    </li>
  )
}
