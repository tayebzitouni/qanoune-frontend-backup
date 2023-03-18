import { Model, UUID } from './common'

/**
 * The User is a system entity used for authentication purposes.
 * It has a 1:1 relationship with an account.
 */
export interface User {
  id: UUID
  email: string
  password: string
  lastUsedAt?: Date
}

export interface UserSearch {
  email?: string
}
