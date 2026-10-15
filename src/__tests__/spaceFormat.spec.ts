import { describe, expect, it } from 'vitest'

import {
  lastMonths,
  money,
  moneyTotals,
  monthKey,
  statusLabel,
} from '@/components/Space/format'

describe('space formatting', () => {
  it('formats money that is already in major units', () => {
    expect(money(29, 'EUR').replace(/\s/g, ' ')).toBe('29 EUR')
    expect(money(8000, 'DZD').replace(/\s/g, ' ')).toBe('8 000 DZD')
    expect(money(null)).toBe('—')
    expect(money(Number.NaN)).toBe('—')
  })

  it('joins totals per currency and skips empty ones', () => {
    expect(moneyTotals({})).toBe('—')
    expect(moneyTotals({ EUR: 0, DZD: 0 })).toBe('—')
    expect(moneyTotals({ EUR: 29 }).replace(/\s/g, ' ')).toBe('29 EUR')
  })

  it('speaks French for known statuses and degrades for unknown ones', () => {
    expect(statusLabel('pending_payment')).toBe('Paiement en attente')
    expect(statusLabel('succeed')).toBe('Actif')
    expect(statusLabel('some_new_state')).toBe('some new state')
  })

  it('lists the last months oldest first, across a year boundary', () => {
    const months = lastMonths(3, new Date(2026, 0, 15))
    expect(months.map((m) => m.key)).toEqual(['2025-11', '2025-12', '2026-01'])
  })

  it('keys an instant by its local month', () => {
    expect(monthKey(new Date(2026, 9, 15, 12).toISOString())).toBe('2026-10')
  })
})
