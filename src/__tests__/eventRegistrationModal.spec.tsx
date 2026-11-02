import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BookingError } from '@/api/booking.api'
import { Webinar } from '@/api/models/webinar'
import EventRegistrationModal from '@/components/Lawasis/EventRegistrationModal'
import { toLibraryItem } from '@/components/Lawasis/library'

const api = vi.hoisted(() => ({
  form: vi.fn(),
  register: vi.fn(),
}))

const state = vi.hoisted(() => ({
  session: { accountId: 'acc-1', firstName: 'Karim' } as unknown,
}))

vi.mock('@/api/eventRegistration.api', () => ({
  __esModule: true,
  default: api,
}))

vi.mock('@/components/session/SessionProvider', () => ({
  useSession: () => ({ session: state.session, loading: false }),
  signInHref: (returnTo: string) =>
    `/login?next=${encodeURIComponent(returnTo)}`,
}))

vi.mock('next/router', () => ({
  useRouter: () => ({ asPath: '/lawasis?x=1#evenements' }),
}))

const NOW = Date.parse('2026-11-02T12:00:00Z')

const item = (over: Partial<Webinar> = {}) =>
  toLibraryItem(
    {
      id: 'e1',
      title: 'Juris Meet-up Alger',
      subtitle: 'Les contrats en pratique',
      startsAt: '2026-12-11T17:00:00Z',
      endsAt: '2026-12-11T20:00:00Z',
      mediaType: 'webinar',
      price: 0,
      tags: [],
      ...over,
    } as unknown as Webinar,
    NOW,
  )

const attendee = {
  name: 'Karim Mansouri',
  email: 'karim@example.test',
  phone: '+213550000000',
}

const form = (over: Record<string, unknown> = {}) => ({
  event: { id: 'e1', title: 'Juris Meet-up Alger', startAt: '', endAt: null },
  attendee,
  decision: { ok: true },
  quote: { kind: 'free' },
  registration: null,
  ...over,
})

const registration = (over: Record<string, unknown> = {}) => ({
  id: 'r1',
  trackingCode: 'EVT-ABCD2345',
  status: 'confirmed',
  event: { id: 'e1', title: 'Juris Meet-up Alger', startAt: '', endAt: null },
  amount: null,
  currency: null,
  paymentState: 'free',
  createdAt: '',
  confirmedAt: '',
  ...over,
})

const open = (over: Partial<Webinar> = {}) =>
  render(
    <EventRegistrationModal
      item={item(over)}
      onClose={vi.fn()}
      onChanged={vi.fn()}
    />,
  )

const assign = vi.fn()

beforeEach(() => {
  api.form.mockReset()
  api.register.mockReset()
  assign.mockReset()
  state.session = { accountId: 'acc-1', firstName: 'Karim' }
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { ...window.location, assign },
  })
})

afterEach(cleanup)

describe('the registration dialog', () => {
  it('asks a visitor who is not signed in to sign in, and comes back to the events', async () => {
    state.session = null
    open()
    const link = await screen.findByRole('link', {
      name: /se connecter ou créer un compte/i,
    })
    expect(link.getAttribute('href')).toBe(
      `/login?next=${encodeURIComponent('/lawasis?x=1#evenements')}`,
    )
    expect(api.form).not.toHaveBeenCalled()
  })

  it('shows what the server says: the account’s details, and nothing to type', async () => {
    api.form.mockResolvedValue(form())
    const { baseElement } = open()
    expect(await screen.findByText('Karim Mansouri')).toBeTruthy()
    expect(screen.getByText('karim@example.test')).toBeTruthy()
    expect(screen.getByText('+213550000000')).toBeTruthy()
    // the account’s details are not asked again
    expect(
      baseElement.querySelectorAll('input, textarea, select'),
    ).toHaveLength(0)
    expect(api.form).toHaveBeenCalledWith('e1')
  })

  it('registers for a free event with one confirmation, and says the person is registered', async () => {
    api.form.mockResolvedValue(form())
    api.register.mockResolvedValue({
      registration: registration(),
      redirectUrl: null,
    })
    const onChanged = vi.fn()
    render(
      <EventRegistrationModal
        item={item()}
        onClose={vi.fn()}
        onChanged={onChanged}
      />,
    )
    fireEvent.click(
      await screen.findByRole('button', { name: /confirmer mon inscription/i }),
    )
    expect(await screen.findByText(/vous êtes inscrit/i)).toBeTruthy()
    expect(screen.getByText('EVT-ABCD2345')).toBeTruthy()
    expect(api.register).toHaveBeenCalledTimes(1)
    expect(onChanged).toHaveBeenCalledWith(registration())
    expect(assign).not.toHaveBeenCalled()
  })

  it('never sends an amount: registering takes the event and nothing else', async () => {
    api.form.mockResolvedValue(
      form({
        quote: {
          kind: 'paid',
          amount: 3500,
          currency: 'DZD',
          label: '3 500 DZD',
        },
      }),
    )
    api.register.mockResolvedValue({
      registration: registration({ status: 'pending' }),
      redirectUrl: 'https://pay.example/checkout/abc',
    })
    open({ price: 50, priceDzd: 3500 })
    fireEvent.click(await screen.findByRole('button', { name: /payer/i }))
    await waitFor(() => expect(api.register).toHaveBeenCalledTimes(1))
    expect(api.register.mock.calls[0]).toEqual(['e1'])
  })

  it('shows the price the server resolved, in its currency, and sends the payer to pay', async () => {
    api.form.mockResolvedValue(
      form({
        quote: {
          kind: 'paid',
          amount: 3500,
          currency: 'DZD',
          label: '3 500 DZD',
        },
      }),
    )
    api.register.mockResolvedValue({
      registration: registration({
        status: 'pending',
        amount: 3500,
        currency: 'DZD',
        paymentState: 'pending',
      }),
      redirectUrl: 'https://pay.example/checkout/abc',
    })
    // the card says 50 € ; the server quotes dinars for this payer: the server wins
    open({ price: 50, priceDzd: 3500 })
    const button = await screen.findByRole('button', {
      name: /payer 3 500 dzd et m’inscrire/i,
    })
    expect(screen.queryByText(/50 €/)).toBeTruthy() // in the header, the public price
    expect(screen.getByText('3 500 DZD')).toBeTruthy()
    fireEvent.click(button)
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://pay.example/checkout/abc'),
    )
  })

  it('does not say the person is registered for a paid event until the payment says so', async () => {
    api.form.mockResolvedValue(
      form({
        quote: { kind: 'paid', amount: 50, currency: 'EUR', label: '50 €' },
      }),
    )
    api.register.mockResolvedValue({
      registration: registration({ status: 'pending' }),
      redirectUrl: 'https://pay.example/checkout/abc',
    })
    open({ price: 50 })
    fireEvent.click(await screen.findByRole('button', { name: /payer 50 €/i }))
    await waitFor(() => expect(assign).toHaveBeenCalled())
    expect(screen.queryByText(/vous êtes inscrit/i)).toBeNull()
  })

  it('tells someone who is already registered, with their code, and offers no second registration', async () => {
    api.form.mockResolvedValue(
      form({
        decision: {
          ok: false,
          code: 'already_registered',
          message: 'Déjà inscrit',
        },
        registration: registration(),
      }),
    )
    open()
    expect(await screen.findByText(/vous êtes déjà inscrit/i)).toBeTruthy()
    expect(screen.getByText('EVT-ABCD2345')).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /confirmer|payer/i }),
    ).toBeNull()
  })

  it('offers to resume the payment of an unpaid registration', async () => {
    api.form.mockResolvedValue(
      form({
        decision: {
          ok: false,
          code: 'payment_pending',
          message: 'Paiement en attente',
        },
        quote: { kind: 'paid', amount: 50, currency: 'EUR', label: '50 €' },
        registration: registration({ status: 'pending' }),
      }),
    )
    open({ price: 50 })
    expect(
      await screen.findByRole('button', { name: /reprendre le paiement/i }),
    ).toBeTruthy()
  })

  it('gives the reason and no button when the event is full or closed', async () => {
    api.form.mockResolvedValue(
      form({
        decision: {
          ok: false,
          code: 'full',
          message: 'Cet événement est complet.',
        },
      }),
    )
    open()
    expect(await screen.findByText('Cet événement est complet.')).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /confirmer|payer/i }),
    ).toBeNull()
  })

  it('does not offer a paid event that cannot be paid in the person’s currency', async () => {
    api.form.mockResolvedValue(
      form({
        quote: {
          kind: 'unavailable',
          reason: 'Le prix en dinars de cet événement n’est pas encore fixé.',
        },
      }),
    )
    open({ price: 50 })
    expect(await screen.findByText(/prix en dinars/i)).toBeTruthy()
    const button = screen.getByRole('button', { name: /m’inscrire|confirmer/i })
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })

  it('shows the server’s refusal and stays put when registering fails', async () => {
    api.form.mockResolvedValue(form())
    api.register.mockRejectedValue(
      new BookingError('Vous êtes déjà inscrit(e) à cet événement.', 409),
    )
    open()
    fireEvent.click(
      await screen.findByRole('button', { name: /confirmer mon inscription/i }),
    )
    expect(
      await screen.findByText('Vous êtes déjà inscrit(e) à cet événement.'),
    ).toBeTruthy()
    expect(assign).not.toHaveBeenCalled()
  })

  it('falls back to the sign-in prompt when the session turns out to be over', async () => {
    api.form.mockRejectedValue(new BookingError('Connexion requise', 401))
    open()
    expect(
      await screen.findByRole('link', { name: /se connecter/i }),
    ).toBeTruthy()
  })
})
