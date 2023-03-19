import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { Skill } from '../models/skill'

export default Factory.Sync.makeFactory<Skill>({
  id: Factory.each(() => faker.datatype.uuid()),
  slug: Factory.each(() => faker.lorem.slug()),
  displayName: Factory.each(() => faker.lorem.words(3)),
})
