import { useId, type ReactNode } from 'react'
import { cx } from './cx'

export interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
  /** Masque visuellement le libellé (il reste lu par les lecteurs d'écran). */
  hideLabel?: boolean
}

// Bouton natif : Espace et Entrée basculent l'état sans gestion clavier supplémentaire.
export function Switch({ checked, onChange, label, description, disabled, hideLabel }: SwitchProps) {
  const id = useId()
  const descriptionId = description ? `${id}-desc` : undefined

  return (
    <div className="ks-row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
      <span className={hideLabel ? 'ks-sr-only' : undefined}>
        <span id={`${id}-label`} style={{ fontSize: 14, fontWeight: 600 }}>
          {label}
        </span>
        {description ? (
          <>
            <br />
            <span id={descriptionId} className="ks-small ks-muted">
              {description}
            </span>
          </>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={descriptionId}
        disabled={disabled}
        className={cx('ks-switch', checked && 'ks-switch--on')}
        onClick={() => onChange(!checked)}
      />
    </div>
  )
}
