import { Address } from './address'
import { Coordinate } from './coordinate'
import { Person } from './person'
import { User } from './user'
import AccountType from '../enums/account.type.enum'
import Countries from '../enums/country.enum'

/**
 * The Account is a business logic entity used to aggregate
 * the different operations and accesses that an authenticated user
 * can perform and have.
 */
export interface Account extends Person {
  // TODO: create a `settings` object and move some this stuff in it
  // also add a `lang` preference in there btw
  user?: User
  type?: AccountType
  sex?: string
  calendlyEvent?: string
  confirmedAt?: Date
  coordinates?: Coordinate[]
  addresses?: Address[]
}

export interface AccountSearch {
  name?: string
  country?: Countries
  city?: string
  type?: AccountType
}
