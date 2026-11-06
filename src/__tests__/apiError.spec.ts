import { describe, expect, it } from 'vitest'

import { frenchErrorMessage } from '@/api/account.api'

const fallback = 'Votre profil n’a pas pu être enregistré'

describe('the sentence shown when a save is refused', () => {
  it('reads the French sentence when the body is the validation object itself', () => {
    expect(
      frenchErrorMessage(
        {
          en: ' Gender should not be empty',
          fr: ' Genre ne doit pas être vide',
        },
        fallback,
      ),
    ).toBe('Genre ne doit pas être vide')
  })

  it('reads a message that is still a JSON string', () => {
    expect(
      frenchErrorMessage(
        {
          message: JSON.stringify({
            en: ' Email must be a valid email',
            fr: ' Email doit être un email',
          }),
        },
        fallback,
      ),
    ).toBe('Email doit être un email')
  })

  it('keeps every French sentence when several checks failed at once', () => {
    const body = [
      JSON.stringify({ en: ' a', fr: ' Genre ne doit pas être vide' }),
      JSON.stringify({ en: ' b', fr: ' Email doit être un email' }),
    ].join(', ')
    expect(frenchErrorMessage(body, fallback)).toBe(
      'Genre ne doit pas être vide Email doit être un email',
    )
  })

  it('falls back when the body says nothing a cabinet can use', () => {
    expect(frenchErrorMessage('', fallback)).toBe(fallback)
    expect(frenchErrorMessage('x'.repeat(500), fallback)).toBe(fallback)
  })
})
