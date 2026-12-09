import { describe, expect, it } from 'vitest'

import {
  CONSULTATION_HREF,
  CONSULTATION_LOCK_HINT,
  clientMenuEntries,
  clientSpaceHomeHref,
  DASHBOARD_HREF,
  OFFERS_HREF,
  SPACE_HREF,
  SUBSCRIPTION_LOCK_HINT,
} from '@/components/Client/spaceMenu'
import type { WhatTheAccountHas } from '@/components/Client/spaceSections'

const have = (over: Partial<WhatTheAccountHas> = {}): WhatTheAccountHas => ({
  subscription: false,
  consultation: false,
  messages: false,
  events: false,
  orientation: false,
  payments: false,
  awaitingPayment: false,
  ...over,
})

const entry = (
  known: WhatTheAccountHas | null,
  key: 'messages' | 'consultations' | 'subscription' | 'space',
) => clientMenuEntries(known).find((e) => e.key === key)!

describe('the menu of a signed-in client', () => {
  describe('someone with a bought consultation', () => {
    it('combines messages and consultations in one entry', () => {
      for (const known of [
        have({ consultation: true }),
        have({ messages: true, consultation: true }),
      ]) {
        expect(clientMenuEntries(known)).toEqual([
          { key: 'space', href: SPACE_HREF, locked: false },
          {
            key: 'subscription',
            href: OFFERS_HREF,
            locked: true,
            hint: SUBSCRIPTION_LOCK_HINT,
          },
        ])
      }
      expect(SPACE_HREF).toBe('/mon-espace')
    })

    it('keeps the three entries while only messages exist (no consultation yet)', () => {
      expect(
        clientMenuEntries(have({ messages: true })).map((e) => e.key),
      ).toEqual(['messages', 'consultations', 'subscription'])
    })

    it('does not combine them while the purchase is unpaid', () => {
      expect(
        clientMenuEntries(
          have({ messages: true, consultation: true, awaitingPayment: true }),
        ).map((e) => e.key),
      ).toEqual(['messages', 'consultations', 'subscription'])
    })
  })

  it('is messages, consultations and subscription, in that order, when nothing is bought', () => {
    for (const known of [null, have(), have({ messages: true })]) {
      expect(clientMenuEntries(known).map((e) => e.key)).toEqual([
        'messages',
        'consultations',
        'subscription',
      ])
    }
  })

  describe('a subscriber', () => {
    it('has one entry: their dashboard, which holds everything', () => {
      for (const known of [
        have({ subscription: true }),
        have({ subscription: true, messages: true, consultation: true }),
      ]) {
        expect(clientMenuEntries(known)).toEqual([
          { key: 'subscription', href: DASHBOARD_HREF, locked: false },
        ])
      }
      expect(DASHBOARD_HREF).toBe('/mon-espace')
    })

    it('keeps the three entries while the subscription is unpaid', () => {
      expect(
        clientMenuEntries(
          have({ subscription: true, awaitingPayment: true }),
        ).map((e) => e.key),
      ).toEqual(['messages', 'consultations', 'subscription'])
    })
  })

  it('opens messages on their own page for anyone who is not a subscriber', () => {
    for (const known of [null, have()]) {
      expect(entry(known, 'messages')).toEqual({
        key: 'messages',
        href: '/mon-espace?section=messages',
        locked: false,
      })
    }
  })

  describe('consultations', () => {
    it('are closed without a bought consultation, with the hint, and lead to buying one', () => {
      for (const known of [null, have(), have({ messages: true })]) {
        expect(entry(known, 'consultations')).toEqual({
          key: 'consultations',
          href: CONSULTATION_HREF,
          locked: true,
          hint: CONSULTATION_LOCK_HINT,
        })
      }
      expect(CONSULTATION_LOCK_HINT).toBe(
        'Vous devez acheter une consultation pour accéder à votre historique de consultations.',
      )
    })

    it('fold into the combined entry once one has been bought', () => {
      expect(entry(have({ consultation: true }), 'space')).toEqual({
        key: 'space',
        href: SPACE_HREF,
        locked: false,
      })
      expect(
        clientMenuEntries(have({ consultation: true })).find(
          (e) => e.key === 'consultations',
        ),
      ).toBeUndefined()
    })
  })

  describe('subscription', () => {
    it('is closed without a paid subscription, with the hint, and leads to the offers', () => {
      for (const known of [
        null,
        have(),
        have({ messages: true }),
        have({ consultation: true }),
      ]) {
        expect(entry(known, 'subscription')).toEqual({
          key: 'subscription',
          href: OFFERS_HREF,
          locked: true,
          hint: SUBSCRIPTION_LOCK_HINT,
        })
      }
      expect(SUBSCRIPTION_LOCK_HINT).toBe(
        'Vous devez avoir un abonnement pour accéder au tableau de bord abonnement.',
      )
    })

    it('opens the dashboard for a paid subscription', () => {
      expect(entry(have({ subscription: true }), 'subscription')).toEqual({
        key: 'subscription',
        href: DASHBOARD_HREF,
        locked: false,
      })
    })

    it('stays closed while the subscription is still unpaid', () => {
      const unpaid = have({
        subscription: true,
        consultation: true,
        awaitingPayment: true,
      })
      expect(entry(unpaid, 'subscription').locked).toBe(true)
      expect(entry(unpaid, 'consultations').locked).toBe(true)
    })
  })

  it('keeps the offer locked for someone who only bought a consultation', () => {
    const buyer = have({ consultation: true })
    expect(entry(buyer, 'space').locked).toBe(false)
    expect(entry(buyer, 'subscription').locked).toBe(true)
  })

  describe('avatar / name home', () => {
    it('never sends anyone to a buy page', () => {
      for (const known of [
        null,
        have(),
        have({ messages: true }),
        have({ consultation: true }),
        have({ subscription: true }),
        have({ subscription: true, awaitingPayment: true }),
      ]) {
        const href = clientSpaceHomeHref(known)
        expect(href).not.toBe(OFFERS_HREF)
        expect(href).not.toBe(CONSULTATION_HREF)
        expect(href.startsWith('/mon-espace')).toBe(true)
      }
    })

    it('opens the subscription dashboard when the offer is paid', () => {
      expect(clientSpaceHomeHref(have({ subscription: true }))).toBe(
        DASHBOARD_HREF,
      )
    })

    it('opens messages & consultations when a consultation was bought', () => {
      expect(clientSpaceHomeHref(have({ consultation: true }))).toBe(SPACE_HREF)
    })

    it('opens messages alone when nothing was bought yet', () => {
      expect(clientSpaceHomeHref(null)).toBe('/mon-espace?section=messages')
      expect(clientSpaceHomeHref(have({ messages: true }))).toBe(
        '/mon-espace?section=messages',
      )
    })
  })
})
