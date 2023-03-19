import { Category } from './category'
import { Comment } from './comment'
import { Model, UUID } from './common'
import { Person } from './person'
import { Tag } from './tag'
import { Upload } from './upload'
import ArticleStatus from '../enums/article.status.enum'
import Countries from '../enums/country.enum'

export interface Article extends Model {
  authorId?: string
  author: Person
  title: string
  slug?: string
  subtitle: string
  content: string
  country: Countries
  viewCount?: number
  status: ArticleStatus
  publishedAt?: string
  categories?: Category[]
  tags?: Tag[]
  commentsCount?: number
  comments?: Comment[]
  /** @deprecated */
  imageUrl?: string
  coverId?: UUID
  cover?: Upload
}

export interface ArticleSearch {
  name?: string
  country?: Countries
  status?: ArticleStatus
  category?: string
  tag?: string
}
