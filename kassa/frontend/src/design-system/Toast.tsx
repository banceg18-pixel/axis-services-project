import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'

export type ToastTone = 'success' | 'danger' | 'info'

export interface ToastInput {
  tone?: ToastTone
  title: string
  description?: string
}

interface ToastItem extends Required<Pick<ToastInput, 'tone' | 'title'>> {
  id: number
  description?: string
}

interface ToastContextValue {
  show: (toast: ToastInput) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)
const DURATION_MS = 5000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id))
  }, [])

  const show = useCallback(
    ({ tone = 'info', title, description }: ToastInput) => {
      const id = nextId.current++
      setToasts((current) => [...current, { id, tone, title, description }])
      window.setTimeout(() => dismiss(id), DURATION_MS)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="ks-toasts" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`ks-toast ks-toast--${toast.tone}`} role={toast.tone === 'danger' ? 'alert' : 'status'}>
            {toast.tone === 'success' ? (
              <CircleCheck size={18} aria-hidden="true" />
            ) : toast.tone === 'danger' ? (
              <TriangleAlert size={18} aria-hidden="true" />
            ) : (
              <Info size={18} aria-hidden="true" />
            )}
            <div style={{ flex: 1 }}>
              <b>{toast.title}</b>
              {toast.description ? <div className="ks-muted">{toast.description}</div> : null}
            </div>
            <button
              type="button"
              className="ks-sort"
              onClick={() => dismiss(toast.id)}
              aria-label="Fermer la notification"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- le hook accompagne son provider.
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast doit être utilisé dans <ToastProvider>.')
  return context
}
