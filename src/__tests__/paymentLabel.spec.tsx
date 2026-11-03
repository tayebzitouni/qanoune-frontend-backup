import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import type { AdminPayment } from '@/api/admin.api'
import PaymentLabel from '@/components/Admin/PaymentLabel'

const payment = (over: Partial<AdminPayment> = {}): AdminPayment => ({
  id: 'pay-1',
  kind: 'subscription',
  label: 'Access Plus',
  gateway: 'mollie',
  status: 'refunded',
  amount: 550,
  currency: 'EUR',
  orderReference: 'QAN-1',
  createdAt: '2026-11-01T10:00:00.000Z',
  paidAt: '2026-11-01T10:00:00.000Z',
  planSubscriptionId: 'sub-9',
  refund: null,
  account: null,
  ...over,
})

afterEach(cleanup)

describe('the label of a payment in the team’s ledger', () => {
  it('leads a plan to its subscription’s detail', () => {
    render(<PaymentLabel payment={payment()} />)
    expect(
      screen.getByRole('link', { name: 'Access Plus' }).getAttribute('href'),
    ).toBe('/admin/abonnements?id=sub-9')
  })

  it('shows the refund with its state and date, and leads to that request', () => {
    render(
      <PaymentLabel
        payment={payment({
          refund: {
            id: 'ref-3',
            status: 'refunded',
            statusLabel: 'Remboursée',
            createdAt: '2026-11-02T10:00:00.000Z',
            refundedAt: '2026-11-03T10:00:00.000Z',
          },
        })}
      />,
    )
    expect(
      screen.getByRole('link', { name: 'Remboursement' }).getAttribute('href'),
    ).toBe('/admin/remboursements?open=ref-3')
    expect(screen.getByText('Remboursée')).toBeTruthy()
    expect(screen.getByText(/novembre 2026/)).toBeTruthy()
  })

  it('does not link a payment that bought no plan', () => {
    render(
      <PaymentLabel
        payment={payment({ planSubscriptionId: null, label: 'Consultation' })}
      />,
    )
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('Consultation')).toBeTruthy()
  })

  it('shows only the refund inside the subscription’s own panel', () => {
    render(
      <PaymentLabel
        refundOnly
        payment={payment({
          refund: {
            id: 'ref-3',
            status: 'pending',
            statusLabel: 'En attente',
            createdAt: '2026-11-02T10:00:00.000Z',
            refundedAt: null,
          },
        })}
      />,
    )
    expect(screen.queryByRole('link', { name: 'Access Plus' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Remboursement' })).toBeTruthy()
  })
})
