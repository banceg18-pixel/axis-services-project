import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataTable, type Column, type SortState } from './DataTable'
import { Pagination } from './Pagination'
import { EmptyState } from './Feedback'
import { CopyField } from './CopyField'
import { StatusBadge } from './Badge'

interface Row {
  id: string
  name: string
}

const columns: Column<Row>[] = [{ key: 'name', header: 'Nom', cell: (r) => r.name, sortable: true }]
const rows: Row[] = [
  { id: '1', name: 'Alpha' },
  { id: '2', name: 'Bravo' },
]

function table() {
  return screen.getByRole('table', { name: 'Liste' })
}

describe('DataTable', () => {
  it('affiche les lignes', () => {
    render(<DataTable caption="Liste" columns={columns} rows={rows} getRowId={(r) => r.id} empty={null} />)
    expect(within(table()).getByText('Alpha')).toBeInTheDocument()
    expect(within(table()).getByText('Bravo')).toBeInTheDocument()
  })

  it('affiche l\'état vide quand il n\'y a aucune ligne', () => {
    render(
      <DataTable caption="Liste" columns={columns} rows={[]} getRowId={(r) => r.id} empty={<EmptyState title="Aucun paiement" />} />,
    )
    expect(screen.getByText('Aucun paiement')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('affiche des squelettes pendant le chargement', () => {
    render(<DataTable caption="Liste" columns={columns} rows={undefined} loading getRowId={(r) => r.id} empty={null} />)
    expect(within(table()).queryByText('Alpha')).not.toBeInTheDocument()
    expect(table().closest('[aria-busy="true"]')).not.toBeNull()
  })

  it('demande le tri au parent et reflète aria-sort', async () => {
    function Sorted() {
      const [sort, setSort] = useState<SortState | undefined>(undefined)
      return <DataTable caption="Liste" columns={columns} rows={rows} getRowId={(r) => r.id} empty={null} sort={sort} onSortChange={setSort} />
    }
    render(<Sorted />)
    const header = within(table()).getByRole('columnheader', { name: /Nom/ })
    expect(header).toHaveAttribute('aria-sort', 'none')
    await userEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
  })

  it('ouvre une ligne au clavier', async () => {
    const onRowClick = vi.fn()
    render(<DataTable caption="Liste" columns={columns} rows={rows} getRowId={(r) => r.id} empty={null} onRowClick={onRowClick} />)
    within(table()).getByRole('button', { name: 'Alpha' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenCalledWith(rows[0])
  })
})

describe('Pagination', () => {
  it('désactive Précédent sur la première page et change de page', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} total={42} />)
    expect(screen.getByText(/Page 1 sur 3 · 42 éléments/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Précédent/ })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: /Suivant/ }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('désactive Suivant sur la dernière page', () => {
    render(<Pagination page={3} pageCount={3} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: /Suivant/ })).toBeDisabled()
  })
})

describe('CopyField', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('copie la valeur et confirme', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    render(<CopyField value="TXYZ-adresse" copyLabel="Copier l'adresse" />)
    await user.click(screen.getByRole('button', { name: "Copier l'adresse" }))
    expect(writeText).toHaveBeenCalledWith('TXYZ-adresse')
    expect(await screen.findByRole('button', { name: /Copié/ })).toBeInTheDocument()
  })

  it('signale un échec de copie', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('refus'))
    render(<CopyField value="TXYZ" />)
    await user.click(screen.getByRole('button', { name: 'Copier' }))
    expect(await screen.findByText('Copie impossible')).toBeInTheDocument()
  })
})

describe('StatusBadge', () => {
  it.each([
    ['pending', 'En attente'],
    ['detected', 'Détecté'],
    ['confirming', 'Confirmation…'],
    ['confirmed', 'Confirmé'],
    ['underpaid', 'Montant insuffisant'],
    ['overpaid', 'Montant excédentaire'],
    ['expired', 'Expiré'],
    ['failed', 'Échoué'],
    ['cancelled', 'Annulé'],
    ['review_required', 'Vérification manuelle'],
  ] as const)('paiement %s → « %s »', (status, label) => {
    render(<StatusBadge kind="payment" status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it.each([
    ['draft', 'Brouillon'],
    ['issued', 'Émise'],
    ['partially_paid', 'Partiellement réglée'],
    ['paid', 'Réglée'],
    ['overdue', 'En retard'],
    ['cancelled', 'Annulée'],
    ['disputed', 'Contestée'],
  ] as const)('facture %s → « %s »', (status, label) => {
    render(<StatusBadge kind="invoice" status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('reste lisible pour un statut inconnu renvoyé par le serveur', () => {
    render(<StatusBadge kind="payment" status={'nouveau_statut' as never} />)
    expect(screen.getByText('nouveau_statut')).toBeInTheDocument()
  })
})
