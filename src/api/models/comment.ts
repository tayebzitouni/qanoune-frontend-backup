import { Model, UUID } from './common'

export interface Comment extends Model {
  firstName: string
  /** The public side only shows an initial ("B."). */
  lastName: string
  message: string
  likesCount?: number
  createdAt: string
  updatedAt?: string
  /** The account that wrote it; null for comments from before accounts. */
  accountId?: UUID | null
  /** The comment this one answers; null for a comment on the article. */
  parentId?: UUID | null
  edited?: boolean
  articleId?: UUID
}

export interface CommentSearch {
  name?: string
}
