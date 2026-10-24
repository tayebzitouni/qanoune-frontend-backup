import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import { checkoutView, isPayable } from '@/components/Checkout/checkoutTerms'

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

describe('the payment page', () => {
  it('charges nothing for Access and says what follows the three months', () => {
    const view = checkoutView(access, 'France')
    expect(view.payable).toBe(false)
    expect(view.name).toBe('Access')
    expect(view.formula).toBe('3 mois offerts')
    expect(view.button).toBe('Continuer sans paiement')
    expect(view.terms.join(' ')).toContain('Aucun montant')
  })

  it('asks for no payment for Suits, which is studied first', () => {
    const view = checkoutView(suits, 'France')
    expect(view.payable).toBe(false)
    expect(view.formula).toBe('Sur étude')
    expect(view.terms.join(' ')).toContain('carte professionnelle')
  })

  it('bills Access Plus monthly, in euros, outside Algeria', () => {
    const view = checkoutView(accessPlus, 'France')
    expect(view.payable).toBe(true)
    expect(view.total).toBe(`35${NBSP}€ / mois`.replace(NBSP, ' '))
    expect(view.totalLabel).toBe('Montant par échéance')
    expect(view.payment).toBe('Prélèvement automatique (Mollie)')
    expect(view.button).toBe('Payer 35 €')
    expect(view.terms.join(' ')).toContain('chaque mois')
  })

  it('bills Access Plus once, in dinars, in Algeria — with no automatic renewal', () => {
    const view = checkoutView(accessPlus, 'Algérie')
    expect(view.total).toBe(`30${NBSP}000 DZD`)
    expect(view.button).toBe(`Payer 30${NBSP}000 DZD`)
    expect(view.formula).toBe('Paiement unique · 6 mois')
    expect(view.totalLabel).toBe('Total aujourd’hui')
    const terms = view.terms.join(' ')
    expect(terms).toContain('Pas de prélèvement automatique')
    expect(terms).toContain('par e-mail avant l’échéance')
  })

  it('never quotes an Algerian the euro price', () => {
    const noDinars = { ...accessPlus, priceDzd: null } as unknown as Product
    const view = checkoutView(noDinars, 'Algérie')
    expect(view.unavailable).toBe(true)
    expect(view.total).toBeNull()
    expect(view.terms.join(' ')).not.toContain('€')
  })

  it('shows both prices until the country is known', () => {
    const view = checkoutView(accessPlus)
    expect(view.formula).toBe('Selon votre pays')
    expect(view.total).toContain('€')
    expect(view.total).toContain('DZD')
  })
})
