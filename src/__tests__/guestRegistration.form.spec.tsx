import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { GuestRegistrationError } from '@/api/eventRegistration.api'
import GuestRegistrationForm from '@/components/Lawasis/GuestRegistrationForm'
import type { LibraryItem } from '@/components/Lawasis/library'

const api = vi.hoisted(() => ({
  guestForm: vi.fn(),
  registerAsGuest: vi.fn(),
  emailHasAccount: vi.fn(),
}))

vi.mock('@/api/eventRegistration.api', async (original) => {
  const real = await original<typeof import('@/api/eventRegistration.api')>()
  return {
    ...real,
    default: {
      guestForm: api.guestForm,
      registerAsGuest: api.registerAsGuest,
    },
  }
})
vi.mock('@/api/booking.api', async (original) => {
  const real = await original<typeof import('@/api/booking.api')>()
  return {
    ...real,
    default: { emailHasAccount: api.emailHasAccount },
  }
})

const FREE = {
  id: 'e1',
  title: 'Juris Meet-up',
  price: 0,
  priceDzd: 0,
} as unknown as LibraryItem
const PAID = {
  id: 'e2',
  title: 'Workshop',
  price: 50,
  priceDzd: 7000,
} as unknown as LibraryItem

const open = { decision: { ok: true } }
const freeForm = { ...open, options: [] }
const paidForm = {
  ...open,
  options: [
    {
      currency: 'DZD',
      gateway: 'satim',
      amount: 7000,
      available: true,
      label: '7 000 DZD',
    },
    {
      currency: 'EUR',
      gateway: 'mollie',
      amount: 50,
      available: true,
      label: '50 €',
    },
  ],
}

const registration = {
  id: 'r1',
  trackingCode: 'EVT-ABCD2345',
  status: 'confirmed',
}

const show = (item: LibraryItem, onRegistered = vi.fn()) => {
  render(
    <GuestRegistrationForm
      item={item}
      countries={['Algérie', 'France', 'Belgique']}
      here='/evenements/e1'
      onRegistered={onRegistered}
    />,
  )
  return onRegistered
}

const fill = (over: Record<string, string> = {}) => {
  const values: Record<string, string> = {
    Prénom: 'Nadia',
    'Nom de famille': 'Benali',
    E_mail: 'Nadia@Example.com',
    Téléphone: '0555 12 34 56',
    Ville: 'Alger',
    ...over,
  }
  fireEvent.change(screen.getByLabelText('Prénom'), {
    target: { value: values.Prénom },
  })
  fireEvent.change(screen.getByLabelText('Nom de famille'), {
    target: { value: values['Nom de famille'] },
  })
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: values.E_mail },
  })
  fireEvent.change(screen.getByLabelText('Téléphone'), {
    target: { value: values.Téléphone },
  })
  fireEvent.change(screen.getByLabelText('Ville'), {
    target: { value: values.Ville },
  })
}

const accept = () =>
  fireEvent.click(screen.getByRole('checkbox', { name: /j’accepte les/i }))

const send = (name = /je m’inscris/i) =>
  fireEvent.click(screen.getByRole('button', { name }))

let assign: ReturnType<typeof vi.fn>

beforeEach(() => {
  api.guestForm.mockReset().mockResolvedValue(freeForm)
  api.registerAsGuest.mockReset()
  api.emailHasAccount.mockReset().mockResolvedValue(false)
  assign = vi.fn()
  Object.defineProperty(window, 'location', {
    value: { assign },
    writable: true,
  })
})

afterEach(() => {
  cleanup()
})

describe('the small form of a visitor with no account', () => {
  it('asks for who they are, not for a password or an account', async () => {
    show(FREE)
    expect(await screen.findByLabelText('Prénom')).toBeTruthy()
    ;['Nom de famille', 'E-mail', 'Téléphone', 'Pays', 'Ville'].forEach(
      (label) => expect(screen.getByLabelText(label)).toBeTruthy(),
    )
    expect(screen.queryByLabelText(/mot de passe/i)).toBeNull()
    expect(screen.getByText(/aucun compte à créer/i)).toBeTruthy()
  })

  it('registers a free event at once with what was typed', async () => {
    api.registerAsGuest.mockResolvedValue({
      registration,
      redirectUrl: null,
    })
    const onRegistered = show(FREE)
    await screen.findByLabelText('Prénom')
    fill()
    accept()
    send()

    await waitFor(() =>
      expect(api.registerAsGuest).toHaveBeenCalledWith(
        'e1',
        {
          firstName: 'Nadia',
          lastName: 'Benali',
          email: 'nadia@example.com',
          phone: '+213555123456',
          country: 'Algérie',
          city: 'Alger',
          consent: true,
        },
        undefined,
      ),
    )
    await waitFor(() =>
      expect(onRegistered).toHaveBeenCalledWith(
        registration,
        'nadia@example.com',
        false,
      ),
    )
    expect(assign).not.toHaveBeenCalled()
  })

  it('says the registration was added to the space the address already had', async () => {
    api.registerAsGuest.mockResolvedValue({
      registration,
      redirectUrl: null,
      existingAccount: true,
    })
    const onRegistered = show(FREE)
    await screen.findByLabelText('Prénom')
    fill()
    accept()
    send()
    await waitFor(() =>
      expect(onRegistered).toHaveBeenCalledWith(
        registration,
        'nadia@example.com',
        true,
      ),
    )
  })

  it('shows what is wrong beside each field and sends nothing', async () => {
    show(FREE)
    await screen.findByLabelText('Prénom')
    send()
    expect(await screen.findByText('Indiquez votre prénom.')).toBeTruthy()
    expect(screen.getByText('Indiquez votre nom de famille.')).toBeTruthy()
    expect(screen.getByText('Adresse e-mail invalide.')).toBeTruthy()
    expect(screen.getByText('Numéro de téléphone invalide.')).toBeTruthy()
    expect(screen.getByText('Indiquez votre ville.')).toBeTruthy()
    expect(
      screen.getByText('Acceptez les conditions pour vous inscrire.'),
    ).toBeTruthy()
    expect(api.registerAsGuest).not.toHaveBeenCalled()
  })

  it('offers both ways to pay a paid event, starting from the country', async () => {
    api.guestForm.mockResolvedValue(paidForm)
    show(PAID)
    await screen.findByLabelText('Prénom')
    const dinars = screen.getByRole('radio', { name: /CIB/i })
    const euros = screen.getByRole('radio', { name: /carte bancaire/i })
    expect((dinars as HTMLInputElement).checked).toBe(true)
    expect((euros as HTMLInputElement).checked).toBe(false)

    fireEvent.change(screen.getByLabelText('Pays'), {
      target: { value: 'France' },
    })
    await waitFor(() => expect((euros as HTMLInputElement).checked).toBe(true))
  })

  it('keeps the way to pay the visitor chose when the country changes', async () => {
    api.guestForm.mockResolvedValue(paidForm)
    show(PAID)
    await screen.findByLabelText('Prénom')
    fireEvent.click(screen.getByRole('radio', { name: /carte bancaire/i }))
    fireEvent.change(screen.getByLabelText('Pays'), {
      target: { value: 'Algérie' },
    })
    expect(
      (
        screen.getByRole('radio', {
          name: /carte bancaire/i,
        }) as HTMLInputElement
      ).checked,
    ).toBe(true)
  })

  it('takes a paid event to the payment page of the way chosen', async () => {
    api.guestForm.mockResolvedValue(paidForm)
    api.registerAsGuest.mockResolvedValue({
      registration: { ...registration, status: 'pending' },
      redirectUrl: 'https://pay.example/checkout/123',
    })
    const onRegistered = show(PAID)
    await screen.findByLabelText('Prénom')
    fill()
    fireEvent.click(screen.getByRole('radio', { name: /carte bancaire/i }))
    accept()
    send(/payer 50 €/i)

    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://pay.example/checkout/123'),
    )
    // Only the currency is sent about the price: no amount, no rail.
    const [, sent, currency] = api.registerAsGuest.mock.calls[0]
    expect(currency).toBe('EUR')
    expect(Object.keys(sent).sort()).toEqual([
      'city',
      'consent',
      'country',
      'email',
      'firstName',
      'lastName',
      'phone',
    ])
    expect(onRegistered).not.toHaveBeenCalled()
  })

  it('still offers to sign in when the server cannot add it to the space', async () => {
    api.registerAsGuest.mockRejectedValue(
      new GuestRegistrationError(
        'Cette adresse e-mail a déjà un espace Qanoune : connectez-vous.',
        409,
        'EMAIL_HAS_ACCOUNT',
      ),
    )
    show(FREE)
    await screen.findByLabelText('Prénom')
    fill()
    accept()
    send()
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toMatch(/espace Qanoune/)
    expect(
      screen.getByRole('link', { name: 'Me connecter' }).getAttribute('href'),
    ).toBe('/login?next=%2Fevenements%2Fe1')
  })

  it('tells as soon as the address is left that it will join the existing space', async () => {
    api.emailHasAccount.mockResolvedValue(true)
    show(FREE)
    await screen.findByLabelText('Prénom')
    const email = screen.getByLabelText('E-mail')
    fireEvent.change(email, { target: { value: 'pro@example.com' } })
    fireEvent.blur(email)
    expect(
      await screen.findByText(/sera ajoutée automatiquement/i),
    ).toBeTruthy()
    expect(api.emailHasAccount).toHaveBeenCalledWith('pro@example.com')
  })

  it('does not look an address up before it is one', async () => {
    show(FREE)
    await screen.findByLabelText('Prénom')
    const email = screen.getByLabelText('E-mail')
    fireEvent.change(email, { target: { value: 'pro@' } })
    fireEvent.blur(email)
    expect(api.emailHasAccount).not.toHaveBeenCalled()
  })

  it('shows the server’s reason when the event can no longer be registered for', async () => {
    api.guestForm.mockResolvedValue({
      decision: {
        ok: false,
        code: 'full',
        message: 'Cet événement est complet.',
      },
      options: [],
    })
    show(FREE)
    expect(await screen.findByText('Cet événement est complet.')).toBeTruthy()
    expect(screen.queryByLabelText('Prénom')).toBeNull()
  })

  it('says so when the event could not be loaded', async () => {
    api.guestForm.mockRejectedValue(new Error('Impossible de charger.'))
    show(FREE)
    expect(await screen.findByText('Impossible de charger.')).toBeTruthy()
  })
})
