import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ForgotForm from '@/components/ForgotForm/ForgotForm'
import EmailCodeForm from '@/components/Registration/EmailCodeForm'

const verifyEmailCode = vi.fn()

// The form re-reads the session once the code is accepted (the account opens).
vi.mock('@/components/session/SessionProvider', () => ({
  useSession: () => ({ refresh: () => Promise.resolve(null) }),
}))

vi.mock('@/api/account.api', () => {
  class AccountError extends Error {
    status: number

    constructor(message: string, status: number) {
      super(message)
      this.status = status
    }
  }
  return {
    AccountError,
    default: { verifyEmailCode: (code: string) => verifyEmailCode(code) },
  }
})

const typeCode = (value: string) =>
  fireEvent.change(screen.getByLabelText('Code à 6 chiffres'), {
    target: { value },
  })

describe('the code typed on the e-mail confirmation screen', () => {
  beforeEach(() => verifyEmailCode.mockReset())
  afterEach(cleanup)

  it('waits for six digits before it lets the button send anything', () => {
    render(<EmailCodeForm onConfirmed={() => undefined} />)
    const button = screen.getByRole('button', {
      name: 'Valider le code',
    }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    typeCode('123')
    expect(button.disabled).toBe(true)
    expect(verifyEmailCode).not.toHaveBeenCalled()
  })

  it('sends the code by itself at the sixth digit, once, and reports success', async () => {
    verifyEmailCode.mockResolvedValue(undefined)
    const confirmed = vi.fn()
    render(<EmailCodeForm onConfirmed={confirmed} />)

    typeCode('482913')

    await waitFor(() => expect(confirmed).toHaveBeenCalledTimes(1))
    expect(verifyEmailCode).toHaveBeenCalledTimes(1)
    expect(verifyEmailCode).toHaveBeenCalledWith('482913')
  })

  it('keeps only the digits of what is pasted', async () => {
    verifyEmailCode.mockResolvedValue(undefined)
    render(<EmailCodeForm onConfirmed={() => undefined} />)

    typeCode('482 913')

    await waitFor(() => expect(verifyEmailCode).toHaveBeenCalledWith('482913'))
  })

  it('says what the server said when the code is refused, and lets another be tried', async () => {
    const { AccountError } = await import('@/api/account.api')
    verifyEmailCode
      .mockRejectedValueOnce(new AccountError('Ce code est incorrect.', 400))
      .mockResolvedValueOnce(undefined)
    const confirmed = vi.fn()
    render(<EmailCodeForm onConfirmed={confirmed} />)

    typeCode('000000')
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Ce code est incorrect.',
    )
    expect(confirmed).not.toHaveBeenCalled()

    typeCode('482913')
    await waitFor(() => expect(confirmed).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('forgot password, with the code from the message', () => {
  afterEach(cleanup)

  const setup = () => {
    const requestReset = vi.fn().mockResolvedValue(undefined)
    const resetWithCode = vi.fn().mockResolvedValue(undefined)
    render(
      <ForgotForm requestReset={requestReset} resetWithCode={resetWithCode} />,
    )
    return { requestReset, resetWithCode }
  }

  const askForCode = async (requestReset: ReturnType<typeof vi.fn>) => {
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'amina@cabinet.fr' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    await waitFor(() =>
      expect(requestReset).toHaveBeenCalledWith({ email: 'amina@cabinet.fr' }),
    )
    await screen.findByLabelText('Code à 6 chiffres')
  }

  it('asks for the address first, then for the code and the new password', async () => {
    const { requestReset } = setup()
    await askForCode(requestReset)
    expect(screen.getByLabelText('Nouveau mot de passe')).toBeTruthy()
    expect(screen.getByLabelText('Confirmation')).toBeTruthy()
  })

  it('sends the address, the code and the new password together', async () => {
    const { requestReset, resetWithCode } = setup()
    await askForCode(requestReset)

    fireEvent.change(screen.getByLabelText('Code à 6 chiffres'), {
      target: { value: '482 913' },
    })
    fireEvent.change(screen.getByLabelText('Nouveau mot de passe'), {
      target: { value: 'Qanoune2026' },
    })
    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'Qanoune2026' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Changer le mot de passe' }),
    )

    await waitFor(() =>
      expect(resetWithCode).toHaveBeenCalledWith({
        email: 'amina@cabinet.fr',
        code: '482913',
        newPassword: 'Qanoune2026',
        confirmPassword: 'Qanoune2026',
      }),
    )
    expect(
      await screen.findByText('Votre mot de passe a été changé avec succès !'),
    ).toBeTruthy()
  })

  it('does not send two passwords that differ', async () => {
    const { requestReset, resetWithCode } = setup()
    await askForCode(requestReset)

    fireEvent.change(screen.getByLabelText('Code à 6 chiffres'), {
      target: { value: '482913' },
    })
    fireEvent.change(screen.getByLabelText('Nouveau mot de passe'), {
      target: { value: 'Qanoune2026' },
    })
    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'Autre2026' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Changer le mot de passe' }),
    )

    expect(
      await screen.findByText('Les mots de passe ne correspondent pas'),
    ).toBeTruthy()
    expect(resetWithCode).not.toHaveBeenCalled()
  })

  it('shows the server refusal and stays on the code step', async () => {
    const requestReset = vi.fn().mockResolvedValue(undefined)
    const resetWithCode = vi
      .fn()
      .mockRejectedValue(new Error('Ce code a expiré. Demandez-en un nouveau.'))
    render(
      <ForgotForm requestReset={requestReset} resetWithCode={resetWithCode} />,
    )
    await askForCode(requestReset)

    fireEvent.change(screen.getByLabelText('Code à 6 chiffres'), {
      target: { value: '482913' },
    })
    fireEvent.change(screen.getByLabelText('Nouveau mot de passe'), {
      target: { value: 'Qanoune2026' },
    })
    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'Qanoune2026' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Changer le mot de passe' }),
    )

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Ce code a expiré.',
    )
    expect(screen.getByLabelText('Code à 6 chiffres')).toBeTruthy()
  })
})
