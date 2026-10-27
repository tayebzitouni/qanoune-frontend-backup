import { AccountSearch } from './account'
import { Address } from './address'
import {
  FlatCity,
  FlatCountry,
  FlatProfession,
  FlatSkill,
  UUID,
} from './common'
import { Coordinate } from './coordinate'
import { Person } from './person'
import { ProductRestriction } from './product'
import { Skill } from './skill'
import { SocialLinks } from './socialLinks'
import { Upload } from './upload'
import Addon from '../enums/addon.enum'
import Countries from '../enums/country.enum'
import { Specialities } from '../enums/specialities.enum'

export interface ListingSettings {
  restrictions: ProductRestriction[]
  addons: Addon[]
}

export interface Listing extends Person {
  id: UUID
  speciality: Specialities
  description?: string
  /** The professional's documents have been confirmed by an admin (#139). */
  isConfirmed?: boolean
  /**
   * The plan the cabinet is on today. The phone, the professional e-mail and the
   * website are only public on the Plus and Suits plans: the API leaves them out
   * for Access, so the page only has to show what it receives.
   */
  plan?: 'access' | 'plus' | 'suits'
  website?: string
  socialLinks?: SocialLinks
  /** How many competences the cabinet has in all (the card shows a few). */
  skillCount?: number
  acceptsLegalAid?: boolean
  cabinetName?: string
  /** Spoken languages when exposed by the directory API. */
  languages?: string[]
  /** Optional public profile metadata; rendered only when the API supplies it. */
  yearsExperience?: number
  lastLoginAt?: string
  viewCount?: number
  messageCount?: number
  coordinatesViewCount?: number
  addressesViewCount?: number
  coordinates?: Coordinate[]
  addresses?: Address[]
  avatar?: Upload
  /** @deprecated */
  avatarUrl?: string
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
