import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { flatCities, flatCountries } from '@/api/utils'
import { VilleField, VilleOption } from '@/components/Reservation/ContactFields'

const CITIES: VilleOption[] = [
  { displayName: 'Bruxelles', country: 'Belgique' },
  { displayName: 'Anvers', country: 'Belgique' },
  { displayName: 'Alger', country: 'Algérie' },
  { displayName: 'Oran', country: 'Algérie' },
  { displayName: 'Paris', country: 'France' },
]

describe('VilleField', () => {
  afterEach(cleanup)

  it('is a disabled select prompting for a country first, when none is chosen', () => {
    render(<VilleField value='' onChange={() => undefined} cities={CITIES} />)
    const select = screen.getByRole('combobox') as HTMLSelectElement
    expect(select.disabled).toBe(true)
    expect(select.textContent).toContain("Choisissez d'abord un pays")
  })

  it('offers only Belgian cities when the country is Belgique', () => {
    render(
      <VilleField
        value=''
        onChange={() => undefined}
        country='Belgique'
        cities={CITIES}
      />,
    )
    const select = screen.getByRole('combobox') as HTMLSelectElement
    const options = Array.from(select.options).map((o) => o.text)
    expect(options).toContain('Bruxelles')
    expect(options).toContain('Anvers')
    expect(options).not.toContain('Alger')
    expect(options).not.toContain('Paris')
  })

  it('keeps Belgium and Belgian cities in the maintained fallback catalogue', () => {
    expect(
      flatCountries.some((country) => country.displayName === 'Belgique'),
    ).toBe(true)

    render(
      <VilleField
        value=''
        onChange={() => undefined}
        country='Belgique'
        cities={flatCities}
      />,
    )

    const select = screen.getByRole('combobox') as HTMLSelectElement
    const options = Array.from(select.options).map((option) => option.text)
    expect(options).toContain('Bruxelles')
    expect(options).toContain('Liège')
    expect(screen.queryByPlaceholderText('Votre ville')).toBeNull()
  })

  it('offers only Algerian cities when the country is Algérie', () => {
    render(
      <VilleField
        value=''
        onChange={() => undefined}
        country='Algérie'
        cities={CITIES}
      />,
    )
    const options = Array.from(
      (screen.getByRole('combobox') as HTMLSelectElement).options,
    ).map((o) => o.text)
    expect(options).toContain('Alger')
    expect(options).toContain('Oran')
    expect(options).not.toContain('Bruxelles')
  })

  it('falls back to free text for a country with no city data (Autre pays)', () => {
    render(
      <VilleField
        value=''
        onChange={() => undefined}
        country='Autre pays'
        cities={CITIES}
      />,
    )
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(screen.getByPlaceholderText('Votre ville')).toBeTruthy()
  })

  it('stays free text when no cities prop is given at all (back-compat)', () => {
    render(<VilleField value='' onChange={() => undefined} />)
    expect(screen.getByPlaceholderText('Votre ville')).toBeTruthy()
  })

  it('calls onChange with the chosen city', () => {
    let picked = ''
    render(
      <VilleField
        value=''
        onChange={(v) => (picked = v)}
        country='France'
        cities={CITIES}
      />,
    )
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'Paris' },
    })
    expect(picked).toBe('Paris')
  })
})
