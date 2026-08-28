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

export const VilleField = (props: FieldProps) => {
  const { value, onChange, id = 'ville' } = props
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
              {p.indicatif}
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
