import { Button, Callout } from '@/design-system'
import { DEMO_MODE } from '@/lib/api'

// Identifiants de la base de démonstration (src/mocks/db.ts) : aucune donnée réelle.
const ACCOUNTS = [
  { label: 'Commerçant', email: 'demo@kassa.test', password: 'demo-kassa-2026' },
  { label: 'Administrateur', email: 'admin@kassa.test', password: 'admin-kassa-2026' },
]

/** Mode démo : rappelle les comptes de test et permet de pré-remplir le formulaire. */
export function DemoBanner({ onFill }: { onFill: (email: string, password: string) => void }) {
  if (!DEMO_MODE) return null

  const reset = async () => {
    const { resetDb } = await import('@/mocks/db')
    resetDb()
    window.location.reload()
  }

  return (
    <Callout tone="info" title="Mode démo — aucune donnée réelle">
      <span style={{ display: 'block', marginBottom: 8 }}>
        Tout fonctionne sans serveur. Code de vérification en deux étapes : <b>123456</b>.
      </span>
      <span className="ks-row" style={{ gap: 6 }}>
        {ACCOUNTS.map((a) => (
          <Button key={a.email} size="sm" variant="secondary" onClick={() => onFill(a.email, a.password)}>
            {a.label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={reset}>
          Réinitialiser la démo
        </Button>
      </span>
    </Callout>
  )
}
