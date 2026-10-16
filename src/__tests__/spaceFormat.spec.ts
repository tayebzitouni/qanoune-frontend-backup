import { describe, expect, it } from 'vitest'

import {
  lastMonths,
  money,
  moneyTotals,
  relativeTime,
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

describe('relativeTime', () => {
  const now = new Date('2026-10-16T12:00:00Z')
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString()

  it('words the recent past in French', () => {
    expect(relativeTime(ago(10_000), now)).toBe('à l’instant')
    expect(relativeTime(ago(5 * 60_000), now)).toBe('il y a 5 min')
    expect(relativeTime(ago(3 * 3_600_000), now)).toBe('il y a 3 h')
    expect(relativeTime(ago(30 * 3_600_000), now)).toBe('hier')
    expect(relativeTime(ago(3 * 24 * 3_600_000), now)).toBe('il y a 3 j')
  })

  it('falls back to a short date after a week, and to nothing for no date', () => {
    expect(relativeTime(ago(20 * 24 * 3_600_000), now)).toMatch(/\d{2}/)
    expect(relativeTime(null, now)).toBe('')
    expect(relativeTime('not a date', now)).toBe('')
  })
})
