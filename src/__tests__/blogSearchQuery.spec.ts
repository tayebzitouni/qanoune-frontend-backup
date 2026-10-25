import { describe, expect, it } from 'vitest'

import {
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
