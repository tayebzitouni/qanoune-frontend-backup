import React from 'react'

import IndicatifPhone from '@/components/Phone/IndicatifPhone'

export type GuestDetails = {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
}

/**
 * Countries the payment routing recognises, plus a way out.
 *
 * The back end matches on these names, so they are sent as written rather
 * than as codes. Anything not listed routes to Mollie in euros, which is the
 * correct outcome — SATIM only serves Algeria.
 */
export const COUNTRIES = [
  'Algérie',
  'France',
  'Belgique',
  'Tunisie',
  'Maroc',
  'Autre pays',
]

export const emptyGuest = (): GuestDetails => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  /*
   * Deliberately unset. Preselecting Algeria assumed where the client lives and
   * quoted them in dinars before they had said anything; the tariff now shows
   * in euros until they choose, and the country is required before paying, so
   * nobody reaches the gateway without one.
   */
  country: '',
})

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

/** What is missing or malformed, keyed by field. Empty means ready to send. */
export const validateGuest = (guest: GuestDetails): Record<string, string> => {
  const errors: Record<string, string> = {}

  if (!guest.firstName.trim()) errors.firstName = 'Prénom requis'
  if (!guest.lastName.trim()) errors.lastName = 'Nom de famille requis'

  if (!guest.email.trim()) errors.email = 'Email requis'
  // The address is the only way the invitation reaches them, so a typo here
  // costs the whole booking. Worth catching before the slot is held.
  else if (!EMAIL.test(guest.email.trim())) errors.email = 'Email invalide'

  // Decides the gateway and the currency, so it cannot be left blank.
  if (!guest.country.trim()) errors.country = 'Pays requis'

  return errors
}

type Props = {
  guest: GuestDetails
  errors: Record<string, string>
  onChange: (guest: GuestDetails) => void
}

/**
 * Who is booking.
 *
 * Booking asks for no account, so this is the whole of what is known about
 * the client — and the email is not a formality: it is where Google sends the
 * invitation and the Meet link.
 */
const GuestDetailsForm = ({ guest, errors, onChange }: Props) => {
  const set = (field: keyof GuestDetails) => (value: string) =>
    onChange({ ...guest, [field]: value })

  const field = (
    id: keyof GuestDetails,
    label: string,
    type = 'text',
    hint?: string,
  ) => (
    <div className='form-group col-md-6'>
      <label className='f_p f_400' htmlFor={`guest-${id}`}>
        {label}
      </label>
      <input
        id={`guest-${id}`}
        type={type}
        className={`form-control ${errors[id] ? 'is-invalid' : ''}`}
        value={guest[id]}
        onChange={(e) => set(id)(e.target.value)}
        aria-invalid={!!errors[id]}
      />
      {errors[id] ? (
        <div className='error_msg_input'>{errors[id]}</div>
      ) : (
        hint && <small className='form-text text-muted'>{hint}</small>
      )}
    </div>
  )

  return (
    <div className='row'>
      {field('firstName', 'Prénom')}
      {field('lastName', 'Nom de famille')}
      {field(
        'email',
        'Email',
        'email',
        'C’est à cette adresse que part l’invitation.',
      )}
      <div className='form-group col-md-6'>
        <label className='f_p f_400' htmlFor='guest-phone'>
          Téléphone (facultatif)
        </label>
        <IndicatifPhone
          id='guest-phone'
          inputClassName={`form-control ${errors.phone ? 'is-invalid' : ''}`}
          selectClassName='form-control'
          value={guest.phone}
          onChange={set('phone')}
        />
        {errors.phone && <div className='error_msg_input'>{errors.phone}</div>}
      </div>

      <div className='form-group col-md-6'>
        <label className='f_p f_400' htmlFor='guest-country'>
          Pays
        </label>
        <select
          id='guest-country'
          className={`form-control ${errors.country ? 'is-invalid' : ''}`}
          value={guest.country}
          onChange={(e) => set('country')(e.target.value)}
        >
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.country ? (
          <div className='error_msg_input'>{errors.country}</div>
        ) : (
          <small className='form-text text-muted'>
            Détermine le mode de paiement et la devise.
          </small>
        )}
      </div>
    </div>
  )
}

export default GuestDetailsForm
