import { describe, expect, it } from 'vitest'

import { SpaceAppointment } from '@/api/space.api'
import {
  dayKey,
  groupByDay,
  isInactive,
  markOf,
  monthTitle,
  monthWeeks,
  past,
  shiftMonth,
  toSchedule,
  upcoming,
} from '@/components/Client/calendarModel'

const NOW = new Date(2026, 10, 10, 12, 0) // 10 November 2026, local

const booking = (
  id: string,
  status: string,
  start: Date | null,
  minutes = 30,
): SpaceAppointment =>
  ({
    id,
    status,
    side: 'client',
    startAt: start ? start.toISOString() : null,
    endAt: start
      ? new Date(start.getTime() + minutes * 60_000).toISOString()
      : null,
    consultationType: 'Consultation',
    counterpart: 'Cabinet',
  }) as SpaceAppointment

describe('the month grid', () => {
  it('starts on a Monday and is made of full weeks', () => {
    // November 2026 starts on a Sunday: the first row leads with six days of October.
    const weeks = monthWeeks(2026, 10)
    weeks.forEach((week) => expect(week).toHaveLength(7))
    expect(weeks[0][0].date.getDay()).toBe(1)
    expect(weeks[0][0].key).toBe('2026-10-26')
    expect(weeks[0][6].key).toBe('2026-11-01')
    expect(weeks[0][6].inMonth).toBe(true)
    expect(weeks[0][5].inMonth).toBe(false)
  })

  it('has just the weeks the month needs', () => {
    // February 2027 starts on a Monday and has 28 days: exactly four weeks.
    expect(monthWeeks(2027, 1)).toHaveLength(4)
    // December 2026 starts on a Tuesday: five.
    expect(monthWeeks(2026, 11)).toHaveLength(5)
    // November 2026 starts on a Sunday, which pushes it to six.
    expect(monthWeeks(2026, 10)).toHaveLength(6)
  })

  it('contains every day of the month once', () => {
    const inMonth = monthWeeks(2026, 10)
      .flat()
      .filter((day) => day.inMonth)
    expect(inMonth).toHaveLength(30)
    expect(new Set(inMonth.map((day) => day.key)).size).toBe(30)
  })

  it('moves from month to month across the year end', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 })
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 })
    expect(shiftMonth(2026, 5, 0)).toEqual({ year: 2026, month: 5 })
  })

  it('titles a month in French with a capital', () => {
    expect(monthTitle(2026, 10)).toBe('Novembre 2026')
  })
})

describe('placing bookings on days', () => {
  it('files a booking under the local day it starts, earliest first', () => {
    const late = booking('late', 'confirmed', new Date(2026, 10, 12, 16, 0))
    const early = booking('early', 'confirmed', new Date(2026, 10, 12, 9, 0))
    const other = booking('other', 'confirmed', new Date(2026, 10, 13, 9, 0))
    const groups = groupByDay([late, early, other])
    expect(groups.get('2026-11-12')?.map((item) => item.id)).toEqual([
      'early',
      'late',
    ])
    expect(groups.get('2026-11-13')).toHaveLength(1)
  })

  it('leaves a booking with no time off the grid, and lists it to schedule', () => {
    const none = booking('none', 'awaiting_slot', null)
    expect(groupByDay([none]).size).toBe(0)
    expect(toSchedule([none, booking('x', 'confirmed', NOW)])).toEqual([none])
  })

  it('keeps a cancelled booking on its day, as cancelled', () => {
    const cancelled = booking('c', 'cancelled', new Date(2026, 10, 12, 9, 0))
    expect(groupByDay([cancelled]).get('2026-11-12')).toEqual([cancelled])
    expect(markOf('cancelled')).toBe('off')
  })

  it('keys days by the local calendar day', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('upcoming and past', () => {
  const comingConfirmed = booking(
    'a',
    'confirmed',
    new Date(2026, 10, 12, 9, 0),
  )
  const comingPending = booking(
    'b',
    'pending_payment',
    new Date(2026, 10, 11, 9, 0),
  )
  const comingCancelled = booking(
    'c',
    'cancelled',
    new Date(2026, 10, 11, 9, 0),
  )
  const done = booking('d', 'completed', new Date(2026, 10, 3, 9, 0))
  const oldCancelled = booking('e', 'cancelled', new Date(2026, 9, 20, 9, 0))
  const noSlot = booking('f', 'awaiting_slot', null)
  const all = [
    comingConfirmed,
    comingPending,
    comingCancelled,
    done,
    oldCancelled,
    noSlot,
  ]

  it('lists what is still to come, soonest first, without the cancelled', () => {
    expect(upcoming(all, NOW).map((item) => item.id)).toEqual(['b', 'a'])
  })

  it('lists what is over, most recent first, cancelled included', () => {
    // c was due after d but is cancelled: it belongs here, not in what is to come.
    expect(past(all, NOW).map((item) => item.id)).toEqual(['c', 'd', 'e'])
  })

  it('never lists a cancelled booking as still to come', () => {
    const coming = upcoming(all, NOW).map((item) => item.id)
    expect(coming).not.toContain('c')
    expect(coming).not.toContain('e')
  })

  it('counts a booking that is under way as still to come', () => {
    const now = new Date(2026, 10, 12, 9, 10)
    expect(upcoming([comingConfirmed], now)).toEqual([comingConfirmed])
    expect(past([comingConfirmed], now)).toEqual([])
  })

  it('knows which statuses are over', () => {
    for (const status of [
      'cancelled',
      'expired',
      'payment_failed',
      'refunded',
    ]) {
      expect(isInactive(status)).toBe(true)
    }
    for (const status of ['confirmed', 'completed', 'awaiting_slot']) {
      expect(isInactive(status)).toBe(false)
    }
  })

  it('marks each kind of booking distinctly', () => {
    expect(markOf('confirmed')).toBe('confirmed')
    expect(markOf('completed')).toBe('completed')
    expect(markOf('pending_payment')).toBe('pending')
    expect(markOf('refunded')).toBe('off')
  })
})
