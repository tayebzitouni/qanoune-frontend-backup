import { describe, expect, it } from 'vitest'

import {
  clearedSearchQuery,
  differsFromQuery,
  hasActiveFilters,
  nextSearchQuery,
  searchValuesFromQuery,
} from '@/components/Blog/blogSearchQuery'

describe('the guides search form', () => {
  it('puts what was typed and chosen in the address', () => {
    expect(
      nextSearchQuery(
        {},
        { name: 'loi 18-07', country: 'Algérie', category: 'droit' },
      ),
    ).toEqual({
      name: 'loi 18-07',
      country: 'Algérie',
      category: 'droit',
      page: '1',
    })
  })

  it('goes back to the first page', () => {
    expect(nextSearchQuery({ page: '4' }, { name: 'x' }).page).toBe('1')
  })

  it('takes a filter off the address when it is emptied or set to "Tout"', () => {
    const next = nextSearchQuery(
      { name: 'old', country: 'France', category: 'droit', page: '2' },
      { name: '  ', country: 'ALL', category: 'droit' },
    )
    expect(next).toEqual({ category: 'droit', page: '1' })
    expect('name' in next).toBe(false)
    expect('country' in next).toBe(false)
  })

  it('keeps the rest of the address', () => {
    expect(nextSearchQuery({ tag: 'fiscalite' }, { name: 'tva' }).tag).toBe(
      'fiscalite',
    )
  })

  it('shows what the address holds, and nothing for what it lacks', () => {
    expect(searchValuesFromQuery({ name: 'tva', country: 'France' })).toEqual({
      name: 'tva',
      country: 'France',
      category: '',
    })
    expect(searchValuesFromQuery({ name: ['a', 'b'] }).name).toBe('a')
  })
})

describe('the filters on the address', () => {
  it('knows whether any filter is active, ignoring "Tout" and blanks', () => {
    expect(hasActiveFilters({})).toBe(false)
    expect(hasActiveFilters({ country: 'ALL', name: '  ' })).toBe(false)
    expect(hasActiveFilters({ page: '3' })).toBe(false)
    expect(hasActiveFilters({ country: 'France' })).toBe(true)
    expect(hasActiveFilters({ name: 'tva' })).toBe(true)
  })

  it('clears the three filters and the page, and nothing else', () => {
    expect(
      clearedSearchQuery({
        name: 'x',
        country: 'France',
        category: 'droit',
        page: '2',
        tag: 'fiscalite',
      }),
    ).toEqual({ tag: 'fiscalite' })
  })

  it('does not reload for a choice the address already answers', () => {
    expect(differsFromQuery({ country: 'France' }, { country: 'France' })).toBe(
      false,
    )
    expect(differsFromQuery({}, { country: 'ALL' })).toBe(false)
    expect(differsFromQuery({}, { name: '   ' })).toBe(false)
    expect(
      differsFromQuery({ country: 'France' }, { country: 'Tunisie' }),
    ).toBe(true)
    expect(differsFromQuery({ country: 'France' }, { country: 'ALL' })).toBe(
      true,
    )
  })
})
