import { Model } from './common'
import AppContext from '../enums/app.context'

export interface Category extends Model {
  slug?: string
  displayName: string
  context: AppContext
}

export interface CategorySearch {
  name?: string
  context?: AppContext
}
