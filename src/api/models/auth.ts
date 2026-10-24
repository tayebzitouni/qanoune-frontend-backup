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

/**
 * What the payment page asks to open an account: who the person is, where they
 * practise (it decides the payment rail) and the offer. The cabinet's profile
 * comes after the payment.
 */
export interface StartRegistration {
  firstName: string
  lastName: string
  email: string
  password: string
  country: string
  productId: UUID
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
