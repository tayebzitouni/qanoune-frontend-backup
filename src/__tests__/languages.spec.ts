import { describe, expect, it } from 'vitest'

import {
  LANGUAGE_OPTIONS,
  MAX_LANGUAGES,
  toggleLanguage,
} from '@/api/models/languages'

describe('choosing the languages of a cabinet', () => {
  it('adds a language, and takes it off when chosen again', () => {
    expect(toggleLanguage([], 'Arabe')).toEqual(['Arabe'])
    expect(toggleLanguage(['Arabe', 'Français'], 'Arabe')).toEqual(['Français'])
  })

  it('keeps the order they were chosen in', () => {
    expect(toggleLanguage(['Français'], 'Arabe')).toEqual(['Français', 'Arabe'])
  })

  it('keeps no more than the most the back end accepts', () => {
    const full = [...LANGUAGE_OPTIONS].slice(0, MAX_LANGUAGES) as string[]
    expect(toggleLanguage(full, LANGUAGE_OPTIONS[MAX_LANGUAGES])).toEqual(full)
    // …but one of them can still be taken off.
    expect(toggleLanguage(full, full[0])).toHaveLength(MAX_LANGUAGES - 1)
  })

  it('offers the same list as the back end', () => {
    expect([...LANGUAGE_OPTIONS]).toEqual([
      'Arabe',
      'Français',
      'Anglais',
      'Tamazight',
      'Espagnol',
      'Allemand',
      'Italien',
      'Portugais',
      'Néerlandais',
      'Turc',
      'Russe',
      'Chinois',
    ])
  })
})
