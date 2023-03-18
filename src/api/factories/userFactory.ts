import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { Person } from '../models/common'
import { User } from '../models/user'

export default Factory.Sync.makeFactoryWithRequired<User, 'id'>({
  email: Factory.each(() => faker.internet.email()),
  password: Factory.each(() => faker.internet.password()),
  lastUsedAt: Factory.each(() => faker.date.past()),
})
