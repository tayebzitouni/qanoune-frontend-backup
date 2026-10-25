import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import BlogSearch from '@/components/Blog/BlogSearch'

const push = vi.fn()
let query: Record<string, string> = {}

vi.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/guides', query, push }),
}))

const countries = [
  { slug: 'Algérie', displayName: 'Algérie' },
  { slug: 'Tunisie', displayName: 'Tunisie' },
  { slug: 'France', displayName: 'France' },
] as never

const view = () => render(<BlogSearch categories={[]} countries={countries} />)

const lastQuery = () => push.mock.calls[push.mock.calls.length - 1][0].query

beforeEach(() => {
  push.mockClear()
  query = {}
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('the guides search form', () => {
  it('applies a country the moment it is chosen, without pressing Recherche', () => {
    view()
    fireEvent.change(screen.getByDisplayValue('Pays'), {
      target: { value: 'Tunisie' },
    })
    expect(push).toHaveBeenCalledTimes(1)
    expect(lastQuery()).toEqual({ country: 'Tunisie', page: '1' })
  })

  it('follows the typing once it pauses, and only once', () => {
    view()
    const input = screen.getByPlaceholderText('Mot clé')
    fireEvent.change(input, { target: { value: 'l' } })
    fireEvent.change(input, { target: { value: 'lo' } })
    fireEvent.change(input, { target: { value: 'loi' } })
    expect(push).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(push).toHaveBeenCalledTimes(1)
    expect(lastQuery()).toEqual({ name: 'loi', page: '1' })
  })

  it('combines the text with the country already chosen', () => {
    query = { country: 'Tunisie' }
    view()
    fireEvent.change(screen.getByPlaceholderText('Mot clé'), {
      target: { value: 'test' },
    })
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(lastQuery()).toEqual({ country: 'Tunisie', name: 'test', page: '1' })
  })

  it('submits on Enter and on the button', async () => {
    view()
    fireEvent.change(screen.getByPlaceholderText('Mot clé'), {
      target: { value: 'bail' },
    })
    await act(async () => {
      fireEvent.submit(
        screen
          .getByPlaceholderText('Mot clé')
          .closest('form') as HTMLFormElement,
      )
    })
    expect(lastQuery()).toEqual({ name: 'bail', page: '1' })
  })

  it('goes back to the first page whenever the filters change', () => {
    query = { country: 'Algérie', page: '3' }
    view()
    fireEvent.change(screen.getByDisplayValue('Algérie'), {
      target: { value: 'Tunisie' },
    })
    expect(lastQuery().page).toBe('1')
  })

  it('does nothing when the same country is chosen again', () => {
    query = { country: 'Tunisie' }
    view()
    fireEvent.change(screen.getByDisplayValue('Tunisie'), {
      target: { value: 'Tunisie' },
    })
    expect(push).not.toHaveBeenCalled()
  })

  it('offers to clear the filters only when there are some, and clears them all', () => {
    view()
    expect(screen.queryByText(/Effacer les filtres/)).toBeNull()
    cleanup()

    query = { country: 'France', name: 'tva', page: '2' }
    view()
    fireEvent.click(screen.getByText(/Effacer les filtres/))
    expect(lastQuery()).toEqual({})
  })

  it('"Tout" removes the country from the address', () => {
    query = { country: 'France' }
    view()
    fireEvent.change(screen.getByDisplayValue('France'), {
      target: { value: 'ALL' },
    })
    expect('country' in lastQuery()).toBe(false)
  })
})
