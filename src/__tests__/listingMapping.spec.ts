import { describe, expect, it } from 'vitest'

import { mapListing } from '@/api/legacy.api'

/*
 * A cabinet is in the annuaire as soon as its account is open, so the API can send
 * one that has no profession, no competence or no address yet. Mapping it must not
 * throw: one such row used to empty the whole page of real cabinets.
 */
const row = (over: Record<string, unknown> = {}) => ({
  id: 'c1',
  firstName: 'Nahla',
  lastName: 'Felag',
  profession: 'avocat',
  isConfirmed: false,
  addresses: [{ city: 'Alger', country: 'Algérie' }],
  skills: [{ id: 's1', name: 'droit-civil', displayName: 'Droit civil' }],
  ...over,
})

describe('mapListing', () => {
  it('maps a complete cabinet', () => {
    const listing = mapListing(row())
    expect(listing.speciality).toBe('avocat')
    expect(listing.isConfirmed).toBe(false)
    expect(listing.skills?.[0].slug).toBe('droit-civil')
  })

  it('does not throw on a cabinet with no profession, competence, address or name', () => {
    const listing = mapListing(
      row({
        profession: null,
        skills: undefined,
        addresses: undefined,
        lastName: null,
      }),
    )
    expect(listing.speciality).toBe('')
    expect(listing.skills).toEqual([])
    expect(listing.addresses).toEqual([])
    expect(listing.lastName).toBe('')
  })

  it('keeps nothing the API did not send: no phone, e-mail, website or links', () => {
    const listing = mapListing(row())
    expect(listing.phoneNumber).toBe('')
    expect(listing.email).toBe('')
    expect(listing.website).toBeUndefined()
    expect(listing.socialLinks).toBeUndefined()
  })
})
