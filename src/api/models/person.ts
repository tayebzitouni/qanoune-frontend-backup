import { Model, UUID } from "./common"
import { Upload } from "./upload"
import Gender from "../enums/gender.enum"

export interface Person extends Model {
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
    gender?: Gender
    avatarUrl?: string
    avatarId?: UUID
    avatar?: Upload
  }
