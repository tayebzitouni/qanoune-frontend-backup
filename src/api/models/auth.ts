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

export interface Registration extends Account {
  speciality: Specialities
  productId: UUID
}
