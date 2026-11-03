import { describe, expect, it } from 'vitest'

import {
  currencyForCountry,
  GuestFields,
  guestPayload,
  guestProblems,
  hasProblems,
  phoneOfForm,
  refusalOf,
} from '@/components/Lawasis/guestForm'

const FIELDS: GuestFields = {
  firstName: 'Nadia',
  lastName: 'Benali',
  email: 'Nadia@Example.com',
  dialCode: '+213',
  phone: '0555 12 34 56',
  country: 'Algérie',
  city: 'Alger',
}

describe('the phone of the small form', () => {
  it('joins the country code and the number, without the leading zero', () => {
    expect(phoneOfForm('+213', '0555 12 34 56')).toBe('+213555123456')
    expect(phoneOfForm('+33', '6 38 05 02 87')).toBe('+33638050287')
  })

  it('is empty when no number was typed', () => {
    expect(phoneOfForm('+213', '  ')).toBe('')
  })
})

describe('what is wrong with the small form', () => {
  it('finds nothing wrong with a complete form', () => {
    expect(hasProblems(guestProblems(FIELDS, true))).toBe(false)
  })

  it.each([
    ['firstName', { firstName: 'N' }],
    ['lastName', { lastName: '  ' }],
    ['email', { email: 'nadia@' }],
    ['phone', { phone: '12' }],
    ['phone', { phone: '' }],
    ['country', { country: '' }],
    ['city', { city: 'A' }],
  ])('flags %s beside its field', (field, over) => {
    const problems = guestProblems({ ...FIELDS, ...over }, true)
    expect(problems[field as keyof typeof problems]).toBeTruthy()
  })

  it('asks for the conditions to be accepted', () => {
    expect(guestProblems(FIELDS, false).consent).toMatch(/conditions/i)
  })

  it('lists every problem at once, not only the first', () => {
    const problems = guestProblems(
      { ...FIELDS, firstName: '', email: 'x', city: '' },
      false,
    )
    expect(Object.keys(problems).sort()).toEqual([
      'city',
      'consent',
      'email',
      'firstName',
    ])
  })
})

describe('what is sent', () => {
  it('is the visitor’s details, tidied, and nothing about the price', () => {
    expect(
      guestPayload({ ...FIELDS, firstName: '  Nadia ', lastName: 'Ben  ali' }),
    ).toEqual({
      firstName: 'Nadia',
      lastName: 'Ben ali',
      email: 'nadia@example.com',
      phone: '+213555123456',
      country: 'Algérie',
      city: 'Alger',
      consent: true,
    })
  })
})

describe('the way to pay a country points to', () => {
  it.each([
    ['Algérie', 'DZD'],
    ['algerie', 'DZD'],
    ['Algeria', 'DZD'],
    ['France', 'EUR'],
    ['Belgique', 'EUR'],
    ['Autre pays', 'EUR'],
    ['', 'EUR'],
  ])('%s → %s', (country, currency) => {
    expect(currencyForCountry(country)).toBe(currency)
  })
})

describe('how the server’s refusal is told', () => {
  it('offers to sign in when the address already has a space', () => {
    const refusal = refusalOf({
      code: 'EMAIL_HAS_ACCOUNT',
      message: 'Cette adresse e-mail a déjà un espace Qanoune.',
    })
    expect(refusal.signIn).toBe(true)
    expect(refusal.message).toMatch(/espace Qanoune/)
  })

  it('says the person is already registered, without offering to sign in', () => {
    const refusal = refusalOf({ code: 'already_registered', message: 'x' })
    expect(refusal.signIn).toBe(false)
    expect(refusal.message).toMatch(/déjà inscrit/)
  })

  it('shows the server’s own words for anything else, with a fallback', () => {
    expect(
      refusalOf({ code: 'closed', message: 'Inscriptions closes.' }),
    ).toEqual({ signIn: false, message: 'Inscriptions closes.' })
    expect(refusalOf(new Error('')).message).toMatch(/n’a pas pu/)
    expect(refusalOf(undefined).signIn).toBe(false)
  })
})
