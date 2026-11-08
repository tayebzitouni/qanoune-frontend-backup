import React from 'react'

import { PAYS_INDICATIFS, PAYS_LISTE } from './data'

/*
 * Contact inputs for the funnel's last step.
 * Ported from the Qanoune Connect export (components/qanoune/contact-fields.tsx).
 */

type FieldProps = {
  value: string
  onChange: (v: string) => void
  id?: string
}

/**
 * `options` lets the caller pass the country list the back end actually matches
 * on for payment routing (COUNTRIES in GuestDetailsForm), rather than this
 * module's dialling-code list. Defaults to the latter so other callers are
 * unaffected.
 */
export const PaysField = (
  props: FieldProps & { label?: string; options?: string[] },
) => {
  const {
    value,
    onChange,
    id = 'pays',
    label = 'Pays',
    options = PAYS_LISTE,
  } = props
  return (
    <div className='resa_field'>
      <label className='resa_label' htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className='resa_select'
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {/* Nothing is chosen until the client says so — without this the browser
            would show the first country and imply a choice they never made. */}
        <option value=''>Sélectionnez un pays</option>
        {options.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
    </div>
  )
}

export type VilleOption = { displayName: string; country: string }

type VilleFieldProps = FieldProps & {
  /** The chosen Pays value, so the city list can be narrowed to it. */
  country?: string
  /**
   * The real city list (same shape GET /countries returns). Omitted by a
   * caller that has not been updated yet: the field then falls back to a
   * free-text input, as it always did.
   */
  cities?: VilleOption[]
}

export const VilleField = (props: VilleFieldProps) => {
  const { value, onChange, id = 'ville', country, cities } = props

  if (cities) {
    if (!country) {
      return (
        <div className='resa_field'>
          <label className='resa_label' htmlFor={id}>
            Ville
          </label>
          <select id={id} className='resa_select' value='' disabled>
            <option value=''>Choisissez d&apos;abord un pays</option>
          </select>
        </div>
      )
    }

    const options = cities.filter((c) => c.country === country)
    // A real list exists for this country: offer it. Otherwise (e.g. "Autre
    // pays", for which Qanoun has no city data) fall through to free text
    // rather than show a dropdown with nothing real in it.
    if (options.length > 0) {
      return (
        <div className='resa_field'>
          <label className='resa_label' htmlFor={id}>
            Ville
          </label>
          <select
            id={id}
            className='resa_select'
            value={value}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value=''>Sélectionnez une ville</option>
            {options.map((c) => (
              <option key={c.displayName} value={c.displayName}>
                {c.displayName}
              </option>
            ))}
          </select>
        </div>
      )
    }
  }

  return (
    <div className='resa_field'>
      <label className='resa_label' htmlFor={id}>
        Ville
      </label>
      <input
        id={id}
        className='resa_input'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder='Votre ville'
      />
    </div>
  )
}

type TelProps = FieldProps & {
  indicatif: string
  onIndicatifChange: (v: string) => void
}

/** Téléphone avec sélecteur d'indicatif pays. */
export const TelephoneField = (props: TelProps) => {
  const { indicatif, onIndicatifChange, value, onChange, id = 'tel' } = props
  return (
    <div className='resa_field'>
      <label className='resa_label' htmlFor={id}>
        Téléphone
      </label>
      <div className='resa_tel'>
        <select
          aria-label='Indicatif pays'
          className='resa_select'
          value={indicatif}
          onChange={(e) => onIndicatifChange(e.target.value)}
        >
          {PAYS_INDICATIFS.map((p) => (
            <option key={p.pays} value={p.indicatif}>
              {p.pays} {p.indicatif}
            </option>
          ))}
        </select>
        <input
          id={id}
          className='resa_input'
          type='tel'
          inputMode='tel'
          maxLength={20}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='6 51 88 35 98'
        />
      </div>
    </div>
  )
}
