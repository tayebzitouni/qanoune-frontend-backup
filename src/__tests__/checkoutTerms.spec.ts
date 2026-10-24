import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import {
  checkoutView,
  isPayable,
  railForCountry,
  railOptions,
} from '@/components/Checkout/checkoutTerms'

const NBSP = ' '

const access = { slug: 'plan-marhaba', displayName: 'Marhaba' } as Product
const accessPlus = {
  slug: 'plan-oustad',
  displayName: 'Oustad',
  price: 35,
  priceDzd: 30000,
  termDays: 30,
  termDaysDzd: 183,
  isRecurring: true,
} as Product
const suits = { slug: 'plan-suits', displayName: 'Suits' } as Product

describe('what is payable', () => {
  it('is only what has a price, and never the Access trial', () => {
    expect(isPayable(accessPlus)).toBe(true)
    expect(isPayable(suits)).toBe(false)
    // Whatever its row says: the trial is free.
    expect(
      isPayable({ ...access, price: 200, priceDzd: 1000 } as Product),
    ).toBe(false)
  })
})

describe('the ways to pay', () => {
  it('lists one way per rail the plan has a price on', () => {
    const options = railOptions(accessPlus)
    expect(options.map((option) => option.rail)).toEqual(['eur', 'dzd'])
    expect(options[0].price).toBe('35 € / mois')
    expect(options[0].detail).toContain('automatique')
    expect(options[1].price).toBe(`30${NBSP}000 DZD / 6 mois`)
    expect(options[1].detail).toContain('unique')
  })

  it('lists none for what costs nothing today', () => {
    expect(railOptions(access)).toEqual([])
    expect(railOptions(suits)).toEqual([])
  })

  it('follows the country: dinars in Algeria, euros everywhere else', () => {
    expect(railForCountry('Algérie')).toBe('dzd')
    expect(railForCountry('ALGERIE')).toBe('dzd')
    expect(railForCountry('France')).toBe('eur')
    expect(railForCountry('Belgique')).toBe('eur')
  })

  it('says nothing until a country is chosen', () => {
    expect(railForCountry('')).toBeNull()
    expect(railForCountry(undefined)).toBeNull()
  })
})

describe('the payment page', () => {
  it('shows 0 € and 0 DZD for Access, and says what follows the three months', () => {
    const view = checkoutView(access, 'eur')
    expect(view.payable).toBe(false)
    expect(view.name).toBe('Access')
    expect(view.total).toBe('0 €')
    expect(view.other).toBe('0 DZD')
    expect(view.button).toBe('Continuer sans paiement')
    expect(view.terms.join(' ')).toContain('Aucun montant')
  })

  it('shows 0 for Suits too — nothing is asked at this step', () => {
    const view = checkoutView(suits, 'eur')
    expect(view.payable).toBe(false)
    expect(view.total).toBe('0 €')
    expect(view.other).toBe('0 DZD')
    expect(view.formula).toBe('Sur étude')
  })

  it('waits for the country before saying what is charged', () => {
    const view = checkoutView(accessPlus, null)
    expect(view.payable).toBe(true)
    expect(view.total).toBe('—')
    expect(view.formula).toBe('Selon votre pays')
    expect(view.totalNote).toContain('pays')
    expect(view.unavailable).toBeUndefined()
    // The free offers need no country at all.
    expect(checkoutView(access, null).total).toBe('0 €')
    expect(checkoutView(suits, null).total).toBe('0 €')
  })

  it('bills Access Plus in euros, renewed automatically', () => {
    const view = checkoutView(accessPlus, 'eur')
    expect(view.payable).toBe(true)
    expect(view.total).toBe('35 €')
    expect(view.other).toBe(`ou 30${NBSP}000 DZD / 6 mois`)
    expect(view.totalLabel).toBe('Montant par échéance')
    expect(view.payment).toBe('Prélèvement automatique (Mollie)')
    expect(view.button).toBe('Payer 35 €')
    expect(view.terms.join(' ')).toContain('chaque mois')
  })

  it('bills Access Plus once, in dinars — with no automatic renewal', () => {
    const view = checkoutView(accessPlus, 'dzd')
    expect(view.total).toBe(`30${NBSP}000 DZD`)
    expect(view.other).toBe('ou 35 € / mois')
    expect(view.button).toBe(`Payer 30${NBSP}000 DZD`)
    expect(view.formula).toBe('Paiement unique · 6 mois')
    expect(view.totalLabel).toBe('Total aujourd’hui')
    const terms = view.terms.join(' ')
    expect(terms).toContain('Pas de prélèvement automatique')
    expect(terms).toContain('par e-mail avant l’échéance')
  })

  it('never charges euros for the dinar rail, nor the other way round', () => {
    const noDinars = { ...accessPlus, priceDzd: null } as unknown as Product
    const inDinars = checkoutView(noDinars, 'dzd')
    expect(inDinars.unavailable).toBe(true)
    expect(inDinars.terms.join(' ')).not.toContain('35')

    const noEuros = { ...accessPlus, price: 0 } as Product
    expect(checkoutView(noEuros, 'eur').unavailable).toBe(true)
  })
})
