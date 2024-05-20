import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import AppContext from '../enums/app.context'
import { Category } from '../models/category'

export default Factory.Sync.makeFactory<Category>({
  id: Factory.each(() => faker.datatype.uuid()),
  slug: Factory.each(() => faker.lorem.slug()),
  displayName: Factory.each(() => faker.lorem.words(3)),
  context: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(AppContext)),
  ),
  contextCount: Factory.each(() => faker.datatype.number({ min: 2, max: 7 })),
})
