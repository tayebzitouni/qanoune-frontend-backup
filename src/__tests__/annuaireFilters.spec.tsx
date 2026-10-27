import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import FiltersPanel, {
  AnnuaireFilters,
  hasSkillFilter,
} from '@/components/Annuaire/FiltersPanel'

const professions = [
  { slug: 'avocat', displayName: 'Avocat' },
  { slug: 'E-Comptable', displayName: 'E-Comptable' },
  { slug: 'notaire', displayName: 'Notaire' },
  { slug: 'huissier', displayName: 'Huissier' },
]
const skills = [
  { slug: 'droit-civil', displayName: 'Droit civil', speciality: 'avocat' },
  {
    slug: 'commissaire-au-compte',
    displayName: 'Commissaire au compte',
    speciality: 'E-Comptable',
  },
]
const countries = [
  { slug: 'France', displayName: 'France' },
  { slug: 'Belgique', displayName: 'Belgique' },
]
const cities = [
  { slug: 'Bruxelles', displayName: 'Bruxelles', country: 'Belgique' },
  { slug: 'Paris', displayName: 'Paris', country: 'France' },
]

const renderPanel = (patch: Partial<AnnuaireFilters>) =>
  render(
    <FiltersPanel
      filters={{ speciality: '', skill: '', country: '', city: '', ...patch }}
      professions={professions as never}
      skills={skills as never}
      countries={countries as never}
      cities={cities as never}
      onChange={() => undefined}
    />,
  )

describe('Annuaire filters', () => {
  afterEach(cleanup)

  it('offers the competence filter to every profession', () => {
    // The team's competence file lists competences for notaries and bailiffs
    // too, so none is left out any more.
    expect(hasSkillFilter('notaire')).toBe(true)
    expect(hasSkillFilter('Huissier')).toBe(true)
    expect(hasSkillFilter('avocat')).toBe(true)
    expect(hasSkillFilter('E-Comptable')).toBe(true)
    expect(hasSkillFilter('')).toBe(true)
    expect(hasSkillFilter(undefined)).toBe(true)
  })

  it('shows Compétence for every profession, notaire and huissier included', () => {
    for (const speciality of ['notaire', 'huissier']) {
      const { unmount } = renderPanel({ speciality })
      expect(screen.getByLabelText('Compétence')).toBeTruthy()
      expect(screen.getByLabelText('Profession')).toBeTruthy()
      unmount()
    }
  })

  it('groups a long competence list under its headings', () => {
    const grouped = [
      { slug: 'a', displayName: 'A', speciality: 'avocat', group: 'Domaines' },
      { slug: 'b', displayName: 'B', speciality: 'avocat', group: 'Types' },
    ]
    const { container } = render(
      <FiltersPanel
        filters={{ speciality: 'avocat', skill: '', country: '', city: '' }}
        professions={professions as never}
        skills={grouped as never}
        countries={countries as never}
        cities={cities as never}
        onChange={() => undefined}
      />,
    )
    const labels = Array.from(container.querySelectorAll('optgroup')).map(
      (group) => group.getAttribute('label'),
    )
    expect(labels).toEqual(['Domaines', 'Types'])
  })

  it('keeps Compétence for an avocat and an e-comptable', () => {
    for (const speciality of ['avocat', 'E-Comptable']) {
      const { unmount } = renderPanel({ speciality })
      expect(screen.getByLabelText('Compétence')).toBeTruthy()
      unmount()
    }
  })

  it('keeps Commissaire au compte as a competence, not a profession', () => {
    renderPanel({ speciality: 'E-Comptable' })
    const profession = screen.getByLabelText('Profession') as HTMLSelectElement
    const skill = screen.getByLabelText('Compétence') as HTMLSelectElement
    expect(
      Array.from(profession.options).some((o) => /commissaire/i.test(o.text)),
    ).toBe(false)
    expect(
      Array.from(skill.options).some((o) => /commissaire/i.test(o.text)),
    ).toBe(true)
  })

  it('offers Belgique and its cities', () => {
    renderPanel({ speciality: 'notaire', country: 'Belgique' })
    const country = screen.getByLabelText('Pays') as HTMLSelectElement
    const city = screen.getByLabelText('Ville') as HTMLSelectElement
    expect(Array.from(country.options).map((o) => o.text)).toContain('Belgique')
    expect(Array.from(city.options).map((o) => o.text)).toEqual([
      'Tout',
      'Bruxelles',
    ])
  })
})
