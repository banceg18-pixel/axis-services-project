import { useId, type ReactNode } from 'react'

/** Titre de section + contenu tabulaire. DataTable porte déjà sa propre carte : pas de carte imbriquée. */
export function TableSection({ title, actions, children }: { title: ReactNode; actions?: ReactNode; children: ReactNode }) {
  const id = useId()
  return (
    <section className="ks-stack" aria-labelledby={id}>
      <div className="ks-row" style={{ justifyContent: 'space-between' }}>
        <h2 id={id} className="ks-h2">
          {title}
        </h2>
        {actions ? <div className="ks-row">{actions}</div> : null}
      </div>
      {children}
    </section>
  )
}
