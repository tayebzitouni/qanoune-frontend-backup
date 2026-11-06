import { Account } from './account'
import { UUID } from './common'
import { Specialities } from '../enums/specialities.enum'

/**
 * Login credentials
 */
export type Creds = {
  email: string
  password: string
}

export type Reset = {
  email: string
}

/** A new password chosen with the six-digit code from the reset message. */
export type ResetWithCode = {
  email: string
  code: string
  newPassword: string
  confirmPassword: string
}

export type NewPassword = {
  token: string
  newPassword: string
  confirmPassword: string
}

export enum Permission {
  MANAGE = 'manage',
  OWN = 'own',
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  NONE = 'none',
}

export type ACL = {
  domain: string
  perm: Permission
}

/**
 * Security model
 */
export type Principal = {
  userId: UUID
  scopes: string[]
  permissions?: ACL[]
}

/** How a cabinet pays: euros (Mollie, outside Algeria) or dinars (SATIM, Algeria). */
export type PaymentRail = 'eur' | 'dzd'

/**
 * What the payment page sends to open a registration: the offer and the country
 * the cabinet practises in, which decides how it pays — nothing else about the
 * person, who is asked once the payment has succeeded.
 */
export interface StartRegistration {
  productId: UUID
  /** Asked for an offer that is paid for; one with nothing to pay needs none. */
  country?: string
  /** Staging only: ask the simulated gateway for a refusal. Ignored elsewhere. */
  simulate?: 'refused'
}

export interface StartedRegistration {
  /** Where to pay; null when there is nothing to pay. */
  checkoutUrl: string | null
  /** Opens the form straight away, for an offer with nothing to pay. */
  registrationToken: string | null
}

/** A cabinet joining: the form that now comes first. */
export interface RegisterCabinet {
  firstName: string
  lastName: string
  cabinetName?: string
  email: string
  password: string
  profession: string
  phoneNumber?: string
  country: string
  city: string
  street?: string
  acceptsLegalAid: boolean
  /** Every box of the consent block was ticked. */
  consent: boolean
  /** Catalogue slug from the adhesion page (`plan-oustad` for Access Plus). */
  intendedPlan?: string
}

/** A cabinet asking for Suits from the registration form (no account to sign in to). */
export interface SuitsSubmission extends RegisterCabinet {
  /** The chosen meeting slot, as an instant. */
  meetingAt: string
  /** The meeting form's answers. */
  answers: Record<string, unknown>
  /** The competences chosen, by display name. */
  skills: string[]
}

export interface SuitsSubmitted {
  status: string
  meetingAt: string | null
  hasMeetingLink: boolean
}

/** The one form after the payment. */
export interface CompleteRegistration {
  token: string
  firstName: string
  lastName: string
  email: string
  password: string
  speciality: Specialities
  gender: string
  phoneNumber: string
  country: string
  city: string
  street: string
  acceptsLegalAid: boolean
}

export interface Registration extends Account {
  speciality: Specialities
  productId: UUID
  /** Chosen at self-service sign-up (#137); becomes the login password. */
  password?: string
  /** The pro declares they accept aide juridictionnelle cases (#135). */
  acceptsLegalAid?: boolean
  /** Identity card + professional card, required for Access Suits (#138). */
  cardId?: File | null
  cardPro?: File | null
}
