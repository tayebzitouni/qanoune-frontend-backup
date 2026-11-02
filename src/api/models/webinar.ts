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
  /** The page to register for a webinar on. */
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
