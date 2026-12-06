import { useCallback, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from './Button'
import { Field, Textarea } from './Field'
import { useFocusTrap } from './useFocusTrap'

export interface DetailDrawerProps {
  open: boolean
  onClose: () => void
  /** Titre accessible du panneau. */
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/** Panneau latéral de détail (écran Factures de la référence) ; plein écran sous 768px. */
export function DetailDrawer({ open, onClose, title, children, footer }: DetailDrawerProps) {
  const ref = useRef<HTMLElement>(null)
  const titleId = useId()
  useFocusTrap(ref, open, onClose)
  if (!open) return null

  return createPortal(
    <>
      <div className="ks-scrim" onClick={onClose} aria-hidden="true" />
      <aside ref={ref} className="ks-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="ks-drawer__head">
          <div id={titleId} className="ks-h3">
            {title}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Fermer le détail" icon={<X size={16} aria-hidden="true" />} />
        </div>
        {children}
        {footer ? (
          <>
            <div style={{ flex: 1 }} />
            <div className="ks-row">{footer}</div>
          </>
        ) : null}
      </aside>
    </>,
    document.body,
  )
}

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  actions?: ReactNode
}

export function Dialog({ open, onClose, title, description, children, actions }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useFocusTrap(ref, open, onClose)
  if (!open) return null

  return createPortal(
    <>
      <div className="ks-scrim" onClick={onClose} aria-hidden="true" />
      <div className="ks-dialog-wrap" onClick={onClose}>
        <div
          ref={ref}
          className="ks-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
        >
          <h2 id={titleId} className="ks-h2">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="ks-muted" style={{ margin: 0 }}>
              {description}
            </p>
          ) : null}
          {children}
          {actions ? <div className="ks-dialog__actions">{actions}</div> : null}
        </div>
      </div>
    </>,
    document.body,
  )
}

export interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  confirmLabel: string
  tone?: 'primary' | 'danger'
  /** Exige un motif (actions administratives auditées). */
  reasonLabel?: string
  onConfirm: (reason?: string) => void | Promise<void>
}

export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  tone = 'primary',
  reasonLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const close = useCallback(() => {
    if (busy) return
    setReason('')
    onClose()
  }, [busy, onClose])

  const confirm = async () => {
    setBusy(true)
    try {
      await onConfirm(reasonLabel ? reason.trim() : undefined)
      setReason('')
    } finally {
      setBusy(false)
    }
  }

  const missingReason = Boolean(reasonLabel) && reason.trim().length === 0

  return (
    <Dialog
      open={open}
      onClose={close}
      title={title}
      description={description}
      actions={
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>
            Annuler
          </Button>
          <Button variant={tone} onClick={confirm} loading={busy} disabled={missingReason}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {reasonLabel ? (
        <Field label={reasonLabel} help="Ce motif est enregistré dans le journal d'audit.">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      ) : null}
    </Dialog>
  )
}
