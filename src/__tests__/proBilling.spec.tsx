import { cleanup, render } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import BillingSection from '@/components/EspacePro/BillingSection'

// The refund button reads the network; it is not what is under test.
vi.mock('@/components/Space/RefundAction', () => ({
  __esModule: true,
  default: () => null,
  useRefunds: () => ({ byPayment: new Map(), reload: () => undefined }),
}))

/*
 * A client does not pay the cabinet through Qanoune. What a cabinet reads about
 * money is what it pays Qanoune: its plan, its payments with their receipts, and
 * the history of its plans. No takings, no client refunds, no client ledger.
 */
const space = {
  subscription: {
    planDisplayName: 'Access Plus',
    expireAt: '2026-11-25T00:00:00.000Z',
  },
  summary: { totalPaid: { DZD: 3000000 }, totalReceived: { DZD: 700000 } },
  payments: [
    {
      id: 'p1',
      label: 'Abonnement Access Plus',
      gateway: 'satim',
      orderReference: 'Q8K4WN5JFF',
      status: 'paid',
      amount: 3000000,
      currency: 'DZD',
      paidAt: '2026-10-26T10:00:00.000Z',
      createdAt: '2026-10-26T09:55:00.000Z',
    },
  ],
  subscriptions: [
    {
      id: 's1',
      planDisplayName: 'Access Plus',
      startAt: '2026-10-26T00:00:00.000Z',
      expireAt: '2026-11-25T00:00:00.000Z',
      status: 'paid',
      amount: 3000000,
      currency: 'DZD',
      isRecurring: false,
    },
  ],
  // What clients paid: present in the data, never to be shown.
  received: [
    {
      id: 'c1',
      payer: 'Karim Mansouri',
      label: 'E-Consultation',
      gateway: 'satim',
      orderReference: 'QL5KPKG4P9',
      status: 'paid',
      amount: 350000,
      currency: 'DZD',
    },
  ],
}

describe('the cabinet’s billing page', () => {
  afterEach(cleanup)

  it('shows what the cabinet pays Qanoune, with the history', () => {
    const { container } = render(
      <BillingSection space={space as never} trial={false} />,
    )
    const text = container.textContent ?? ''
    expect(text).toContain('Formule actuelle')
    expect(text).toContain('Access Plus')
    expect(text).toContain('Total réglé à Qanoune')
    expect(text).toContain('Paiements de mon abonnement')
    expect(text).toContain('Abonnement Access Plus')
    expect(text).toContain('Q8K4WN5JFF')
    expect(text).toContain('Historique des formules')
    expect(container.querySelector('a[href*="invoice"]')).not.toBeNull()
  })

  it('says nothing about what clients paid or were refunded', () => {
    const { container } = render(
      <BillingSection space={space as never} trial={false} />,
    )
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/Encaiss/i)
    expect(text).not.toMatch(/Remboursé aux clients/i)
    expect(text).not.toMatch(/Consultations réglées/i)
    expect(text).not.toMatch(/règlements de vos clients/i)
    expect(text).not.toContain('Karim Mansouri')
    expect(text).not.toContain('QL5KPKG4P9')
    expect(text).not.toMatch(/Exporter en CSV/i)
  })

  it('has no tabs left to open a client ledger', () => {
    const { container } = render(
      <BillingSection space={space as never} trial />,
    )
    expect(container.querySelector('[role="tab"], [role="tablist"]')).toBeNull()
  })
})
