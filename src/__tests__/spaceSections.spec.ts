import { describe, expect, it } from 'vitest'

import {
  availableSectionKeys,
  defaultSectionKey,
  featureOf,
  navKeysFor,
  whatTheAccountHas,
} from '@/components/Client/spaceSections'

const space = (over: Record<string, unknown> = {}) =>
  ({
    subscription: null,
    appointments: [],
    payments: [],
    orientationUnlocked: false,
    counts: { messages: 0, events: 0 },
    ...over,
  }) as never

const keys = (over: Record<string, unknown> = {}) =>
  availableSectionKeys(whatTheAccountHas(space(over)))

describe('Mon espace: messages always, consultations once bought, the rest only if the account has it', () => {
  it('a subscription that was started and not paid opens no section at all', () => {
    expect(keys({ awaitingPayment: true })).toEqual([])
    expect(
      keys({ awaitingPayment: true, counts: { messages: 3, events: 1 } }),
    ).toEqual([])
  })

  it('an account that only wrote to a cabinet sees its messages and its profile, no consultations', () => {
    expect(keys({ counts: { messages: 2, events: 0 } })).toEqual([
      'messages',
      'notifications',
      'profile',
      'book',
    ])
  })

  it('an account that only bought a consultation sees the consultation pages, no plan, no offer', () => {
    const list = keys({
      appointments: [{ side: 'client', status: 'confirmed' }],
      payments: [{ status: 'paid' }],
    })
    expect(list).toEqual(
      expect.arrayContaining([
        'appointments',
        'calendar',
        'payments',
        'profile',
      ]),
    )
    // The overview is the subscription dashboard's front, not a consultation's.
    expect(list).not.toContain('overview')
    expect(list).toContain('messages')
    expect(list).not.toContain('plans')
    expect(list).not.toContain('events')
  })

  it('both a consultation and messages: those two, nothing more', () => {
    const list = keys({
      appointments: [{ side: 'client', status: 'completed' }],
      counts: { messages: 1, events: 0 },
    })
    expect(list).toContain('messages')
    expect(list).toContain('appointments')
    expect(list).not.toContain('plans')
  })

  it('a subscriber has the whole space', () => {
    const list = keys({ subscription: { id: 's1' } })
    expect(list).toContain('appointments')
    expect(list).toEqual(
      expect.arrayContaining([
        'overview',
        'calendar',
        'payments',
        'messages',
        'plans',
        'notifications',
        'profile',
      ]),
    )
  })

  it('a consultation that was started but not paid is not a bought consultation', () => {
    for (const status of ['pending_payment', 'expired', 'payment_failed']) {
      const have = whatTheAccountHas(
        space({ appointments: [{ side: 'client', status }] }),
      )
      expect(have.consultation, status).toBe(false)
      expect(availableSectionKeys(have), status).not.toContain('appointments')
    }
  })

  it('a paid, booked, done, cancelled or refunded consultation is a bought one', () => {
    for (const status of [
      'awaiting_slot',
      'confirmed',
      'completed',
      'cancelled',
      'refunded',
    ]) {
      const have = whatTheAccountHas(
        space({ appointments: [{ side: 'client', status }] }),
      )
      expect(have.consultation, status).toBe(true)
      expect(availableSectionKeys(have), status).toContain('appointments')
    }
  })

  it('a cabinet-side appointment alone does not make a client consultation', () => {
    expect(
      whatTheAccountHas(
        space({
          appointments: [{ side: 'professional', status: 'confirmed' }],
        }),
      ).consultation,
    ).toBe(false)
  })

  it('an account with nothing yet still has its messages, notifications and profile', () => {
    expect(keys()).toEqual(['messages', 'notifications', 'profile', 'book'])
  })

  it('lands on the overview when there is one, else on what the account has, else on the messages', () => {
    const land = (over: Record<string, unknown> = {}) => {
      const have = whatTheAccountHas(space(over))
      return defaultSectionKey(have, availableSectionKeys(have))
    }
    expect(land({ subscription: { id: 's1' } })).toBe('overview')
    expect(
      land({ appointments: [{ side: 'client', status: 'confirmed' }] }),
    ).toBe('appointments')
    expect(
      land({
        appointments: [{ side: 'client', status: 'confirmed' }],
        counts: { messages: 2, events: 0 },
      }),
    ).toBe('messages')
    expect(land({ counts: { messages: 2, events: 0 } })).toBe('messages')
    expect(land()).toBe('messages')
  })

  describe('three separate features', () => {
    const everything = availableSectionKeys(
      whatTheAccountHas(
        space({
          subscription: { id: 's1' },
          appointments: [{ side: 'client', status: 'confirmed' }],
          payments: [{ status: 'paid' }],
          counts: { messages: 1, events: 1 },
        }),
      ),
    )

    it('says which feature a section belongs to', () => {
      expect(featureOf('messages')).toBe('messages')
      expect(featureOf('appointments')).toBe('consultations')
      expect(featureOf('book')).toBe('consultations')
      for (const key of [
        'overview',
        'calendar',
        'payments',
        'events',
        'plans',
        'notifications',
        'profile',
      ] as const) {
        expect(featureOf(key), key).toBe('subscription')
      }
    })

    it('opening messages lists only messages', () => {
      expect(navKeysFor('messages', everything)).toEqual([
        'messages',
        'profile',
      ])
    })

    it('opening consultations lists only consultations', () => {
      expect(navKeysFor('consultations', everything)).toEqual([
        'appointments',
        'profile',
      ])
    })

    it("a subscriber's dashboard holds every section, messages and consultations included", () => {
      expect(navKeysFor('subscription', everything, true)).toEqual(
        expect.arrayContaining([
          'overview',
          'appointments',
          'messages',
          'calendar',
          'payments',
          'plans',
        ]),
      )
      // Whatever page they opened, a subscriber keeps the whole dashboard.
      expect(navKeysFor('messages', everything, true)).toContain('overview')
      expect(navKeysFor('consultations', everything, true)).toContain(
        'messages',
      )
    })

    it('someone with both messages and consultations sees both in one space', () => {
      expect(navKeysFor('messages', everything, false, true)).toEqual([
        'appointments',
        'messages',
        'profile',
      ])
      expect(navKeysFor('consultations', everything, false, true)).toEqual([
        'appointments',
        'messages',
        'profile',
      ])
    })

    it('a subscriber always has the consultations their plan includes', () => {
      expect(
        availableSectionKeys(
          whatTheAccountHas(space({ subscription: { id: 's1' } })),
        ),
      ).toContain('appointments')
    })

    it('the dashboard of someone who is not a subscriber lists its own sections, never messages or consultations', () => {
      const dashboard = navKeysFor('subscription', everything)
      expect(dashboard).toEqual(
        expect.arrayContaining(['overview', 'calendar', 'payments', 'plans']),
      )
      expect(dashboard).not.toContain('messages')
      expect(dashboard).not.toContain('appointments')
      expect(dashboard).not.toContain('book')
    })

    it('lists nothing for a feature the account does not have', () => {
      const none = availableSectionKeys(whatTheAccountHas(space()))
      expect(navKeysFor('consultations', none)).toEqual([])
    })
  })
})
