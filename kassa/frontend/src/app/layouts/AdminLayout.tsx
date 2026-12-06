import { Navigate, useLocation } from 'react-router'
import { Activity, ArrowDownToLine, LayoutDashboard, Scale, ScrollText, Settings, Users } from 'lucide-react'
import { Callout, Skeleton, buttonClass } from '@/design-system'
import { useSession } from '@/lib/session'
import { AppShell, type NavSection } from './AppShell'
import { ProfileFooter, SessionErrorBanner } from './SessionWidgets'

// eslint-disable-next-line react-refresh/only-export-components -- configuration de navigation partagée.
export const ADMIN_NAV: NavSection[] = [
  {
    title: 'Supervision',
    items: [
      { to: '/admin', label: "Vue d'ensemble", icon: LayoutDashboard, end: true },
      { to: '/admin/merchants', label: 'Commerçants', icon: Users },
      { to: '/admin/payments', label: 'Paiements', icon: ArrowDownToLine },
      { to: '/admin/reconciliation', label: 'Rapprochement', icon: Scale },
    ],
  },
  {
    title: 'Finance & plateforme',
    items: [
      { to: '/admin/finance', label: 'Commissions & factures', icon: ScrollText },
      { to: '/admin/settings', label: 'Configuration', icon: Settings },
      { to: '/admin/health', label: 'Santé des services', icon: Activity },
      { to: '/admin/audit', label: "Journal d'audit", icon: ScrollText },
    ],
  },
]

function ShellLoading() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', padding: 'var(--space-6)' }} aria-busy="true" aria-label="Chargement de la console">
      <Skeleton height={48} width={240} />
    </div>
  )
}

const DEEP_HEADER = (
  <div className="ks-store ks-store--deep">
    <span style={{ flex: 1 }}>
      Administration Kassa
      <small>Accès réservé au personnel</small>
    </span>
  </div>
)

/**
 * Console d'administration. L'accès est réservé au personnel : un non-membre est renvoyé vers son
 * espace, un visiteur non connecté vers la connexion. Le serveur reste l'autorité (staff + 2FA + permissions).
 */
export function AdminLayout() {
  const session = useSession()
  const location = useLocation()

  if (session.isPending) {
    return <ShellLoading />
  }
  if (session.isError) {
    return (
      <AppShell
        navLabel="Navigation de l'administration"
        homeTo="/admin"
        sections={ADMIN_NAV}
        header={DEEP_HEADER}
        content={
          <div style={{ maxWidth: 520, margin: '8vh auto 0' }}>
            <SessionErrorBanner onRetry={() => void session.refetch()} />
          </div>
        }
      />
    )
  }

  const data = session.data
  if (!data) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  if (!data.user.is_staff) {
    return (
      <AppShell
        navLabel="Navigation de l'administration"
        homeTo="/admin"
        sections={[]}
        header={DEEP_HEADER}
        content={
          <div style={{ maxWidth: 520, margin: '8vh auto 0' }}>
            <Callout tone="danger" title="Accès réservé au personnel">
              <span>Votre compte n'a pas accès à la console d'administration de Kassa.</span>
              <div style={{ marginTop: 8 }}>
                <a href="/app" className={buttonClass({ variant: 'secondary' })}>
                  Aller à mon espace
                </a>
              </div>
            </Callout>
          </div>
        }
      />
    )
  }

  return (
    <AppShell
      navLabel="Navigation de l'administration"
      homeTo="/admin"
      sections={ADMIN_NAV}
      header={DEEP_HEADER}
      footer={<ProfileFooter session={data} />}
    />
  )
}
