import React from 'react'

export type GuestDetails = {
  firstName: string
  lastName: string
  email: string
  phone: string
}

export const emptyGuest = (): GuestDetails => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
})

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

/** What is missing or malformed, keyed by field. Empty means ready to send. */
export const validateGuest = (guest: GuestDetails): Record<string, string> => {
  const errors: Record<string, string> = {}

  if (!guest.firstName.trim()) errors.firstName = 'Prénom requis'
  if (!guest.lastName.trim()) errors.lastName = 'Nom requis'

  if (!guest.email.trim()) errors.email = 'Email requis'
  // The address is the only way the invitation reaches them, so a typo here
  // costs the whole booking. Worth catching before the slot is held.
  else if (!EMAIL.test(guest.email.trim())) errors.email = 'Email invalide'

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
      {field('lastName', 'Nom')}
      {field(
        'email',
        'Email',
        'email',
        'C’est à cette adresse que part l’invitation.',
      )}
      {field('phone', 'Téléphone (facultatif)', 'tel')}
    </div>
  )
}

export default GuestDetailsForm
