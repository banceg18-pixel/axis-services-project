import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog, DetailDrawer, Dialog } from './Overlays'

function DrawerHarness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Ouvrir
      </button>
      <DetailDrawer open={open} onClose={() => setOpen(false)} title="Détail du paiement">
        <button type="button">Action interne</button>
      </DetailDrawer>
    </>
  )
}

describe('DetailDrawer', () => {
  it('se ferme avec Échap et rend le focus au déclencheur', async () => {
    const user = userEvent.setup()
    render(<DrawerHarness />)
    const trigger = screen.getByRole('button', { name: 'Ouvrir' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Détail du paiement' })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('garde le focus à l\'intérieur avec Tab', async () => {
    const user = userEvent.setup()
    render(<DrawerHarness />)
    await user.click(screen.getByRole('button', { name: 'Ouvrir' }))
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 4; i++) {
      await user.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
  })
})

describe('Dialog', () => {
  it('expose un titre et une description accessibles', () => {
    render(<Dialog open onClose={() => {}} title="Révoquer la clé" description="Cette action est définitive." />)
    const dialog = screen.getByRole('dialog', { name: 'Révoquer la clé' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Cette action est définitive.')
  })

  it('ne rend rien lorsqu\'il est fermé', () => {
    render(<Dialog open={false} onClose={() => {}} title="Caché" />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('ConfirmDialog', () => {
  it('exige un motif avant de confirmer et le transmet', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(
      <ConfirmDialog
        open
        onClose={() => {}}
        title="Suspendre le commerçant"
        confirmLabel="Suspendre"
        tone="danger"
        reasonLabel="Motif"
        onConfirm={onConfirm}
      />,
    )
    const confirm = screen.getByRole('button', { name: 'Suspendre' })
    expect(confirm).toBeDisabled()

    await user.type(screen.getByLabelText('Motif'), '  Impayé depuis 15 jours  ')
    expect(confirm).toBeEnabled()
    await user.click(confirm)
    expect(onConfirm).toHaveBeenCalledWith('Impayé depuis 15 jours')
  })

  it('confirme directement sans motif quand aucun n\'est demandé', async () => {
    const onConfirm = vi.fn()
    render(<ConfirmDialog open onClose={() => {}} title="Annuler la demande" confirmLabel="Oui, annuler" onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole('button', { name: 'Oui, annuler' }))
    expect(onConfirm).toHaveBeenCalledWith(undefined)
  })
})
