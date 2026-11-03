import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { isSubscriptionPayment } from '@/api/refund.api'
import type { SpacePayment } from '@/api/space.api'
import ManualRefund from '@/components/Admin/ManualRefund'
import RefundAction from '@/components/Space/RefundAction'

const admin = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))
vi.mock('@/api/admin.api', () => ({
  AdminAPI: admin,
  accountName: (
    account: { firstName?: string; lastName?: string } | null,
    fallback = 'Équipe Qanoune',
  ) =>
    account
      ? [account.firstName, account.lastName].filter(Boolean).join(' ') || '—'
      : fallback,
}))

const PAID = (over: Partial<SpacePayment> = {}): SpacePayment =>
  ({
    id: 'pay-1',
    label: 'Access Plus — 1 an',
    gateway: 'mollie',
    status: 'paid',
    amount: 550,
    currency: 'EUR',
    orderReference: 'QAN-2026-1042',
    appointmentId: null,
    planSubscriptionId: 'sub-1',
    failureReason: null,
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
    refundedAt: null,
    ...over,
  }) as SpacePayment

afterEach(() => {
  cleanup()
})

describe('isSubscriptionPayment', () => {
  it('is only a subscription payment when it carries a plan', () => {
    expect(isSubscriptionPayment('sub-1')).toBe(true)
    expect(isSubscriptionPayment(null)).toBe(false)
    expect(isSubscriptionPayment(undefined)).toBe(false)
  })
})

describe('the self-service button: subscription payments only', () => {
  it('offers it for a subscription payment, paid within the window', () => {
    render(
      <RefundAction payment={PAID()} request={undefined} onChanged={vi.fn()} />,
    )
    expect(
      screen.getByRole('button', { name: /demander un remboursement/i }),
    ).toBeTruthy()
  })

  it('offers nothing for a consultation payment with no request yet', () => {
    render(
      <RefundAction
        payment={PAID({ planSubscriptionId: null, appointmentId: 'appt-1' })}
        request={undefined}
        onChanged={vi.fn()}
      />,
    )
    expect(
      screen.queryByRole('button', { name: /demander un remboursement/i }),
    ).toBeNull()
    expect(screen.queryByText(/délai de 14 jours/i)).toBeNull()
  })

  it('still shows an existing request, even an older one made on a consultation', () => {
    render(
      <RefundAction
        payment={PAID({ planSubscriptionId: null, appointmentId: 'appt-1' })}
        request={
          {
            id: 'r1',
            status: 'pending',
            statusLabel: 'En attente',
          } as never
        }
        onChanged={vi.fn()}
      />,
    )
    expect(screen.getByText(/en attente/i)).toBeTruthy()
  })
})

describe('the team’s "Ajouter un remboursement"', () => {
  beforeEach(() => {
    admin.get.mockReset()
    admin.post.mockReset()
  })

  it('goes straight to the form when a payment is preselected', async () => {
    render(
      <ManualRefund
        payment={{
          id: 'pay-1',
          label: 'Access Plus — 1 an',
          amount: 550,
          currency: 'EUR',
          gateway: 'mollie',
          account: {
            id: 'acc-1',
            firstName: 'Claire',
            lastName: 'Martin',
            type: 'PRO',
          },
        }}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    )
    expect(await screen.findByText(/Claire Martin/)).toBeTruthy()
    expect(
      screen.getByPlaceholderText(/ce que la personne a demandé/i),
    ).toBeTruthy()
    expect(screen.queryByPlaceholderText(/référence de paiement/i)).toBeNull()
  })

  it('disables the submit button under 10 characters, enables past it', async () => {
    render(
      <ManualRefund
        payment={{
          id: 'pay-1',
          label: 'Plan Perso — 1 an',
          amount: 250,
          currency: 'EUR',
          gateway: 'mollie',
          account: {
            id: 'acc-2',
            firstName: 'Julie',
            lastName: 'Moreau',
            type: 'CLIENT',
          },
        }}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    )
    const button = screen.getByRole('button', { name: /ouvrir la demande/i })
    expect((button as HTMLButtonElement).disabled).toBe(true)
    fireEvent.change(
      screen.getByPlaceholderText(/ce que la personne a demandé/i),
      { target: { value: 'Le client a appelé pour en faire la demande.' } },
    )
    expect((button as HTMLButtonElement).disabled).toBe(false)
  })

  it('searches only subscription payments, and opens the form on the one picked', async () => {
    admin.get.mockResolvedValue({
      list: [
        {
          id: 'pay-1',
          kind: 'subscription',
          label: 'Access Plus — 1 an',
          gateway: 'mollie',
          status: 'paid',
          amount: 550,
          currency: 'EUR',
          orderReference: 'QAN-2026-1042',
          createdAt: '',
          paidAt: '',
          account: {
            id: 'acc-1',
            firstName: 'Claire',
            lastName: 'Martin',
            type: 'PRO',
          },
        },
        {
          id: 'pay-2',
          kind: 'appointment',
          label: 'E-Consultation 30 mn',
          gateway: 'satim',
          status: 'paid',
          amount: 38,
          currency: 'DZD',
          orderReference: 'QAN-2026-1040',
          createdAt: '',
          paidAt: '',
          account: {
            id: 'acc-1',
            firstName: 'Claire',
            lastName: 'Martin',
            type: 'PRO',
          },
        },
      ],
      count: 2,
    })
    render(<ManualRefund onClose={vi.fn()} onSaved={vi.fn()} />)
    fireEvent.change(
      screen.getByPlaceholderText(/nom du client ou du cabinet/i),
      {
        target: { value: 'Claire' },
      },
    )
    await waitFor(() => expect(admin.get).toHaveBeenCalled(), { timeout: 1000 })
    const result = await screen.findByRole('button', {
      name: /access plus/i,
    })
    expect(result).toBeTruthy()
    expect(screen.queryByRole('button', { name: /e-consultation/i })).toBeNull()

    fireEvent.click(result)
    expect(
      await screen.findByPlaceholderText(/ce que la personne a demandé/i),
    ).toBeTruthy()
  })

  it('sends markRefunded with its reference when checked', async () => {
    admin.post.mockResolvedValue({ id: 'req-1', status: 'refunded' })
    const onSaved = vi.fn()
    render(
      <ManualRefund
        payment={{
          id: 'pay-1',
          label: 'Suits — 1 an',
          amount: 1200,
          currency: 'DZD',
          gateway: 'satim',
          account: {
            id: 'acc-3',
            firstName: 'Samir',
            lastName: 'Belkacem',
            type: 'PRO',
          },
        }}
        onClose={vi.fn()}
        onSaved={onSaved}
      />,
    )
    fireEvent.change(
      screen.getByPlaceholderText(/ce que la personne a demandé/i),
      { target: { value: 'Virement déjà fait le 2 novembre par l’équipe.' } },
    )
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /déjà remboursé en dehors du site/i,
      }),
    )
    fireEvent.change(
      screen.getByPlaceholderText(/numéro de virement, date, banque/i),
      { target: { value: 'VIR-20261102-004' } },
    )
    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer, déjà remboursé/i }),
    )
    await waitFor(() => expect(admin.post).toHaveBeenCalled())
    expect(admin.post).toHaveBeenCalledWith(
      'refunds/admin',
      expect.objectContaining({
        paymentId: 'pay-1',
        markRefunded: true,
        refundReference: 'VIR-20261102-004',
      }),
    )
    await waitFor(() => expect(onSaved).toHaveBeenCalled())
  })
})
