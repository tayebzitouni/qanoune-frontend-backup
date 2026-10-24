import { describe, expect, it } from 'vitest'

import {
  DEFAULT_CATALOGUE,
  applyFigures,
  dzdLabel,
  eurLabel,
  figuresFrom,
} from '@/api/catalogue'

describe('figuresFrom', () => {
  it('reads the services out of the plan rows and the consultation tariff', () => {
    const figures = figuresFrom(
      [
        { slug: 'e-orientation', price: 15, priceDzd: 2000, termDays: 365 },
        {
          slug: 'abonnement-start-up',
          price: 250,
          priceDzd: 37500,
          termDays: 30,
        },
        { slug: 'plan-oustad', price: 35, priceDzd: 30000 },
      ],
      { priceAmount: 2900, priceAmountDzd: 800000 },
    )
    expect(figures.orientation).toEqual({ eur: 15, dzd: 2000, termDays: 365 })
    expect(figures.start).toEqual({ eur: 250, dzd: 37500, termDays: 30 })
    expect(figures.consultation).toEqual({ eur: 29, dzd: 8000 })
    // Not a service: left out.
    expect(Object.keys(figures)).not.toContain('plan-oustad')
  })

  it('ignores a row with no price rather than showing 0', () => {
    expect(figuresFrom([{ slug: 'e-orientation', price: 0 }], null)).toEqual({})
  })
})

describe('applyFigures', () => {
  it('keeps the copy’s own prices when nothing is known', () => {
    expect(applyFigures({}).consultation.prix).toBe(
      DEFAULT_CATALOGUE.consultation.prix,
    )
    expect(DEFAULT_CATALOGUE.consultation.prix).toBe('29 €')
  })

  it('lays an admin’s new price over the copy, in euros and dinars', () => {
    const next = applyFigures({
      consultation: { eur: 35, dzd: 9000 },
      perso: { eur: 280, dzd: 42000, termDays: 365 },
      start: { eur: 250, dzd: 37500, termDays: 30 },
    })
    expect(next.consultation.prix).toBe('35 €')
    expect(next.consultation.prixLocal).toBe('9 000 DZD')
    expect(next.forfaits.find((f) => f.slug === 'perso')?.prix).toBe('280 €')
    expect(next.forfaits.find((f) => f.slug === 'perso')?.periode).toBe(
      'par an',
    )
    expect(next.forfaits.find((f) => f.slug === 'start')?.periode).toBe(
      'par mois',
    )
  })

  it('keeps the price quoted in the running text in step', () => {
    const next = applyFigures({ orientation: { eur: 18, dzd: 2500 } })
    expect(next.orientation.prix).toBe('18 €')
    expect(next.orientation.baseline).toContain('18 €')
    expect(next.orientation.baseline).not.toContain('15 €')
  })

  it('drops the dinar line for an offer sold in euros only', () => {
    expect(
      applyFigures({ consultation: { eur: 29, dzd: null } }).consultation
        .prixLocal,
    ).toBeUndefined()
  })
})

describe('labels', () => {
  it('groups thousands with a no-break space and keeps cents', () => {
    expect(eurLabel(29)).toBe('29 €')
    expect(dzdLabel(37500)).toBe('37 500 DZD')
    expect(eurLabel(29.5)).toBe('29,50 €')
  })
})
