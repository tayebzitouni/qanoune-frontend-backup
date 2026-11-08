import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useRouter } from 'next/router'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import Page from '@/pages/inscription/client'

vi.mock('next/router', () => ({ useRouter: vi.fn() }))
vi.mock('@/axios', () => ({ default: { post: vi.fn() } }))
vi.mock('@/components/session/SessionProvider', () => ({
  useSession: () => ({
    session: null,
    loading: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
  signInHref: (next: string) => `/login?next=${encodeURIComponent(next)}`,
  useReturnTo: () => '/mon-espace',
}))

const mockRouter = () =>
  (useRouter as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    query: {},
    replace: vi.fn(),
    push: vi.fn(),
  })

const button = () =>
  screen.getByRole('button', {
    name: 'Créer mon compte',
  }) as HTMLButtonElement

const fillIdentity = () => {
  fireEvent.change(screen.getByLabelText('Prénom'), {
    target: { value: 'Taybe' },
  })
  fireEvent.change(screen.getByLabelText('Nom de famille'), {
    target: { value: 'Zitouni' },
  })
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'tes@juridilab.com' },
  })
  fireEvent.change(screen.getByLabelText('Mot de passe'), {
    target: { value: 'TestPass123' },
  })
  fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), {
    target: { value: 'TestPass123' },
  })
  fireEvent.change(screen.getByLabelText('Ville'), {
    target: { value: 'Votre ville' },
  })
}

afterEach(cleanup)

/*
 * The symptom this guards: a browser that ticks the consent box visually (an
 * extension, autofill) without telling React leaves `consent` false — the
 * click does nothing, with no clue why. The fix is to always say what is
 * missing once the person has tried, and to never offer a button that looks
 * live but is not.
 */
describe('the “Créer mon compte” form', () => {
  it('says nothing is wrong before the first attempt', () => {
    mockRouter()
    render(<Page countries={[]} cities={[]} />)
    expect(screen.queryByText(/Cochez la case/)).toBeNull()
    expect(button().disabled).toBe(false)
  })

  it('names the missing consent instead of a silent click', () => {
    mockRouter()
    render(<Page countries={[]} cities={[]} />)
    fillIdentity()

    fireEvent.click(button())

    expect(
      screen.getByText(
        'Cochez la case d’acceptation des conditions pour continuer.',
      ),
    ).toBeTruthy()
    expect(button().disabled).toBe(true)
  })

  it('re-enables the button and clears the message once consent is given', () => {
    mockRouter()
    render(<Page countries={[]} cities={[]} />)
    fillIdentity()
    fireEvent.click(button())
    expect(screen.getByText(/Cochez la case/)).toBeTruthy()

    fireEvent.click(screen.getByRole('checkbox'))

    expect(screen.queryByText(/Cochez la case/)).toBeNull()
    expect(button().disabled).toBe(false)
  })
})
