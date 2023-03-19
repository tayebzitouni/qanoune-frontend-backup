import AppContext from '../enums/app.context'
import { EventType } from '../enums/event.type.enum'

/**
 * Stringified UUIDv4.
 * See [RFC 4112](https://www.rfc-editor.org/rfc/rfc7519)
 * @pattern [0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-4[0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}
 * @format uuid
 */
export type UUID = string

/**
 * JWT Token.
 * See [RFC 4112](https://tools.ietf.org/html/rfc4122)
 * @pattern [A-Za-z0-9_-]{2,}(?:\.[A-Za-z0-9_-]{2,}){2}
 * @format jwt
 */
export type JWTToken = string

export interface Model {
  id?: UUID
}

export interface Person extends Model {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
}

export interface Contexted extends Model {
  slug?: string
  displayName: string
  context: AppContext
  contextCount?: number
}


export interface ContexSearch {
  name?: string
  context?: AppContext
}

export interface Named {
  displayName: string
  slug: string
}

export type City = Named
export type FlatCountry = Named
export type FlatProfession = Named
export interface Country extends City {
  cities: Named[]
}

export interface FlatCity extends City {
  country: string
}

export interface Profession extends Named {
  skills: Named[]
}

export interface FlatSkill extends Named {
  speciality: string
}
