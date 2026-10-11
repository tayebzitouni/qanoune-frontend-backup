import { describe, expect, it } from 'vitest'

import { COUNTRIES } from '@/components/Booking/GuestDetailsForm'
import { PAYS_COUVERTS } from '@/components/EServices/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'

describe('flagSrc', () => {
  it('resolves Belgium by ISO-3 code and by French name', () => {
    expect(flagSrc('BEL')).toBe('/img/flags/BEL.png')
    expect(flagSrc('Belgique')).toBe('/img/flags/BEL.png')
  })

  it('still resolves the existing countries', () => {
    expect(flagSrc('Algérie')).toBe('/img/flags/DZA.png')
    expect(flagSrc('FRA')).toBe('/img/flags/FRA.png')
    expect(flagSrc('Maroc')).toBe('/img/flags/MAR.png')
    expect(flagSrc('Tunisie')).toBe('/img/flags/TUN.png')
  })
})

describe('supported countries', () => {
  it('offers Belgium exactly once in the booking and e-services lists', () => {
    expect(COUNTRIES.filter((c) => c === 'Belgique')).toHaveLength(1)
    expect(PAYS_COUVERTS.filter((c) => c === 'Belgique')).toHaveLength(1)
  })

  it('keeps the existing countries', () => {
    for (const c of ['Algérie', 'France', 'Tunisie', 'Maroc']) {
      expect(COUNTRIES).toContain(c)
      expect(PAYS_COUVERTS).toContain(c)
    }
  })
})
