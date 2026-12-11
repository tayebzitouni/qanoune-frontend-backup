import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import {
  phoneForServer,
  indicatifDe,
} from '@/components/Adhesion/lv/contactFields'
import merge from '@/components/Adhesion/lv/merge'
import {
  answerRows,
  currencyFor,
  meetingText,
  suitsStatusLabel,
} from '@/components/Admin/suitsView'
import {
  money,
  payOptions,
  railOf,
  termsFor,
} from '@/components/Checkout/lv/periods'

const choosable = (options: ReturnType<typeof payOptions>) =>
  options.filter((option) => !option.unavailable)

const plusPlan = (over: Partial<Product> = {}): Product =>
  ({
    id: 'p1',
    slug: 'plan-oustad',
    displayName: 'Access Plus',
    price: 35,
    priceDzd: 30000,
    termDays: 30,
    termDaysDzd: 183,
    isRecurring: true,
    annualPrice: 420,
    annualPriceDzd: null,
    ...over,
  }) as Product

describe('class names where the last word wins', () => {
  it('lets the caller replace a size, a radius and a colour', () => {
    expect(
      merge('h-9 rounded-md bg-primary px-4', 'h-14 rounded-full bg-yellow'),
    ).toBe('px-4 h-14 rounded-full bg-yellow')
  })

  it('keeps a responsive override next to the base it overrides', () => {
    expect(merge('h-10', 'h-14 lg:h-10')).toBe('h-14 lg:h-10')
  })

  it('lets size-20 replace a height and a width, and p-4 a px/py', () => {
    expect(merge('h-9 w-9', 'size-20')).toBe('size-20')
    expect(merge('px-4 py-2 text-sm', 'p-4')).toBe('text-sm p-4')
  })

  it('lets a caller change how a button wraps and aligns its content', () => {
    expect(
      merge('whitespace-nowrap items-center', 'whitespace-normal items-start'),
    ).toBe('whitespace-normal items-start')
    expect(
      merge('justify-center font-medium', 'justify-between font-normal'),
    ).toBe('justify-between font-normal')
  })

  it('does not mistake a text size for a text colour or an alignment', () => {
    expect(merge('text-sm text-primary', 'text-center text-xs')).toBe(
      'text-primary text-center text-xs',
    )
  })
})

describe('how an Access Plus cabinet can pay', () => {
  it('offers a year and a month in euros, a year first', () => {
    const options = payOptions(plusPlan(), 'eur')
    expect(options.map((option) => option.key)).toEqual(['annual', 'monthly'])
    expect(options[0]).toMatchObject({
      amount: 420,
      currency: 'EUR',
      termDays: 365,
      autoRenews: false,
      period: 'annual',
    })
    expect(options[1]).toMatchObject({
      amount: 35,
      currency: 'EUR',
      autoRenews: true,
      period: 'monthly',
    })
  })

  it('offers Algeria one thing: six months for 30 000 DZD, paid once', () => {
    const options = payOptions(plusPlan(), 'dzd')
    // No month (SATIM cannot renew) and no invented year.
    expect(options.map((option) => option.key)).toEqual(['default'])
    expect(options[0].period).toBeUndefined()
    expect(options[0]).toMatchObject({
      title: '6 mois',
      amount: 30000,
      currency: 'DZD',
      termDays: 183,
      autoRenews: false,
    })
  })

  it('adds a year in dinars only if the plan carries an annual dinar price', () => {
    const options = payOptions(plusPlan({ annualPriceDzd: 55000 }), 'dzd')
    expect(options.map((option) => option.key)).toEqual(['default', 'annual'])
    expect(options[1]).toMatchObject({ amount: 55000, period: 'annual' })
  })

  it('shows an annual total while quoting only the first dinar instalment', () => {
    const options = payOptions(
      plusPlan({ priceDzd: 42000, annualPriceDzd: 84000 }),
      'dzd',
    )
    expect(options).toHaveLength(1)
    expect(options[0]).toMatchObject({
      period: 'annual',
      amount: 42000,
      annualTotal: 84000,
      termDays: 183,
      autoRenews: false,
    })
  })

  it('shows only the month while the plan has no annual price', () => {
    const options = payOptions(
      plusPlan({ annualPrice: null, annualPriceDzd: null }),
      'eur',
    )
    expect(options.map((option) => option.key)).toEqual(['monthly'])
  })

  it('offers nothing where the plan has no price on the rail', () => {
    expect(choosable(payOptions(plusPlan({ priceDzd: null }), 'dzd'))).toEqual(
      [],
    )
  })

  it('follows the country, Algeria in dinars and everywhere else in euros', () => {
    expect(railOf('Algérie')).toBe('dzd')
    expect(railOf('algerie')).toBe('dzd')
    expect(railOf('france')).toBe('eur')
    expect(railOf(undefined)).toBe('eur')
  })

  it('words the conditions for a standing order and for a single payment', () => {
    const [annual, monthly] = payOptions(plusPlan(), 'eur')
    expect(termsFor(monthly)[0]).toContain(
      'prélevés automatiquement chaque mois',
    )
    expect(termsFor(annual)[0]).toContain('réglés en une fois')
    expect(termsFor(annual)[1]).toContain('Pas de renouvellement')
    expect(money(420, 'EUR')).toBe('420 €')
    expect(money(60000, 'DZD')).toBe('60 000 DZD')
  })
})

describe('the phone as the server stores it', () => {
  it('drops the zero people write before a national number', () => {
    expect(phoneForServer('+213', '0651 88 35 98')).toBe('+213651883598')
    expect(phoneForServer('+33', '6 12 34 56 78')).toBe('+33612345678')
    expect(phoneForServer('+213', '')).toBe('')
  })

  it('finds the code of a country however it is spelled', () => {
    expect(indicatifDe('Algérie')).toBe('+213')
    expect(indicatifDe('belgique')).toBe('+32')
    expect(indicatifDe('')).toBe('+213')
  })
})

describe('what the team sees of a Suits request', () => {
  it('names the statuses', () => {
    expect(suitsStatusLabel('requested')).toBe('Rendez-vous réservé')
    expect(suitsStatusLabel('payment_sent')).toBe('Lien de paiement envoyé')
    expect(suitsStatusLabel('whatever')).toBe('whatever')
  })

  it('shows a meeting in the team’s zone', () => {
    expect(meetingText('2026-11-03T08:30:00.000Z')).toContain('09:30')
    expect(meetingText('2026-11-03T08:30:00.000Z')).toContain('heure d’Alger')
    expect(meetingText(null)).toBe('Pas de rendez-vous')
  })

  it('lists what the cabinet said, in a fixed order, leaving out the empty', () => {
    const rows = answerRows({
      onlinePresence: 'Site web uniquement',
      yearsExperience: '8',
      skills: ['Contentieux', 'Droit social'],
      references: '',
      certified: true,
      unknown: 'x',
    })
    expect(rows.map((row) => row.label)).toEqual([
      'Années d’expérience',
      'Présence en ligne',
      'Compétences principales',
      'Exactitude certifiée par le cabinet',
    ])
    expect(rows[2].value).toBe('Contentieux, Droit social')
    expect(rows[3].value).toBe('Oui')
  })

  it('takes the currency from the cabinet’s country', () => {
    expect(currencyFor('Algérie')).toBe('DZD')
    expect(currencyFor('algerie')).toBe('DZD')
    expect(currencyFor('france')).toBe('EUR')
    expect(currencyFor(null)).toBe('EUR')
  })
})
