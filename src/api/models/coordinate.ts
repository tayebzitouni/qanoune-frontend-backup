import { Model, UUID } from './common'
import { CoordinateType } from '../enums/coordinate.type.enum'

export interface Coordinate extends Model {
  type: CoordinateType
  content: string
  priority: boolean
  accountId?: UUID
}

export interface CoordinateSearch {
  name?: string
}
