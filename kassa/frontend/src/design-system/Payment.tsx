import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Clock } from 'lucide-react'
import { cx } from './cx'
import { Skeleton } from './Feedback'

export interface QrCodeProps {
  /** Contenu encodé, fourni par le serveur (ex. l'adresse TRON). */
  value: string
  /** Description lue par les lecteurs d'écran. */
  label: string
}

/** QR code (200px, fond blanc obligatoire pour la lecture par les portefeuilles, quel que soit le thème). */
export function QrCode({ value, label }: QrCodeProps) {
  const [svg, setSvg] = useState<{ value: string; markup: string } | null>(null)
  const [failedFor, setFailedFor] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    QRCode.toString(value, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0f1d19', light: '#ffffff' } })
      .then((markup) => {
        if (!cancelled) setSvg({ value, markup })
      })
      .catch(() => {
        if (!cancelled) setFailedFor(value)
      })
    return () => {
      cancelled = true
    }
  }, [value])

  const ready = svg?.value === value
  return (
    <div className="ks-qr" style={{ margin: '0 auto' }}>
      {failedFor === value ? (
        <span className="ks-small ks-muted">QR code indisponible : copiez l'adresse ci-dessous.</span>
      ) : ready ? (
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg.markup)}`} alt={label} />
      ) : (
        <Skeleton width="100%" height="100%" />
      )}
    </div>
  )
}

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

export interface CountdownBannerProps {
  /** Échéance ISO 8601 fournie par le serveur. */
  expiresAt: string
  label?: string
  expiredLabel?: string
  /** Horloge injectable pour les tests. */
  now?: () => number
}

/**
 * Compte à rebours indicatif. Le statut « expiré » fait foi uniquement côté serveur :
 * ce composant n'affiche que le temps restant selon l'horloge locale.
 */
export function CountdownBanner({
  expiresAt,
  label = 'La demande expire dans',
  expiredLabel = 'Délai de paiement dépassé',
  now = Date.now,
}: CountdownBannerProps) {
  const deadline = Date.parse(expiresAt)
  const [remaining, setRemaining] = useState(() => deadline - now())

  useEffect(() => {
    const tick = () => setRemaining(deadline - now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [deadline, now])

  const expired = Number.isNaN(deadline) || remaining <= 0
  return (
    <div className={cx('ks-timer', expired && 'ks-timer--expired')} role="timer" aria-live="off">
      <span className="ks-row">
        <Clock size={16} aria-hidden="true" />
        {expired ? expiredLabel : label}
      </span>
      {expired ? null : <span style={{ fontFamily: 'var(--font-mono)' }}>{formatRemaining(remaining)}</span>}
    </div>
  )
}
