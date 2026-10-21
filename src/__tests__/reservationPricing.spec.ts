import { describe, expect, it } from 'vitest'

import { ConsultationType } from '@/api/models/booking'
import { bothPrices, priceLabelsOf } from '@/components/Reservation/pricing'

const offering = {
  id: 'x',
  name: 'E-Consultation',
  description: null,
  durationMinutes: 30,
  priceAmount: 2900,
  currency: 'EUR',
  priceAmountDzd: 350000,
} as ConsultationType

const flat = (value: string) => value.replace(/\s/g, '')

describe('the reservation prices', () => {
  it('states the euro price and the dinar price of the same offering', () => {
    const labels = priceLabelsOf(offering)
    expect(flat(labels.eur)).toBe('29€')
    expect(flat(labels.dzd as string)).toBe('3500DZD')
    expect(flat(bothPrices(labels))).toBe('29€/3500DZD')
  })

  it('shows only the euro price when the offering is not sold in dinars', () => {
    const labels = priceLabelsOf({ ...offering, priceAmountDzd: null })
    expect(labels.dzd).toBeNull()
    expect(flat(bothPrices(labels))).toBe('29€')
  })

  it('falls back to the indicative euro price before the offering has loaded', () => {
    expect(flat(bothPrices(priceLabelsOf(null)))).toBe('29€')
  })
})
