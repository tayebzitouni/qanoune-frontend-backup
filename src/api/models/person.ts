import { Model, UUID } from "./common"
import { Upload } from "./upload"

export interface Person extends Model {
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
    avatarUrl?: string
    avatarId?: UUID
    avatar?: Upload
  }