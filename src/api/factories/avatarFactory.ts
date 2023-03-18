import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import FileNamespace from '../enums/file.namespace.enum'
import StorageType from '../enums/storage.type.enum'
import { Upload } from '../models/upload'

export default Factory.Sync.makeFactory<Upload>({
  providerId: Factory.each(() => faker.datatype.uuid()),
  url: Factory.each(() => faker.image.avatar()),
  filename: Factory.each(() => faker.system.commonFileName('png')),
  contentType: 'image/png',
  provider: StorageType.REMOTE,
  namespace: FileNamespace.AVATAR,
  meta: {},
})
