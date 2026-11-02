import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import EventRegistrations from '@/components/Admin/EventRegistrations'

const admin = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }))

vi.mock('@/api/admin.api', () => ({ AdminAPI: admin }))

const row = (over: Record<string, unknown> = {}) => ({
  id: 'r1',
  trackingCode: 'EVT-ABCD2345',
  status: 'confirmed',
  attendee: {
    name: 'Karim Mansouri',
    email: 'karim@example.test',
    phone: '+213550000000',
    accountId: 'acc-1',
  },
  createdAt: '2026-11-02T10:00:00.000Z',
  confirmedAt: '2026-11-02T10:00:00.000Z',
  attendedAt: null,
  cancelReason: null,
  amount: null,
  currency: null,
  payment: null,
  ...over,
})

const data = (list: unknown[], over: Record<string, unknown> = {}) => ({
  event: { title: 'Juris Meet-up', capacity: 60, isRegistrationOpen: true },
  summary: {
    total: list.length,
    pending: 0,
    confirmed: list.length,
    attended: 0,
    cancelled: 0,
    full: false,
  },
  list,
  ...over,
})

const item = {
  id: 'e1',
  title: 'Juris Meet-up',
  registrations: { held: 2, confirmed: 2, total: 2 },
}

const show = async () => {
  render(<EventRegistrations item={item as never} />)
  fireEvent.click(screen.getByRole('button', { name: /inscriptions \(2\)/i }))
}

beforeEach(() => {
  admin.get.mockReset()
  admin.put.mockReset()
  admin.put.mockResolvedValue({})
  vi.stubGlobal('confirm', vi.fn().mockReturnValue(true))
  window.confirm = vi.fn().mockReturnValue(true)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('the registrations of an event, in the back-office', () => {
  it('shows the count on the button and loads the list only when it is opened', async () => {
    admin.get.mockResolvedValue(data([row()]))
    render(<EventRegistrations item={item as never} />)
    expect(
      screen.getByRole('button', { name: /inscriptions \(2\)/i }),
    ).toBeTruthy()
    expect(admin.get).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /inscriptions/i }))
    await screen.findByText('Karim Mansouri')
    expect(admin.get).toHaveBeenCalledWith('event-registrations/admin/event/e1')
  })

  it('identifies each attendee: name, contact, account, date, code, status and payment', async () => {
    admin.get.mockResolvedValue(
      data([
        row(),
        row({
          id: 'r2',
          status: 'pending',
          trackingCode: 'EVT-ZZZZ2222',
          attendee: {
            name: 'Nahla Felag',
            email: 'nahla@example.test',
            phone: null,
            accountId: 'acc-2',
          },
          amount: 50,
          currency: 'EUR',
          payment: {
            status: 'pending',
            gateway: 'mollie',
            reference: 'REF',
            paidAt: null,
          },
        }),
      ]),
    )
    await show()
    expect(await screen.findByText('Karim Mansouri')).toBeTruthy()
    expect(screen.getByText(/karim@example.test/)).toBeTruthy()
    expect(screen.getByText(/compte : acc-1/i)).toBeTruthy()
    expect(screen.getByText(/EVT-ABCD2345/)).toBeTruthy()
    expect(screen.getByText('Confirmée')).toBeTruthy()
    expect(screen.getByText(/gratuit/i)).toBeTruthy()
    expect(screen.getByText('En attente de paiement')).toBeTruthy()
    expect(
      screen.getByText(/50 € — En attente \(Carte bancaire \(Mollie\)\)/),
    ).toBeTruthy()
  })

  it('says how many places are taken, and when the event is full or registration is closed', async () => {
    admin.get.mockResolvedValue(
      data([row()], {
        summary: {
          total: 60,
          pending: 0,
          confirmed: 60,
          attended: 0,
          cancelled: 0,
          full: true,
        },
        event: { title: 'x', capacity: 60, isRegistrationOpen: false },
      }),
    )
    await show()
    expect(await screen.findByText(/60 \/ 60 places — complet/)).toBeTruthy()
    expect(screen.getByText(/inscriptions closes/i)).toBeTruthy()
  })

  it('marks a person present, and reloads', async () => {
    admin.get.mockResolvedValue(data([row()]))
    await show()
    fireEvent.click(
      await screen.findByRole('button', { name: /marquer présent/i }),
    )
    await waitFor(() =>
      expect(admin.put).toHaveBeenCalledWith(
        'event-registrations/admin/r1/status',
        { status: 'attended' },
      ),
    )
    await waitFor(() => expect(admin.get).toHaveBeenCalledTimes(2))
  })

  it('cancels a registration only after confirmation, and warns that a payment is not refunded', async () => {
    admin.get.mockResolvedValue(data([row({ amount: 50, currency: 'EUR' })]))
    await show()
    ;(window.confirm as ReturnType<typeof vi.fn>).mockReturnValueOnce(false)
    fireEvent.click(
      await screen.findByRole('button', { name: /annuler l’inscription/i }),
    )
    expect(admin.put).not.toHaveBeenCalled()
    expect(
      (window.confirm as ReturnType<typeof vi.fn>).mock.calls[0][0],
    ).toMatch(/remboursée/)

    fireEvent.click(
      screen.getByRole('button', { name: /annuler l’inscription/i }),
    )
    await waitFor(() =>
      expect(admin.put).toHaveBeenCalledWith(
        'event-registrations/admin/r1/status',
        { status: 'cancelled' },
      ),
    )
  })

  it('offers no action on a cancelled registration, and says why it was cancelled', async () => {
    admin.get.mockResolvedValue(
      data([
        row({
          status: 'cancelled',
          cancelReason: 'Paiement refusé ou abandonné',
        }),
      ]),
    )
    await show()
    expect(await screen.findByText('Paiement refusé ou abandonné')).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /annuler l’inscription|marquer/i }),
    ).toBeNull()
  })

  it('says so when nobody has registered, and shows a failure instead of an empty list', async () => {
    admin.get.mockResolvedValueOnce(data([]))
    await show()
    expect(
      await screen.findByText(/personne ne s’est encore inscrit/i),
    ).toBeTruthy()
    cleanup()
    admin.get.mockRejectedValueOnce(new Error('Chargement impossible'))
    await show()
    expect(await screen.findByText('Chargement impossible')).toBeTruthy()
  })
})
