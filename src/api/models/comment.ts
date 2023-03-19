import { Model, UUID } from './common'

export interface Comment extends Model {
  firstName: string
  lastName: string
  email: string
  message: string
  likesCount?: number
  createdAt: string
  articleId?: UUID
}

export interface CommentSearch {
  name?: string
}
