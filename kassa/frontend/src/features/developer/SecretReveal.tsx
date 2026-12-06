import { Callout, CopyField } from '@/design-system'

/** Secret affiché une seule fois (clé API, secret de webhook) : jamais conservé après fermeture. */
export function SecretReveal({ title, secret, notice }: { title: string; secret: string; notice: string }) {
  return (
    <div className="ks-stack">
      <Callout tone="warning" title={title}>
        {notice}
      </Callout>
      <CopyField value={secret} copyLabel="Copier" />
    </div>
  )
}
