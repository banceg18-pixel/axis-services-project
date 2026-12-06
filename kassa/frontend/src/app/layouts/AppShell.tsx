import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import { Button, Logo, cx } from '@/design-system'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' }>
  /** Correspondance exacte (pour la page d'accueil d'une section). */
  end?: boolean
}

export interface NavSection {
  title?: string
  items: NavItem[]
}

export interface AppShellProps {
  /** Libellé accessible de la navigation. */
  navLabel: string
  homeTo: string
  sections: NavSection[]
  /** Encart sous le logo (entreprise active, mode administration). */
  header?: ReactNode
  /** Liens et profil en pied de barre latérale. */
  footer?: ReactNode
  /** Bandeaux affichés au-dessus du contenu (session, vérification e-mail…). */
  banner?: ReactNode
  /** Remplace le contenu de la page (ex. accès refusé). */
  content?: ReactNode
}

function SideLink({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const Icon = item.icon
  return (
    <NavLink to={item.to} end={item.end} className={({ isActive }) => cx('ks-nav', isActive && 'is-active')} onClick={onNavigate}>
      <Icon size={18} aria-hidden="true" />
      {item.label}
    </NavLink>
  )
}

/** Coquille ks-app de la référence : barre latérale 240px, tiroir sous 1024px. */
export function AppShell({ navLabel, homeTo, sections, header, footer, banner, content }: AppShellProps) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Ferme le tiroir après une navigation.
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
      <div className="ks-mobilebar">
        <Logo to={homeTo} />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="ks-sidebar"
          icon={<Menu size={16} aria-hidden="true" />}
        >
          Menu
        </Button>
      </div>
      <div className="ks-app">
        {open ? <div className="ks-scrim" onClick={close} aria-hidden="true" /> : null}
        <aside id="ks-sidebar" className={cx('ks-side', open && 'is-open')}>
          <div className="ks-row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <Logo to={homeTo} />
            {open ? (
              <Button variant="ghost" size="sm" onClick={close} aria-label="Fermer le menu" icon={<X size={16} aria-hidden="true" />} />
            ) : null}
          </div>
          {header}
          <nav aria-label={navLabel} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            {sections.map((section, index) => (
              <div key={section.title ?? index} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                {section.title ? <div className="ks-nav-sec">{section.title}</div> : null}
                {section.items.map((item) => (
                  <SideLink key={item.to} item={item} onNavigate={close} />
                ))}
              </div>
            ))}
          </nav>
          <div style={{ flex: 1 }} />
          {footer}
        </aside>
        <main className="ks-main" id="contenu">
          {banner}
          {content ?? <Outlet />}
        </main>
      </div>
    </>
  )
}
