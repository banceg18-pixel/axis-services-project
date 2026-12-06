import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cx } from './cx'

interface ControlA11yProps {
  id?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

export interface FieldProps {
  label: ReactNode
  /** Aide affichée sous le champ (masquée quand une erreur est présente). */
  help?: ReactNode
  /** Message d'erreur : dit à l'utilisateur quoi faire. */
  error?: ReactNode
  /** Le contrôle (Input, Textarea, Select) : il reçoit id, aria-invalid et aria-describedby. */
  children: ReactElement<ControlA11yProps>
  className?: string
}

export function Field({ label, help, error, children, className }: FieldProps) {
  const autoId = useId()
  const controlId = (isValidElement(children) && children.props.id) || `field-${autoId}`
  const helpId = `${controlId}-help`
  const errorId = `${controlId}-error`
  const describedBy = error ? errorId : help ? helpId : undefined

  return (
    <div className={cx('ks-field', className)}>
      <label htmlFor={controlId}>{label}</label>
      {cloneElement(children, {
        id: controlId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })}
      {error ? (
        <span id={errorId} className="ks-error" role="alert">
          {error}
        </span>
      ) : help ? (
        <span id={helpId} className="ks-help">
          {help}
        </span>
      ) : null}
    </div>
  )
}

interface ControlStyleProps {
  mono?: boolean
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & ControlStyleProps>(
  function Input({ mono, invalid, className, ...rest }, ref) {
    const isInvalid = invalid || rest['aria-invalid'] === true
    return (
      <input
        ref={ref}
        className={cx('ks-input', mono && 'ks-input--mono', isInvalid && 'ks-input--invalid', className)}
        {...rest}
      />
    )
  },
)

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & ControlStyleProps
>(function Textarea({ mono, invalid, className, rows = 3, ...rest }, ref) {
  const isInvalid = invalid || rest['aria-invalid'] === true
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cx('ks-input', mono && 'ks-input--mono', isInvalid && 'ks-input--invalid', className)}
      {...rest}
    />
  )
})

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & ControlStyleProps>(
  function Select({ mono, invalid, className, ...rest }, ref) {
    const isInvalid = invalid || rest['aria-invalid'] === true
    return (
      <select
        ref={ref}
        className={cx('ks-input', mono && 'ks-input--mono', isInvalid && 'ks-input--invalid', className)}
        {...rest}
      />
    )
  },
)

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className, ...rest },
  ref,
) {
  return (
    <label className={cx('ks-check', className)}>
      <input ref={ref} type="checkbox" {...rest} />
      <span>{label}</span>
    </label>
  )
})
