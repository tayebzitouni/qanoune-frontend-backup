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
  price?: number
  calendlyEvent?: string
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
