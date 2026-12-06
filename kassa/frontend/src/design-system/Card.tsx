import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('ks-card', className)} {...rest} />
}

export function CardHeader({
  title,
  actions,
  level = 2,
}: {
  title: ReactNode
  actions?: ReactNode
  level?: 2 | 3
}) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return (
    <div className="ks-card__head">
      <Heading className={level === 2 ? 'ks-h2' : 'ks-h3'}>{title}</Heading>
      {actions ? <div className="ks-row">{actions}</div> : null}
    </div>
  )
}

export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('ks-card__body', className)} {...rest} />
}

export interface StatCardProps {
  label: ReactNode
  value: ReactNode
  sub?: ReactNode
}

export function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="ks-card ks-stat">
      <span className="ks-stat__label">{label}</span>
      <span className="ks-stat__value">{value}</span>
      {sub ? <span className="ks-stat__sub">{sub}</span> : null}
    </div>
  )
}
