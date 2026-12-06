import { Navigate, NavLink, useLocation } from 'react-router'
import {
  ArrowDownToLine,
  Bell,
  CodeXml,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Percent,
  ReceiptText,
  Settings,
  ShieldCheck,
  Wallet,
  Webhook,
} from 'lucide-react'
import { Skeleton, cx } from '@/design-system'
import { useSession } from '@/lib/session'
import { AppShell, type NavSection } from './AppShell'
import {
  BusinessCard,
  EmailVerificationBanner,
  ModeSwitch,
  OnboardingBanner,
  ProfileFooter,
  SessionErrorBanner,
} from './SessionWidgets'

// Navigation commerçant (docs/DESIGN_SYSTEM.md §5) : sections « Pilotage » / « Configuration » de la référence.
// eslint-disable-next-line react-refresh/only-export-components -- configuration de navigation partagée.
export const MERCHANT_NAV: NavSection[] = [
  {
    title: 'Pilotage',
    items: [
      { to: '/app', label: "Vue d'ensemble", icon: LayoutDashboard, end: true },
      { to: '/app/payments', label: 'Paiements', icon: ArrowDownToLine },
      { to: '/app/payment-requests', label: 'Demandes de paiement', icon: ReceiptText },
      { to: '/app/fees', label: 'Commissions', icon: Percent },
      { to: '/app/invoices', label: 'Factures', icon: FileText },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { to: '/app/wallets', label: 'Portefeuilles', icon: Wallet },
      { to: '/app/developers', label: 'Développeurs', icon: CodeXml },
      { to: '/app/webhooks', label: 'Webhooks', icon: Webhook },
      { to: '/app/notifications', label: 'Notifications', icon: Bell },
      { to: '/app/settings', label: 'Paramètres', icon: Settings },
    ],
  },
]

function FooterLink({ to, label, icon: Icon }: { to: string; label: string; icon: typeof ShieldCheck }) {
  return (
    <NavLink to={to} className={({ isActive }) => cx('ks-nav', isActive && 'is-active')}>
      <Icon size={18} aria-hidden="true" />
      {label}
    </NavLink>
  )
}

function ShellLoading() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', padding: 'var(--space-6)' }} aria-busy="true" aria-label="Chargement de votre espace">
      <Skeleton height={48} width={240} />
    </div>
  )
}

/**
 * Espace commerçant. La session est la source d'accès : un visiteur non connecté est redirigé vers la
 * connexion (le serveur protège aussi chaque route). L'encart entreprise, le mode et le profil viennent de la session.
 */
export function MerchantLayout() {
  const session = useSession()
  const location = useLocation()

  if (session.isPending) {
    return <ShellLoading />
  }
  if (session.isError) {
    return (
      <AppShell
        navLabel="Navigation de l'espace commerçant"
        homeTo="/app"
        sections={MERCHANT_NAV}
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

  const onOnboarding = location.pathname.startsWith('/app/onboarding')

  return (
    <AppShell
      navLabel="Navigation de l'espace commerçant"
      homeTo="/app"
      sections={MERCHANT_NAV}
      header={
        <>
          <BusinessCard session={data} />
          <ModeSwitch session={data} />
        </>
      }
      banner={
        <>
          {!data.user.email_verified ? <EmailVerificationBanner /> : null}
          {data.business && !data.business.onboarding_completed_at && !onOnboarding ? <OnboardingBanner /> : null}
        </>
      }
      footer={
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <FooterLink to="/app/security" label="Sécurité & 2FA" icon={ShieldCheck} />
            <FooterLink to="/app/support" label="Assistance" icon={LifeBuoy} />
          </div>
          <ProfileFooter session={data} />
        </>
      }
    />
  )
}
