import type { PaymentCurrency } from '@/api/eventRegistration.api'

/*
 * The small form of a visitor who has no account, as pure rules.
 *
 * The event asks who the visitor is — a name, an e-mail, a phone with its country
 * code, a country and a city — and nothing more: no password, no account. These
 * rules read the same way as the server's (which has the last word), so a mistake
 * is shown beside its field before anything is sent.
 */

export type GuestFields = {
  firstName: string
  lastName: string
  email: string
  /** The country code ("+213"), then the number as typed. */
  dialCode: string
  phone: string
  country: string
  city: string
}

export type GuestProblems = Partial<
  Record<keyof GuestFields | 'consent', string>
>

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

const squash = (value: string): string => value.replace(/\s+/g, ' ').trim()

/** "+213" and "0555 12 34 56" make "+213555123456". */
export const phoneOfForm = (dialCode: string, phone: string): string => {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '')
  return digits ? `${dialCode}${digits}` : ''
}

/** What is wrong with the form, field by field (nothing when it is fine). */
export const guestProblems = (
  fields: GuestFields,
  consent: boolean,
): GuestProblems => {
  const problems: GuestProblems = {}
  if (squash(fields.firstName).length < 2) {
    problems.firstName = 'Indiquez votre prénom.'
  }
  if (squash(fields.lastName).length < 2) {
    problems.lastName = 'Indiquez votre nom de famille.'
  }
  if (!EMAIL.test(squash(fields.email))) {
    problems.email = 'Adresse e-mail invalide.'
  }
  const digits = phoneOfForm(fields.dialCode, fields.phone).replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15) {
    problems.phone = 'Numéro de téléphone invalide.'
  }
  if (!squash(fields.country)) problems.country = 'Choisissez votre pays.'
  if (squash(fields.city).length < 2) problems.city = 'Indiquez votre ville.'
  if (!consent) {
    problems.consent = 'Acceptez les conditions pour vous inscrire.'
  }
  return problems
}

export const hasProblems = (problems: GuestProblems): boolean =>
  Object.keys(problems).length > 0

/** What is sent: the visitor's own details, and nothing about the price. */
export const guestPayload = (fields: GuestFields) => ({
  firstName: squash(fields.firstName),
  lastName: squash(fields.lastName),
  email: squash(fields.email).toLowerCase(),
  phone: phoneOfForm(fields.dialCode, fields.phone),
  country: squash(fields.country),
  city: squash(fields.city),
  consent: true as const,
})

const fold = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

/**
 * The way to pay a visitor's country points to: dinars (SATIM) from Algeria, euros
 * (Mollie) from anywhere else. Only where to start: the visitor chooses.
 */
export const currencyForCountry = (country: string): PaymentCurrency =>
  ['algerie', 'algeria', 'dz'].includes(fold(country)) ? 'DZD' : 'EUR'

/** How a refusal of the server is told to the visitor, and what it lets them do. */
export type GuestRefusal = {
  message: string
  /** The address already has a space: offer to sign in. */
  signIn: boolean
}

export const refusalOf = (error: unknown): GuestRefusal => {
  const { code, message } = (error ?? {}) as {
    code?: string
    message?: string
  }
  // Rare: the address has a sign-in the server could not attach the registration to.
  if (code === 'EMAIL_HAS_ACCOUNT') {
    return {
      signIn: true,
      message:
        message ??
        'Cette adresse e-mail a déjà un espace Qanoune : connectez-vous.',
    }
  }
  if (code === 'already_registered') {
    return {
      signIn: false,
      message:
        'Vous êtes déjà inscrit(e) à cet événement avec cette adresse : retrouvez votre e-mail de confirmation.',
    }
  }
  return {
    signIn: false,
    message: message || 'L’inscription n’a pas pu être enregistrée.',
  }
}
