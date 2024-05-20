import { Model } from './common'
import FileNamespace from '../enums/file.namespace.enum'
import StorageType from '../enums/storage.type.enum'

export interface Upload extends Model {
  url: string
  provider: StorageType
  providerId: string
  permission?: string
  filename?: string
  contentType?: string
  meta?: Record<string, string>
  namespace?: FileNamespace
}

export interface UploadSearch {
  key: string
  url: string
  provider: StorageType
}
