import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cx } from './cx'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
  /** Affiche un indicateur et bloque les clics pendant une action en cours. */
  loading?: boolean
  icon?: ReactNode
}

// eslint-disable-next-line react-refresh/only-export-components -- classes réutilisées par les liens stylés en bouton.
export function buttonClass({
  variant = 'primary',
  size = 'md',
  block = false,
}: Pick<ButtonProps, 'variant' | 'size' | 'block'> = {}): string {
  return cx('ks-btn', `ks-btn--${variant}`, size !== 'md' && `ks-btn--${size}`, block && 'ks-btn--block')
}

export function Button({
  variant,
  size,
  block,
  loading = false,
  icon,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClass({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle size={16} className="ks-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  )
}
