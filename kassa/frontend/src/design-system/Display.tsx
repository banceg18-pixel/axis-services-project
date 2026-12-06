import type { ReactNode } from 'react'
import { Check, Info, ShieldCheck, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { cx } from './cx'

export type CalloutTone = 'info' | 'warning' | 'danger'

export function Callout({
  tone = 'info',
  title,
  children,
  icon,
}: {
  tone?: CalloutTone
  title: ReactNode
  children?: ReactNode
  icon?: ReactNode
}) {
  const defaultIcon = tone === 'info' ? <Info size={18} /> : <TriangleAlert size={18} />
  return (
    <div className={`ks-callout ks-callout--${tone}`} role={tone === 'danger' ? 'alert' : undefined}>
      <span aria-hidden="true">{icon ?? defaultIcon}</span>
      <div>
        <b>{title}</b>
        {children}
      </div>
    </div>
  )
}

/** Encadré récurrent rappelant le modèle non custodial. */
export function NonCustodialCallout() {
  return (
    <Callout tone="info" title="Non custodial" icon={<ShieldCheck size={18} />}>
      Kassa ne peut pas dépenser vos fonds : les paiements arrivent directement sur votre adresse.
    </Callout>
  )
}

export interface Step {
  label: string
}

export function Stepper({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <ol className="ks-steps" aria-label="Progression">
      {steps.map((step, index) => (
        <li
          key={step.label}
          className={cx(index < current && 'is-done', index === current && 'is-current')}
          aria-current={index === current ? 'step' : undefined}
        >
          {step.label}
        </li>
      ))}
    </ol>
  )
}

export function Avatar({ initials, tone = 'default', square = false }: { initials: string; tone?: 'default' | 'accent' | 'brand'; square?: boolean }) {
  const style =
    tone === 'accent'
      ? { background: 'var(--accent)', color: 'var(--on-accent)' }
      : tone === 'brand'
        ? { background: 'var(--brand)', color: 'var(--on-brand)' }
        : undefined
  return (
    <span className="ks-avatar" aria-hidden="true" style={{ ...style, ...(square ? { borderRadius: 8 } : null) }}>
      {initials.slice(0, 3).toUpperCase()}
    </span>
  )
}

/** Logo provisoire de la référence : carré brand + pastille accent + nom. À remplacer par le vrai logo. */
export function Logo({ to = '/', onDeep = false }: { to?: string; onDeep?: boolean }) {
  return (
    <Link to={to} className={cx('ks-logo', onDeep && 'ks-logo--on-deep')} aria-label="Kassa, accueil">
      <i aria-hidden="true" />
      Kassa
    </Link>
  )
}

export function CodeBlock({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <pre className="ks-code" aria-label={label}>
      <code>{children}</code>
    </pre>
  )
}

export interface KeyValueItem {
  label: ReactNode
  value: ReactNode
  mono?: boolean
}

export function KeyValueList({ items }: { items: KeyValueItem[] }) {
  return (
    <dl className="ks-kv">
      {items.map((item, i) => (
        <div key={i} style={{ display: 'contents' }}>
          <dt>{item.label}</dt>
          <dd className={item.mono ? 'ks-mono' : undefined} style={item.mono ? { fontSize: 12 } : undefined}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export interface TimelineEvent {
  id: string
  title: ReactNode
  meta?: ReactNode
  /** Événement attendu mais pas encore survenu. */
  pending?: boolean
}

export function StatusTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ul className="ks-tl">
      {events.map((event) => (
        <li key={event.id} className={event.pending ? 'is-pending' : undefined}>
          <i aria-hidden="true" />
          <span>
            <b>{event.title}</b>
            {event.meta ? (
              <>
                <br />
                <span className="ks-muted">{event.meta}</span>
              </>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function SuccessMark() {
  return (
    <div className="ks-success-mark" aria-hidden="true">
      <Check size={34} strokeWidth={2.2} />
    </div>
  )
}

export function PageHeader({
  title,
  crumb,
  description,
  action,
}: {
  title: ReactNode
  crumb?: ReactNode
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="ks-top">
      <div>
        {crumb ? <div className="ks-crumb">{crumb}</div> : null}
        <h1 className="ks-h1">{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className="ks-row">{action}</div> : null}
    </div>
  )
}
