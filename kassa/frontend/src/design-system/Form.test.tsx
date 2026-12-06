import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Field, Input } from './Field'
import { Switch } from './Switch'
import { OtpInput } from './Controls'

describe('Field', () => {
  it('relie le libellé et l\'aide au contrôle', () => {
    render(
      <Field label="Nom commercial" help="Affiché à vos clients.">
        <Input />
      </Field>,
    )
    const input = screen.getByLabelText('Nom commercial')
    expect(input).toHaveAccessibleDescription('Affiché à vos clients.')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('signale l\'erreur au lieu de l\'aide', () => {
    render(
      <Field label="Adresse TRON" help="Aide" error="Adresse invalide.">
        <Input />
      </Field>,
    )
    const input = screen.getByLabelText('Adresse TRON')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveClass('ks-input--invalid')
    expect(input).toHaveAccessibleDescription('Adresse invalide.')
    expect(screen.queryByText('Aide')).not.toBeInTheDocument()
  })
})

function ControlledSwitch() {
  const [on, setOn] = useState(false)
  return <Switch checked={on} onChange={setOn} label="Notifications" />
}

describe('Switch', () => {
  it('bascule au clavier (Espace et Entrée)', async () => {
    const user = userEvent.setup()
    render(<ControlledSwitch />)
    const control = screen.getByRole('switch', { name: 'Notifications' })
    expect(control).toHaveAttribute('aria-checked', 'false')

    await user.tab()
    expect(control).toHaveFocus()
    await user.keyboard(' ')
    expect(control).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{Enter}')
    expect(control).toHaveAttribute('aria-checked', 'false')
  })
})

function ControlledOtp() {
  const [value, setValue] = useState('')
  return (
    <>
      <OtpInput value={value} onChange={setValue} />
      <output data-testid="value">{value}</output>
    </>
  )
}

describe('OtpInput', () => {
  it('avance automatiquement et ignore les caractères non numériques', async () => {
    const user = userEvent.setup()
    render(<ControlledOtp />)
    await user.click(screen.getByLabelText('Chiffre 1 sur 6'))
    await user.keyboard('4a8')
    expect(screen.getByTestId('value')).toHaveTextContent('48')
    expect(screen.getByLabelText('Chiffre 3 sur 6')).toHaveFocus()
  })

  it('revient en arrière avec Retour arrière', async () => {
    const user = userEvent.setup()
    render(<ControlledOtp />)
    await user.click(screen.getByLabelText('Chiffre 1 sur 6'))
    await user.keyboard('12{Backspace}')
    expect(screen.getByTestId('value')).toHaveTextContent('1')
    expect(screen.getByLabelText('Chiffre 2 sur 6')).toHaveFocus()
  })

  it('accepte un code collé', async () => {
    const user = userEvent.setup()
    render(<ControlledOtp />)
    await user.click(screen.getByLabelText('Chiffre 1 sur 6'))
    await user.paste('123 456')
    expect(screen.getByTestId('value')).toHaveTextContent('123456')
  })
})
