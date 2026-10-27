import { cleanup, fireEvent, render, within } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import SearchBar from '@/components/Directory/SearchBar'

const push = vi.fn()
let routerQuery: Record<string, string> = {}

vi.mock('next/router', () => ({
  useRouter: () => ({ push, query: routerQuery }),
}))

const professions = [
  { slug: 'avocat', displayName: 'Avocat' },
  { slug: 'notaire', displayName: 'Notaire' },
  { slug: 'huissier', displayName: 'Huissier' },
]
const skills = [
  { slug: 'droit-civil', displayName: 'Droit civil', speciality: 'avocat' },
]
const countries = [
  { slug: 'Belgique', displayName: 'Belgique' },
  { slug: 'France', displayName: 'France' },
]
const cities = [
  { slug: 'Bruxelles', displayName: 'Bruxelles', country: 'Belgique' },
  { slug: 'Paris', displayName: 'Paris', country: 'France' },
]
const classes = { form: 'f', group: 'g', select: 's', btnWrap: 'b' }

const renderBar = () =>
  render(
    <SearchBar
      countries={countries as never}
      cities={cities as never}
      professions={professions as never}
      skills={skills as never}
      classes={classes}
    />,
  )

const field = (container: HTMLElement, name: string) =>
  container.querySelector(`select[name=${name}]`) as HTMLSelectElement | null

const choose = (select: HTMLSelectElement, value: string) =>
  fireEvent.change(select, { target: { value } })

describe('Home search', () => {
  beforeEach(() => {
    push.mockClear()
    routerQuery = {}
  })
  afterEach(cleanup)

  it('shows Compétence for every profession, notaire and huissier included', () => {
    // The team's competence file lists competences for all of them.
    const { container } = renderBar()
    expect(field(container, 'skill')).toBeTruthy()

    choose(field(container, 'speciality') as HTMLSelectElement, 'notaire')
    expect(field(container, 'skill')).toBeTruthy()

    choose(field(container, 'speciality') as HTMLSelectElement, 'huissier')
    expect(field(container, 'skill')).toBeTruthy()

    choose(field(container, 'speciality') as HTMLSelectElement, 'avocat')
    expect(field(container, 'skill')).toBeTruthy()
  })

  it('clears a competence chosen before switching to another profession', () => {
    const { container } = renderBar()
    choose(field(container, 'speciality') as HTMLSelectElement, 'avocat')
    choose(field(container, 'skill') as HTMLSelectElement, 'droit-civil')
    choose(field(container, 'speciality') as HTMLSelectElement, 'notaire')

    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    const { query } = push.mock.calls[0][0]
    expect(query.speciality).toBe('notaire')
    expect(query.skill).toBeFalsy()
  })

  it('groups a long competence list under its headings', () => {
    skills.push(
      {
        slug: 'a-domaine',
        displayName: 'A',
        speciality: 'avocat',
        group: 'Domaines principaux',
      } as never,
      {
        slug: 'a-type',
        displayName: 'B',
        speciality: 'avocat',
        group: 'Types d’intervention',
      } as never,
    )
    const { container } = renderBar()
    choose(field(container, 'speciality') as HTMLSelectElement, 'avocat')
    const labels = Array.from(
      (field(container, 'skill') as HTMLSelectElement).querySelectorAll(
        'optgroup',
      ),
    ).map((group) => group.getAttribute('label'))
    skills.length = 1
    expect(labels).toEqual(['Domaines principaux', 'Types d’intervention'])
  })

  it('still sends the competence for an avocat, and still goes to /annuaire', () => {
    const { container } = renderBar()
    choose(field(container, 'speciality') as HTMLSelectElement, 'avocat')
    choose(field(container, 'skill') as HTMLSelectElement, 'droit-civil')
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    expect(push.mock.calls[0][0].pathname).toBe('/annuaire')
    expect(push.mock.calls[0][0].query).toMatchObject({
      speciality: 'avocat',
      skill: 'droit-civil',
      page: 1,
    })
  })

  it('keeps the country and Belgian city logic for a notaire', () => {
    const { container } = renderBar()
    choose(field(container, 'speciality') as HTMLSelectElement, 'notaire')
    choose(field(container, 'country') as HTMLSelectElement, 'Belgique')
    const city = field(container, 'city') as HTMLSelectElement
    expect(within(city).getByText('Bruxelles')).toBeTruthy()
    choose(city, 'Bruxelles')
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    expect(push.mock.calls[0][0].query).toMatchObject({
      speciality: 'notaire',
      country: 'Belgique',
      city: 'Bruxelles',
    })
  })

  it('reloads the city choices and clears the old city when country changes', () => {
    const { container } = renderBar()
    const country = field(container, 'country') as HTMLSelectElement

    choose(country, 'Belgique')
    let city = field(container, 'city') as HTMLSelectElement
    choose(city, 'Bruxelles')

    choose(country, 'France')
    city = field(container, 'city') as HTMLSelectElement

    expect(city.value).toBe('')
    expect(within(city).queryByText('Bruxelles')).toBeNull()
    expect(within(city).getByText('Paris')).toBeTruthy()
  })
})
