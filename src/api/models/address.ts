import { Model, UUID } from './common'
import Countries from '../enums/country.enum'

export interface Address extends Model {
  street: string
  city: string
  country: Countries
  priority?: boolean
  postCode?: string
  accountId?: UUID
}

export interface AddressSearch {
  name?: string
  country?: Countries
  city?: string
}
