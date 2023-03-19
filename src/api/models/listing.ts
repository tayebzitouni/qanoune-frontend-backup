import { Account, AccountSearch } from './account'
import { Address } from './address'
import { FlatCity, FlatCountry, FlatProfession, FlatSkill, Person, UUID } from './common'
import { Coordinate } from './coordinate'
import { ProductRestriction } from './product'
import { Skill } from './skill'
import { Upload } from './upload'
import Addon from '../enums/addon.enum'
import Countries from '../enums/country.enum'
import { Specialities } from '../enums/specialities.enum'

export interface ListingSettings {
  restrictions: ProductRestriction[]
  addons: Addon[]
}

export interface Listing extends Person{
  id: UUID
  speciality: Specialities
  description?: string
  viewCount?: number
  messageCount?: number
  coordinatesViewCount?: number
  addressesViewCount?: number
  coordinates?: Coordinate[]
  addresses?: Address[]
  avatarId?: UUID
  avatar?: string
  image?: Upload
  cardId?: UUID
  card?: Upload
  ProCardId?: UUID
  proCard?: Upload
  settings?: ListingSettings
  skills?: Skill[]
}

export interface ListingSearch extends AccountSearch {
  speciality?: Specialities
  skill?: string
  country?: Countries
  city?: string
}


export type CountriesList = {
  countries: FlatCountry[]
  cities: FlatCity[]
}

export type SpecialitiesList = {
  professions: FlatProfession[]
  skills: FlatSkill[]
}