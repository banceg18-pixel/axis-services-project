import type { CSSProperties, ReactNode } from 'react'
import { Inbox, TriangleAlert } from 'lucide-react'
import { Button } from './Button'

export function Skeleton({ width = '100%', height = 16, style }: { width?: number | string; height?: number | string; style?: CSSProperties }) {
  return <span className="ks-skeleton" aria-hidden="true" style={{ width, height, ...style }} />
}

export interface EmptyStateProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="ks-empty">
      <span className="ks-empty__icon" aria-hidden="true">
        {icon ?? <Inbox size={22} />}
      </span>
      <h3 className="ks-h3">{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  )
}

export interface ErrorStateProps {
  title?: ReactNode
  description?: ReactNode
  onRetry?: () => void
}

export function ErrorState({
  title = 'Impossible de charger ces données',
  description = 'Vérifiez votre connexion puis réessayez. Si le problème persiste, contactez l\'assistance.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="ks-empty ks-empty--error" role="alert">
      <span className="ks-empty__icon" aria-hidden="true">
        <TriangleAlert size={22} />
      </span>
      <h3 className="ks-h3">{title}</h3>
      <p>{description}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Réessayer
        </Button>
      ) : null}
    </div>
  )
}
