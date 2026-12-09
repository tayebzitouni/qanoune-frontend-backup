import { describe, expect, it } from 'vitest'

import { dialCodeOf } from '@/components/Phone/IndicatifPhone'
import { validateClientInfo } from '@/components/ServiceOfferForm/validationSchema'

const base = (password: string, confirmPassword = password) => ({
  client: {
    firstName: 'Nahla',
    lastName: 'H',
    email: 'nahla@example.com',
    phoneNumber: '+213 551234567',
    country: 'Algérie',
    city: 'Alger',
    password,
    confirmPassword,
  },
  job: { productId: 'p1' },
  acceptTerms: true,
  acceptPrivacy: true,
  acceptSales: true,
})

const issues = async (password: string, confirm?: string) => {
  try {
    await validateClientInfo(true).validate(base(password, confirm), {
      abortEarly: false,
    })
    return []
  } catch (error) {
    return (error as { errors: string[] }).errors
  }
}

describe('the phone code follows the country', () => {
  it('gives the code of each country of the list', () => {
    expect(dialCodeOf('Algérie')).toBe('+213')
    expect(dialCodeOf('Maroc')).toBe('+212')
    expect(dialCodeOf('Tunisie')).toBe('+216')
    expect(dialCodeOf('France')).toBe('+33')
    expect(dialCodeOf('Belgique')).toBe('+32')
  })

  it('leaves the code alone for a country that has none in the list', () => {
    expect(dialCodeOf('Italie')).toBeNull()
    expect(dialCodeOf('')).toBeNull()
    expect(dialCodeOf(undefined)).toBeNull()
  })
})

describe('the password rule is the server’s, shown on the form page', () => {
  it('accepts 8+ characters with a letter and a digit', async () => {
    expect(await issues('motdepasse1')).toEqual([])
  })

  it('refuses what the server would refuse, with a message', async () => {
    expect(await issues('court1')).toContain('8 caractères minimum')
    expect(await issues('motdepassetrop')).toContain(
      'Ajoutez au moins un chiffre',
    )
    expect(await issues('12345678')).toContain('Ajoutez au moins une lettre')
  })

  it('refuses a confirmation that differs', async () => {
    expect(await issues('motdepasse1', 'motdepasse2')).toContain(
      'Les mots de passe ne correspondent pas',
    )
  })
})
