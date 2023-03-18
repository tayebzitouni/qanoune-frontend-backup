import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { StorageType } from '../enums/storage.type.enum'
import { Upload } from '../models/upload'

export default Factory.Sync.makeFactory<Upload>({
  providerId: Factory.each(() => faker.datatype.uuid()),
  url: Factory.each(() => faker.image.image(800, 300)),
  filename: Factory.each(() => faker.system.fileName()),
  contentType: Factory.each(() => faker.system.mimeType()),
  provider: StorageType.LOCAL,
  meta: {},
})
