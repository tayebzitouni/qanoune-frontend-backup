import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import {
  isDinarCountry,
  planPriceDisplay,
  planPriceLabel,
  planPriceParts,
  purchaseLabels,
  termInWords,
  termWord,
} from '@/api/planPricing'

/** Access Plus as the API returns it from #151 onwards. */
const accessPlus = {
  slug: 'plan-oustad',
  price: 35,
  priceDzd: 30000,
  termDays: 30,
  termDaysDzd: 183,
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
    expect(planPriceLabel(accessPlus, 'Algérie')).toBe(
      '30\u00a0000 DZD / 6 mois',
    )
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

describe('planPriceParts', () => {
  it('states both rails, in the same format, before a country is known', () => {
    expect(planPriceParts(accessPlus)).toEqual([
      '35 € / mois',
      '30 000 DZD / 6 mois',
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
    ).toEqual(['35 € / mois', '30 000 DZD / 6 mois'])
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

describe('termWord', () => {
  it('says a term in words', () => {
    expect(termWord(30)).toBe('mois')
    expect(termWord(365)).toBe('an')
    expect(termWord(183)).toBe('6 mois')
    expect(termWord(182)).toBe('6 mois')
    expect(termWord(90)).toBe('3 mois')
    expect(termWord(45)).toBe('45 jours')
  })
})

describe('planPriceDisplay', () => {
  it('puts the monthly euro price in the circle and the six Algerian months in the sentence', () => {
    expect(planPriceDisplay(accessPlus)).toEqual({
      main: '35 € / mois',
      sub: null,
      detail: 'En Algérie : 6 mois à 30 000 DZD',
    })
  })

  it('shows the annual euro price under the monthly one when the plan has it', () => {
    const display = planPriceDisplay({
      ...accessPlus,
      annualPrice: 420,
    } as Product)
    expect(display.main).toBe('35 € / mois')
    expect(display.sub).toBe('ou 420 € / an')
    expect(display.detail).toBe('En Algérie : 6 mois à 30 000 DZD')
  })

  it('adds a year in dinars to the Algerian sentence only when the plan has one', () => {
    const display = planPriceDisplay({
      ...accessPlus,
      annualPriceDzd: 55000,
    } as Product)
    expect(display.detail).toBe(
      'En Algérie : 6 mois à 30 000 DZD ou 1 an à 55 000 DZD',
    )
  })

  it('follows the plan: an admin edit changes what is shown', () => {
    const edited = planPriceDisplay({
      ...accessPlus,
      price: 40,
      priceDzd: 36000,
    } as Product)
    expect(edited.main).toBe('40 € / mois')
    expect(edited.detail).toContain('36 000 DZD')
  })

  it('does not say a one-off plan renews by hand', () => {
    expect(
      planPriceDisplay({
        slug: 'plan-x',
        price: 250,
        priceDzd: 37500,
        termDays: 365,
        isRecurring: false,
      } as Product),
    ).toEqual({
      main: '250 € / an',
      sub: null,
      detail: 'En Algérie : 1 an à 37 500 DZD',
    })
  })

  it('has no sentence for a plan sold on one rail only', () => {
    expect(
      planPriceDisplay({
        slug: 'plan-x',
        price: 250,
        termDays: 365,
      } as Product),
    ).toEqual({ main: '250 € / an', sub: null, detail: null })
  })

  it('keeps the free and on-study plans as words', () => {
    expect(planPriceDisplay({ slug: 'plan-marhaba' } as Product).main).toBe(
      '3 mois offerts',
    )
    expect(planPriceDisplay({ slug: 'plan-suits' } as Product).main).toBe(
      'Sur étude',
    )
  })

  it('never invents a price for a plan with none', () => {
    expect(planPriceDisplay({ slug: 'plan-z' } as Product).main).toBe(
      'Sur devis',
    )
  })
})
