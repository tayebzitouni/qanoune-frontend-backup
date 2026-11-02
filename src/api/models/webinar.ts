import { Model, UUID } from './common'
import { Tag } from './tag'
import { Upload } from './upload'
import Countries from '../enums/country.enum'

export interface Webinar extends Model {
  title: string
  slug?: string
  subtitle: string
  content: string
  startsAt: string
  endsAt: string
  country: Countries
  publishedAt?: string
  /** Euros; 0 or absent is free. A webinar only. */
  price?: number
  /** The price in dinars, for payers in Algeria; 0 or absent is none. */
  priceDzd?: number | null
  /** Places; absent is unlimited. */
  capacity?: number | null
  /** The team can close registration without hiding the event. */
  isRegistrationOpen?: boolean
  /** Set by the server: every place is taken. */
  isFull?: boolean
  /** The old external registration page: legacy data, not used by the site. */
  calendlyEvent?: string | null
  /** webinar | workshop | juris-meetup, and the format ("Atelier en ligne"). */
  programme?: string | null
  format?: string | null
  videoUrl?: string
  /** webinar | video | podcast, chosen by the team in the back-office. */
  mediaType?: 'webinar' | 'video' | 'podcast'
  /** The order the team set, inside the type. */
  sortOrder?: number
  /** Who presents it, and their title (shown on the LawAssis card). */
  speakerName?: string | null
  speakerRole?: string | null
  tags: Tag[]
  coverId?: UUID
  /** @deprecated */
  imageUrl?: string
  cover?: Upload
}

export interface WebinarSearch {
  name?: string
  country?: Countries
  tag?: string
}
