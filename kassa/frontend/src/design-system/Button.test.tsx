import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('déclenche onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Créer</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Créer' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('bloque les clics et signale l\'attente pendant le chargement', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Enregistrer
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Enregistrer' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('n\'agit pas lorsqu\'il est désactivé', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Révoquer
      </Button>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Révoquer' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('applique les classes de variante et de taille de la référence', () => {
    render(
      <Button variant="danger" size="sm" block>
        Supprimer
      </Button>,
    )
    expect(screen.getByRole('button')).toHaveClass('ks-btn', 'ks-btn--danger', 'ks-btn--sm', 'ks-btn--block')
  })

  it('est de type button par défaut (pas de soumission involontaire)', () => {
    render(<Button>Action</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })
})
