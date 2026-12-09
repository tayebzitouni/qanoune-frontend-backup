import { describe, expect, it } from 'vitest'

import {
  BOOK_PATH,
  bookHref,
  canBookInSpace,
  resumeBookingHref,
} from '@/components/Client/bookRoutes'

const space = (subscription: boolean, remaining: number) =>
  ({
    subscription: subscription
      ? { planDisplayName: 'Abonnement Particulier' }
      : null,
    allowance: { total: 10, used: 10 - remaining, remaining },
  }) as never

describe('where "Réserver une consultation" leads a client', () => {
  it('books inside the space while the subscription still covers a consultation', () => {
    expect(canBookInSpace(space(true, 10))).toBe(true)
    expect(bookHref(space(true, 3))).toBe(BOOK_PATH)
    expect(BOOK_PATH).toBe('/mon-espace?section=book')
  })

  it('keeps the public funnel when nothing is left to spend', () => {
    expect(canBookInSpace(space(true, 0))).toBe(false)
    expect(bookHref(space(true, 0))).toBe('/reservation?offer=subscription')
  })

  it('keeps the public funnel without a subscription, or before the space is read', () => {
    expect(canBookInSpace(space(false, 0))).toBe(false)
    expect(canBookInSpace(null)).toBe(false)
    expect(bookHref(undefined)).toBe('/reservation?offer=subscription')
  })

  it('reopens a half-finished booking inside the space, never on a public page', () => {
    const href = resumeBookingHref('abc/def')
    expect(href).toBe('/mon-espace?section=book&annulation=abc%2Fdef')
    expect(href).not.toContain('/rendez-vous/')
  })
})
