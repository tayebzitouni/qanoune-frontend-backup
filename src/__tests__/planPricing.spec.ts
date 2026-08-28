import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import { isDinarCountry, planPriceLabel } from '@/api/planPricing'

/** Access Plus as the API returns it from #151 onwards. */
const accessPlus = {
  slug: 'plan-oustad',
  price: 35,
  priceDzd: 60000,
  termDays: 30,
  termDaysDzd: 365,
  isRecurring: true,
} as Product

describe('isDinarCountry', () => {
  it('recognises Algeria however the list spells it', () => {
    // The select sends the country's display name, so this is the value that
    // actually arrives: 'Algérie', accented.
    expect(isDinarCountry('Algérie')).toBe(true)
    expect(isDinarCountry('ALGERIE')).toBe(true)
    expect(isDinarCountry('DZA')).toBe(true)
  })

  it('does not treat anywhere else as Algeria', () => {
    for (const country of ['France', 'Tunisie', 'Maroc', 'FRA', '']) {
      expect(isDinarCountry(country)).toBe(false)
    }
  })

  it('treats an unanswered country as not Algeria', () => {
    // Matches the API, which routes an unknown country to the euro rail.
    expect(isDinarCountry(undefined)).toBe(false)
  })
})

describe('planPriceLabel', () => {
  it('quotes Access Plus in Algeria as a yearly dinar price', () => {
    // A no-break space groups the thousands, so the figure never wraps.
    expect(planPriceLabel(accessPlus, 'Algérie')).toBe('60\u00a0000 DA / an')
  })

  it('quotes Access Plus elsewhere as a monthly euro price', () => {
    expect(planPriceLabel(accessPlus, 'France')).toBe('35 € / mois')
  })

  it('quotes the euro price before a country has been chosen', () => {
    expect(planPriceLabel(accessPlus, '')).toBe('35 € / mois')
  })

  it('says three months free for Access', () => {
    expect(planPriceLabel({ slug: 'plan-marhaba' } as Product, 'Algérie')).toBe(
      '3 mois offerts',
    )
  })

  it('says on request for Access Suits', () => {
    expect(planPriceLabel({ slug: 'plan-suits' } as Product, 'France')).toBe(
      'Sur devis',
    )
  })

  it('says on request for a plan with no price on the chosen rail', () => {
    // A euro-only plan quoted to an Algerian must not show the euro figure as
    // though it were dinars.
    expect(
      planPriceLabel(
        { slug: 'plan-x', price: 250, termDays: 365 } as Product,
        'Algérie',
      ),
    ).toBe('Sur devis')
  })

  it('says per year for a yearly euro plan, not per month', () => {
    expect(
      planPriceLabel(
        { slug: 'plan-x', price: 250, termDays: 365 } as Product,
        'France',
      ),
    ).toBe('250 € / an')
  })
})
