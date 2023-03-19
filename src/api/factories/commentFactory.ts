import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { Comment } from '../models/comment'

export default Factory.Sync.makeFactory<Comment>({
  id: Factory.each(() => faker.datatype.uuid()),
  email: Factory.each(() => faker.internet.email()),
  firstName: Factory.each(() => faker.name.firstName()),
  lastName: Factory.each(() => faker.name.lastName()),
  message: Factory.each(() => faker.lorem.paragraphs(2)),
  likesCount: Factory.each(() => faker.datatype.number()),
  createdAt: Factory.each(() => faker.date.past().toString()),
})
