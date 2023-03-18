import { Model } from './common'
import AppContext from '../enums/app.context'

export interface Tag extends Model {
  slug?: string
  displayName: string
  context: AppContext
}

export interface TagSearch {
  name?: string
  context?: AppContext
}
