import React from 'react'

import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
} from '@/api/models/common'

import { hasSkillFilter } from './skillRule'

/*
 * The annuaire's filter panel.
 *
 * Four filters, because four is what the API supports: `ListingSearch` carries
 * speciality, skill, country and city (plus the free-text `name` used by the
 * hero search). The export also offered langue, disponibilité visio and a tarif
 * sort — none of those exist as listing fields or query parameters, so they are
 * left out rather than added as controls that quietly do nothing.
 *
 * Filters apply on change, as in the export, instead of behind a submit button.
 * Each change is a navigation, so the URL stays the source of truth and the back
 * button walks the refinements.
 */

export type AnnuaireFilters = {
  speciality: string
  skill: string
  country: string
  city: string
}

type Props = {
  filters: AnnuaireFilters
  professions: FlatProfession[]
  skills: FlatSkill[]
  countries: FlatCountry[]
  cities: FlatCity[]
  onChange: (patch: Partial<AnnuaireFilters>) => void
}

/** '' means "no filter"; the parent maps that to dropping the query param. */
const ALL = ''

export { hasSkillFilter }

type FieldProps = {
  id: string
  label: string
  value: string
  /** A `group` gathers the options under a heading (long competence lists). */
  options: { slug: string; displayName: string; group?: string }[]
  /** Disabled until its parent is chosen — a city list without a country is noise. */
  disabled?: boolean
  onChange: (value: string) => void
}

const renderOption = (o: FieldProps['options'][number]) => (
  <option key={o.slug} value={o.slug}>
    {o.displayName}
  </option>
)

const Field = (props: FieldProps) => {
  const groups = Array.from(
    new Set(props.options.map((o) => o.group).filter(Boolean)),
  ) as string[]
  return (
    <div className='ann_field'>
      <label className='ann_label' htmlFor={props.id}>
        {props.label}
      </label>
      <select
        id={props.id}
        className='ann_select'
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.target.value)}
      >
        <option value={ALL}>Tout</option>
        {groups.length > 0
          ? [
              ...groups.map((group) => (
                <optgroup key={group} label={group}>
                  {props.options
                    .filter((o) => o.group === group)
                    .map(renderOption)}
                </optgroup>
              )),
              ...props.options.filter((o) => !o.group).map(renderOption),
            ]
          : props.options.map(renderOption)}
      </select>
    </div>
  )
}

const FiltersPanel = (props: Props) => {
  const { filters, professions, skills, countries, cities, onChange } = props

  /*
   * The child lists are narrowed by the parent selection, matching how
   * SelectField did it: FlatSkill carries `speciality` and FlatCity carries
   * `country`, both compared case-insensitively because the data is entered by
   * hand.
   */
  const skillsFor = filters.speciality
    ? skills.filter(
        (s) => s.speciality?.toLowerCase() === filters.speciality.toLowerCase(),
      )
    : []

  const citiesFor = filters.country
    ? cities.filter(
        (c) => c.country?.toLowerCase() === filters.country.toLowerCase(),
      )
    : []

  return (
    <>
      <Field
        id='speciality'
        label='Profession'
        value={filters.speciality}
        options={professions}
        // Changing profession invalidates the chosen skill, which belonged to
        // the previous one.
        onChange={(v) => onChange({ speciality: v, skill: ALL })}
      />
      {hasSkillFilter(filters.speciality) && (
        <Field
          id='skill'
          label='Compétence'
          value={filters.skill}
          options={skillsFor}
          disabled={!filters.speciality}
          onChange={(v) => onChange({ skill: v })}
        />
      )}
      <Field
        id='country'
        label='Pays'
        value={filters.country}
        options={countries}
        onChange={(v) => onChange({ country: v, city: ALL })}
      />
      <Field
        id='city'
        label='Ville'
        value={filters.city}
        options={citiesFor}
        disabled={!filters.country}
        onChange={(v) => onChange({ city: v })}
      />
    </>
  )
}

export default FiltersPanel
