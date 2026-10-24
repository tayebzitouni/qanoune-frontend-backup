import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import {
  accessPlusQuote,
  isDinarCountry,
  planPriceDisplay,
  planPriceLabel,
  parsePeriod,
  planPriceParts,
  purchaseLabels,
  termInWords,
} from '@/api/planPricing'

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
    expect(planPriceLabel(accessPlus, 'Algérie')).toBe('82\u00a0500 DZD / an')
  })

  it('quotes Access Plus elsewhere as a monthly euro price', () => {
    expect(planPriceLabel(accessPlus, 'France')).toBe('550 € / an')
    expect(planPriceLabel(accessPlus, 'France', 'mensuel')).toBe('45 € / mois')
  })

  it('quotes the euro price before a country has been chosen', () => {
    expect(planPriceLabel(accessPlus, '')).toBe('550 € / an')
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

describe('planPriceParts', () => {
  it('states both rails, in the same format, before a country is known', () => {
    expect(planPriceParts(accessPlus)).toEqual([
      '35 € / mois',
      '60 000 DZD / an',
    ])
  })

  it('uses the dinar term the API gives, not the euro one', () => {
    expect(
      planPriceParts({
        slug: 'plan-oustad',
        price: 35,
        priceDzd: 30000,
        termDays: 30,
        termDaysDzd: 183,
      } as Product),
    ).toEqual(['35 € / mois', '30 000 DZD / 183 jours'])
  })

  it('shows a single price when the plan has only one rail', () => {
    expect(
      planPriceParts({ slug: 'plan-x', price: 250, termDays: 365 } as Product),
    ).toEqual(['250 € / an'])
    expect(
      planPriceParts({
        slug: 'plan-y',
        price: 0,
        priceDzd: 1000,
        termDays: 365,
      } as Product),
    ).toEqual(['1 000 DZD / an'])
  })

  it('keeps the special plans as words, not figures', () => {
    expect(planPriceParts({ slug: 'plan-marhaba' } as Product)).toEqual([
      '3 mois offerts',
    ])
    expect(planPriceParts({ slug: 'plan-suits' } as Product)).toEqual([
      'Sur devis',
    ])
    expect(planPriceParts({ slug: 'plan-z' } as Product)).toEqual(['Sur devis'])
  })
})

describe('termInWords', () => {
  it('reads a term in running text', () => {
    expect(termInWords(365)).toBe('un an')
    expect(termInWords(30)).toBe('un mois')
    expect(termInWords(183)).toBe('183 jours')
  })
})

describe('purchaseLabels', () => {
  it('charges euros outside Algeria and shows the dinar price as the equivalent', () => {
    const labels = purchaseLabels({ euro: 250, dzd: 37500, country: 'France' })
    expect(labels.charged).toBe('250 €')
    expect(labels.other).toBe('37 500 DZD')
  })

  it('charges dinars the moment the buyer picks Algeria', () => {
    // The gateway follows the country (SATIM in dinars), so the amount does too.
    const labels = purchaseLabels({ euro: 250, dzd: 37500, country: 'Algérie' })
    expect(labels.charged).toBe('37 500 DZD')
    expect(labels.other).toBe('250 €')
  })

  it('does not invent a dinar price an option does not have', () => {
    expect(purchaseLabels({ euro: 40, dzd: null, country: 'Algérie' })).toEqual(
      {
        charged: '40 €',
        other: null,
        otherName: 'Tarif en dinars',
      },
    )
  })

  it('treats an unknown country as the euro rail, like the API', () => {
    expect(purchaseLabels({ euro: 15, dzd: 2000, country: '' }).charged).toBe(
      '15 €',
    )
  })
})

describe('planPriceDisplay', () => {
  it('draws Access Plus as the design does: euros first, the dinar equivalent beneath', () => {
    expect(planPriceDisplay(accessPlus)).toEqual({
      main: '550 €',
      sub: '≈ 82 500 DZD',
      detail: 'par an · ou 45 € / mois (≈ 6 750 DZD / mois)',
    })
  })

  it('has no second line for a plan sold on one rail only', () => {
    expect(
      planPriceDisplay({
        slug: 'plan-x',
        price: 250,
        termDays: 365,
      } as Product),
    ).toEqual({ main: '250 € / an', sub: null, detail: null })
    expect(
      planPriceDisplay({
        slug: 'plan-y',
        price: 0,
        priceDzd: 1000,
        termDays: 365,
      } as Product),
    ).toEqual({ main: '1 000 DZD / an', sub: null, detail: null })
  })

  it('keeps the free and on-study plans as words', () => {
    expect(planPriceDisplay({ slug: 'plan-marhaba' } as Product)).toEqual({
      main: '3 mois offerts',
      sub: null,
      detail: null,
    })
    expect(planPriceDisplay({ slug: 'plan-suits' } as Product)).toEqual({
      main: 'Sur étude',
      sub: null,
      detail: null,
    })
  })

  it('never invents a price for a plan with none', () => {
    expect(planPriceDisplay({ slug: 'plan-z' } as Product)).toEqual({
      main: 'Sur devis',
      sub: null,
      detail: null,
    })
  })
})

describe('Access Plus quote', () => {
  it('prices the year and the month as agreed', () => {
    expect(accessPlusQuote('annuel')).toEqual({
      euros: 550,
      dzd: 82500,
      dzdIsExact: true,
      unit: 'an',
    })
    expect(accessPlusQuote('mensuel')).toEqual({
      euros: 45,
      dzd: 6750,
      dzdIsExact: false,
      unit: 'mois',
    })
  })

  it('reads anything but "mensuel" as annual', () => {
    expect(parsePeriod('mensuel')).toBe('mensuel')
    expect(parsePeriod('annuel')).toBe('annuel')
    expect(parsePeriod(undefined)).toBe('annuel')
    expect(parsePeriod('x')).toBe('annuel')
  })
})
