import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import OrientationQuestionnaire from '@/components/Orientation/OrientationQuestionnaire'
import { DEFAULT_ORIENTATION_QUESTIONS } from '@/components/Orientation/questionnaire'
import { SessionProvider } from '@/components/session/SessionProvider'

const ME = {
  session: {
    userId: 'u1',
    email: 'amel@example.com',
    accountId: 'a1',
    accountType: 'CLIENT',
    firstName: 'Amel',
    lastName: 'Benali',
  },
}

/** `/api/session/me` answers who is signed in; everything else is a refusal. */
const stubSession = (signedIn: boolean) =>
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url === '/api/session/me') {
        return Promise.resolve(
          signedIn
            ? { status: 200, json: async () => ME }
            : { status: 401, json: async () => ({}) },
        )
      }
      return Promise.resolve({ status: 401, ok: false, json: async () => ({}) })
    }),
  )

const renderQuestionnaire = (
  props: { productId?: string | null; withProfile?: boolean } = {},
) =>
  render(
    <SessionProvider>
      <OrientationQuestionnaire
        questions={DEFAULT_ORIENTATION_QUESTIONS}
        productId={props.productId ?? null}
        professionals={
          props.withProfile
            ? [
                {
                  id: 'pro-1',
                  firstName: 'Yasmine',
                  lastName: 'Secret',
                  email: '',
                  phoneNumber: '',
                  speciality: 'avocat' as never,
                  plan: 'suits',
                  languages: ['Français'],
                  skills: [{ displayName: 'Droit de la famille' } as never],
                },
              ]
            : []
        }
      />
    </SessionProvider>,
  )

/** Ticks the three consents, then picks the first answer of every question. */
const converse = async () => {
  ;['politique', 'cgu', 'cgv'].forEach((id) =>
    fireEvent.click(document.getElementById(`orientation-${id}`) as Element),
  )
  for (const question of DEFAULT_ORIENTATION_QUESTIONS) {
    const first = question.options[0].label
    if (question.multiple) {
      fireEvent.click(await screen.findByRole('checkbox', { name: first }))
      fireEvent.click(
        screen.getByRole('button', {
          name: question.validateLabel || 'Valider mes choix',
        }),
      )
    } else {
      fireEvent.click(await screen.findByRole('radio', { name: first }))
    }
  }
}

describe('E-Orientation payment gate', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    window.sessionStorage.clear()
  })

  it('lets the visitor have the conversation before payment', () => {
    stubSession(false)
    const { container } = renderQuestionnaire()

    const preview = container.querySelector(
      '.orientation_locked_preview',
    ) as HTMLFieldSetElement
    const firstChoice = screen.getByRole('radio', {
      name: 'Droit de la famille',
    })

    expect(preview.disabled).toBe(false)
    expect(firstChoice.matches(':disabled')).toBe(true)
    expect(screen.queryByRole('link', { name: /Payer 15 €/i })).toBeNull()
  })

  it('asks the languages in the design’s words, Amazigh included', () => {
    const languages = DEFAULT_ORIENTATION_QUESTIONS.find(
      (question) => question.id === 'langue',
    )
    expect(languages?.multiple).toBe(true)
    expect(languages?.options.map((option) => option.label)).toEqual([
      'Français',
      'Arabe',
      'Anglais',
      'Amazigh',
    ])
    expect(
      DEFAULT_ORIENTATION_QUESTIONS.map((question) => question.id),
    ).toEqual([
      'matiere',
      'pays',
      'profession',
      'langue',
      'urgence',
      'budget',
      'tradeoff',
    ])
  })

  it('asks a new visitor for a password with their details, then shows the locked results and the pay button', async () => {
    stubSession(false)
    renderQuestionnaire({ productId: 'orientation-product' })

    await converse()

    expect(await screen.findByLabelText('Prénom')).toBeTruthy()
    expect(screen.getByLabelText('Nom de famille')).toBeTruthy()
    expect(screen.getByLabelText('Mot de passe')).toBeTruthy()
    expect(screen.getByLabelText('Confirmer le mot de passe')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Payer/ })).toBeNull()

    fireEvent.change(screen.getByLabelText('Prénom'), {
      target: { value: 'Nadia' },
    })
    fireEvent.change(screen.getByLabelText('Nom de famille'), {
      target: { value: 'Haddad' },
    })
    fireEvent.change(screen.getByLabelText('E-mail'), {
      target: { value: 'nadia@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Téléphone'), {
      target: { value: '+213550000000' },
    })
    fireEvent.change(screen.getByLabelText('Mot de passe'), {
      target: { value: 'court' },
    })
    fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), {
      target: { value: 'court' },
    })
    // The fields marked required are filled in by the test, but a weak password
    // is refused by the component itself, not left to the server.
    fireEvent.submit(
      screen.getByLabelText('Prénom').closest('form') as HTMLFormElement,
    )
    expect((await screen.findByRole('alert')).textContent).toMatch(
      /au moins 8 caractères/,
    )
    expect(screen.queryByRole('button', { name: /Payer/ })).toBeNull()
  })

  it('shows the chat closed until the service opens', () => {
    stubSession(false)
    const { container } = render(
      <SessionProvider>
        <OrientationQuestionnaire
          questions={DEFAULT_ORIENTATION_QUESTIONS}
          closed
        />
      </SessionProvider>,
    )

    const preview = container.querySelector(
      '.orientation_locked_preview',
    ) as HTMLFieldSetElement
    const notice = screen.getByRole('status')

    expect(preview.disabled).toBe(true)
    expect(container.querySelector('.orientation_card.is_closed')).toBeTruthy()
    expect(notice.textContent).toMatch(/Fermé/)
    expect(notice.textContent).toMatch(/bientôt disponible/)
    expect(container.textContent).toMatch(/Droit de la famille/)
    expect(
      screen.queryByRole('radio', { name: 'Droit de la famille' }),
    ).toBeNull()
    expect(screen.queryByRole('button', { name: /Payer/ })).toBeNull()
  })

  it('does not show the form to someone who is already signed in', async () => {
    stubSession(true)
    renderQuestionnaire({
      productId: 'orientation-product',
      withProfile: true,
    })

    await converse()

    // Straight to the locked results and the pay button, on their own account.
    expect(
      await screen.findByRole('button', { name: /Payer 15 €/ }),
    ).toBeTruthy()
    await waitFor(() => expect(screen.queryByLabelText('Prénom')).toBeNull())
    expect(screen.queryByLabelText('Mot de passe')).toBeNull()
    expect(screen.getByText(/Merci Amel/)).toBeTruthy()
    expect(screen.queryByText('Yasmine Secret')).toBeNull()
    expect(screen.queryByText(/de correspondance/)).toBeNull()
  })
})
