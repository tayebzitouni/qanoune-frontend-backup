import { Model } from './common'
import { EventType } from '../enums/event.type.enum'

export interface SystemEvent extends Model {
  ref: string
  type: EventType
  payload: string
  ttl?: number
  resolved?: boolean
}
