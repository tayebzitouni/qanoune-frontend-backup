import { Model, UUID } from './common'
import Countries from '../enums/country.enum'

export interface Address extends Model {
  street: string
  postCode: string
  city: string
  country: Countries
  priority: boolean
  accountId?: UUID
}

export interface AddressSearch {
  name?: string
  country?: Countries
  city?: string
}
