import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from './Button'

export interface CopyFieldProps {
  value: string
  /** Libellé accessible du bouton (ex. « Copier l'adresse »). */
  copyLabel?: string
  /** Contenu affiché à côté de la valeur (ex. badge de permission). */
  adornment?: ReactNode
  /** Valeur affichée si elle doit différer de la valeur copiée (ex. clé masquée). */
  display?: string
}

type CopyState = 'idle' | 'copied' | 'failed'

export function CopyField({ value, copyLabel = 'Copier', adornment, display }: CopyFieldProps) {
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 2000)
  }

  return (
    <div className="ks-copy">
      <span title={display ?? value}>{display ?? value}</span>
      {adornment}
      <Button
        variant="ghost"
        size="sm"
        onClick={copy}
        aria-label={state === 'idle' ? copyLabel : undefined}
        icon={state === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      >
        {state === 'copied' ? 'Copié' : state === 'failed' ? 'Copie impossible' : 'Copier'}
      </Button>
      <span className="ks-sr-only" role="status">
        {state === 'copied' ? 'Copié dans le presse-papiers' : ''}
      </span>
    </div>
  )
}
