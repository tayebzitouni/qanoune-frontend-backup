import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import avatarFactory from './avatarFactory'
import { Person } from '../models/person'


export default Factory.Sync.makeFactory<Person>({
  email: Factory.each(() => faker.internet.email()),
  firstName: Factory.each(() => faker.name.firstName()),
  lastName: Factory.each(() => faker.name.lastName()),
  phoneNumber: Factory.each(() => faker.phone.number('### ### ###')),
  avatar: Factory.each(() => avatarFactory.build()),
})
