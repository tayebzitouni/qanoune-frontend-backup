import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { Skill } from '../models/skill'

export default Factory.Sync.makeFactory<Skill>({
  slug: Factory.each(() => faker.lorem.slug()),
  displayName: Factory.each(() => faker.lorem.words(3)),
})
