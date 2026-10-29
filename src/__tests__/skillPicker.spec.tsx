import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { FlatSkill } from '@/api/models/common'
import SkillPicker from '@/components/EspacePro/SkillPicker'

const catalogue = [
  {
    slug: 'a',
    displayName: 'Droit pénal',
    speciality: 'avocat',
    group: 'Domaines principaux',
  },
  {
    slug: 'b',
    displayName: 'Droit social',
    speciality: 'avocat',
    group: 'Domaines principaux',
  },
  {
    slug: 'c',
    displayName: 'Droit du travail',
    speciality: 'avocat',
    group: 'Domaines principaux',
  },
  {
    slug: 'd',
    displayName: 'Droit fiscal',
    speciality: 'avocat',
    group: 'Domaines principaux',
  },
  {
    slug: 'e',
    displayName: 'Conseil',
    speciality: 'avocat',
    group: 'Types d’intervention',
  },
] as unknown as FlatSkill[]

let latest = { skills: [] as string[], featured: [] as string[] }

const Harness = ({
  limit = 3,
  start = { skills: [] as string[], featured: [] as string[] },
}) => {
  const [value, setValue] = useState(start)
  latest = value
  return (
    <SkillPicker
      catalogue={catalogue}
      selected={value.skills}
      featured={value.featured}
      limit={limit}
      onChange={setValue}
    />
  )
}

const openPicker = () => {
  const summary = screen.getByText(
    /Choisir mes compétences|Modifier mes compétences/,
  )
  if (!summary.closest('details')?.open) fireEvent.click(summary)
}

const chip = (name: string) => {
  openPicker()
  return screen.getByRole('checkbox', { name }) as HTMLButtonElement
}

describe('SkillPicker', () => {
  afterEach(cleanup)

  it('lets the cabinet pick as many competences as it likes', () => {
    render(<Harness />)
    ;[
      'Droit pénal',
      'Droit social',
      'Droit du travail',
      'Droit fiscal',
    ].forEach((name) => fireEvent.click(chip(name)))
    expect(latest.skills).toHaveLength(4)
  })

  it('stars the first ones as they are picked, up to the plan limit, and no further', () => {
    render(<Harness limit={3} />)
    ;[
      'Droit pénal',
      'Droit social',
      'Droit du travail',
      'Droit fiscal',
    ].forEach((name) => fireEvent.click(chip(name)))
    expect(latest.featured).toEqual([
      'Droit pénal',
      'Droit social',
      'Droit du travail',
    ])
    expect(screen.getByText('Dans l’annuaire : 3 / 3')).toBeTruthy()
  })

  it('refuses a fourth star until one is taken off, then accepts it', () => {
    render(<Harness limit={3} />)
    ;[
      'Droit pénal',
      'Droit social',
      'Droit du travail',
      'Droit fiscal',
    ].forEach((name) => fireEvent.click(chip(name)))
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Mettre « Droit fiscal » dans l’annuaire',
      }),
    )
    expect(screen.getByRole('alert').textContent).toContain('complète')
    expect(latest.featured).not.toContain('Droit fiscal')

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Retirer « Droit pénal » de l’annuaire',
      }),
    )
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Mettre « Droit fiscal » dans l’annuaire',
      }),
    )
    expect(latest.featured).toContain('Droit fiscal')
    expect(latest.featured).toHaveLength(3)
  })

  it('allows six stars on a Suits-sized limit', () => {
    render(<Harness limit={6} />)
    ;[
      'Droit pénal',
      'Droit social',
      'Droit du travail',
      'Droit fiscal',
      'Conseil',
    ].forEach((name) => fireEvent.click(chip(name)))
    expect(latest.featured).toHaveLength(5)
    expect(screen.getByText('Dans l’annuaire : 5 / 6')).toBeTruthy()
  })

  it('removing a competence removes its star too', () => {
    render(
      <Harness
        start={{ skills: ['Droit pénal'], featured: ['Droit pénal'] }}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Retirer « Droit pénal »' }),
    )
    expect(latest).toEqual({ skills: [], featured: [] })
  })

  it('filters the list while typing, ignoring accents and case', () => {
    render(<Harness />)
    openPicker()
    fireEvent.change(screen.getByLabelText('Rechercher une compétence'), {
      target: { value: 'PENAL' },
    })
    expect(screen.queryByRole('checkbox', { name: 'Droit pénal' })).toBeTruthy()
    expect(screen.queryByRole('checkbox', { name: 'Droit social' })).toBeNull()
  })

  it('groups the list under its headings', () => {
    render(<Harness />)
    openPicker()
    expect(screen.getByText('Domaines principaux')).toBeTruthy()
    expect(screen.getByText('Types d’intervention')).toBeTruthy()
  })

  it('starts compact and closes with Escape without losing selected competences', () => {
    render(<Harness />)
    const summary = screen.getByText('Choisir mes compétences')
    expect(summary.closest('details')?.open).toBe(false)
    fireEvent.click(chip('Droit pénal'))
    fireEvent.keyDown(screen.getByLabelText('Rechercher une compétence'), {
      key: 'Escape',
    })
    expect(summary.closest('details')?.open).toBe(false)
    expect(document.activeElement).toBe(summary.closest('summary'))
    expect(latest.skills).toEqual(['Droit pénal'])
    expect(
      screen.getByRole('button', { name: 'Retirer « Droit pénal »' }),
    ).toBeTruthy()
  })

  it('explains an empty search result', () => {
    render(<Harness />)
    openPicker()
    fireEvent.change(screen.getByLabelText('Rechercher une compétence'), {
      target: { value: 'zzzz' },
    })
    expect(screen.getByRole('status').textContent).toBe(
      'Aucune compétence trouvée.',
    )
  })
})
