import { describe, expect, it } from 'vitest'

import type { AccountSpace, SpaceAppointment } from '@/api/space.api'
import {
  bucketOf,
  clientKindOf,
  countByBucket,
  daysLeft,
  filterAppointments,
  periodElapsed,
  spentCredits,
} from '@/components/Admin/clientHistory'

const NOW = new Date('2026-11-02T12:00:00Z').getTime()
const HOUR = 3600 * 1000

const appointment = (
  over: Partial<SpaceAppointment> & { id: string },
): SpaceAppointment => ({
  side: 'client',
  status: 'confirmed',
  startAt: new Date(NOW + 24 * HOUR).toISOString(),
  endAt: new Date(NOW + 25 * HOUR).toISOString(),
  timezone: 'Africa/Algiers',
  subject: null,
  consultationType: null,
  counterpart: 'Équipe Qanoune',
  priceAmount: null,
  currency: null,
  meetLink: null,
  team: true,
  createdAt: new Date(NOW - 48 * HOUR).toISOString(),
  ...over,
})

const space = (over: Partial<AccountSpace> = {}): AccountSpace => ({
  account: {
    id: 'a',
    type: 'CLIENT',
    firstName: 'A',
    lastName: 'B',
    email: null,
    phone: null,
    city: null,
    country: null,
    profession: null,
    isConfirmed: true,
    isActivated: true,
    memberSince: '2026-01-01T00:00:00Z',
  },
  subscription: null,
  allowance: { total: 0, used: 0, remaining: 0 },
  orientationUnlocked: false,
  summary: { upcoming: 0, completed: 0, cancelled: 0, totalPaid: {} },
  appointments: [],
  payments: [],
  subscriptions: [],
  ...over,
})

describe('where a consultation stands', () => {
  it('puts each status in its own bucket', () => {
    expect(bucketOf({ status: 'completed', endAt: null }, NOW)).toBe('done')
    expect(bucketOf({ status: 'cancelled', endAt: null }, NOW)).toBe(
      'cancelled',
    )
    expect(bucketOf({ status: 'refunded', endAt: null }, NOW)).toBe('cancelled')
    expect(bucketOf({ status: 'payment_failed', endAt: null }, NOW)).toBe(
      'cancelled',
    )
    expect(bucketOf({ status: 'awaiting_slot', endAt: null }, NOW)).toBe(
      'waiting',
    )
  })

  it('tells a confirmed consultation to come from one that is over', () => {
    const future = new Date(NOW + HOUR).toISOString()
    const past = new Date(NOW - HOUR).toISOString()
    expect(bucketOf({ status: 'confirmed', endAt: future }, NOW)).toBe(
      'upcoming',
    )
    expect(bucketOf({ status: 'confirmed', endAt: past }, NOW)).toBe('done')
  })

  it('counts and filters the whole list', () => {
    const list = [
      appointment({ id: '1' }),
      appointment({ id: '2', status: 'completed' }),
      appointment({ id: '3', status: 'cancelled' }),
      appointment({
        id: '4',
        status: 'awaiting_slot',
        startAt: null,
        endAt: null,
      }),
    ]
    expect(countByBucket(list, NOW)).toEqual({
      all: 4,
      upcoming: 1,
      done: 1,
      waiting: 1,
      cancelled: 1,
    })
    expect(filterAppointments(list, 'all', NOW)).toHaveLength(4)
    expect(filterAppointments(list, 'done', NOW).map((a) => a.id)).toEqual([
      '2',
    ])
  })
})

describe('the credits a subscription spent', () => {
  it('lists the client’s own team consultations since the subscription began, oldest first', () => {
    const start = new Date(NOW - 10 * 24 * HOUR).toISOString()
    const before = appointment({
      id: 'before',
      status: 'completed',
      startAt: new Date(NOW - 20 * 24 * HOUR).toISOString(),
    })
    const first = appointment({
      id: 'first',
      status: 'completed',
      startAt: new Date(NOW - 5 * 24 * HOUR).toISOString(),
    })
    const second = appointment({ id: 'second' })
    const cabinet = appointment({ id: 'cabinet', team: false })
    const cancelled = appointment({ id: 'cancelled', status: 'cancelled' })
    const given = appointment({ id: 'given', side: 'professional' })

    const result = spentCredits(
      space({
        subscription: {
          id: 's',
          planName: 'abonnement-particulier',
          planDisplayName: 'Perso',
          startAt: start,
          expireAt: null,
          amount: 0,
          currency: 'EUR',
          isRecurring: false,
        },
        appointments: [second, before, cabinet, cancelled, given, first],
      }),
    )
    expect(result.map((item) => item.id)).toEqual(['first', 'second'])
  })
})

describe('what a client is', () => {
  it('reads a running subscription first', () => {
    expect(
      clientKindOf(
        space({
          subscription: {
            id: 's',
            planName: 'abonnement-particulier',
            planDisplayName: 'Perso',
            startAt: null,
            expireAt: null,
            amount: 0,
            currency: 'EUR',
            isRecurring: false,
          },
        }),
      ),
    ).toBe('subscribed')
  })

  it('then E-Orientation, then a paid consultation, else nothing', () => {
    expect(clientKindOf(space({ orientationUnlocked: true }))).toBe(
      'orientation',
    )
    expect(
      clientKindOf(
        space({
          payments: [
            {
              id: 'p',
              kind: 'appointment',
              label: '',
              gateway: 'mollie',
              status: 'paid',
              amount: 1,
              currency: 'EUR',
              orderReference: 'X',
              failureReason: null,
              createdAt: '',
              paidAt: null,
              refundedAt: null,
            },
          ],
        }),
      ),
    ).toBe('consultation')
    expect(clientKindOf(space())).toBe('none')
  })
})

describe('the period of a subscription', () => {
  it('counts the days left, never below zero', () => {
    expect(daysLeft(new Date(NOW + 10 * 24 * HOUR).toISOString(), NOW)).toBe(10)
    expect(daysLeft(new Date(NOW - 24 * HOUR).toISOString(), NOW)).toBe(0)
    expect(daysLeft(null, NOW)).toBeNull()
  })

  it('says how much of the period has passed', () => {
    const start = new Date(NOW - 5 * 24 * HOUR).toISOString()
    const end = new Date(NOW + 5 * 24 * HOUR).toISOString()
    expect(periodElapsed(start, end, NOW)).toBe(50)
    expect(periodElapsed(null, end, NOW)).toBeNull()
    expect(periodElapsed(end, start, NOW)).toBeNull()
  })
})
