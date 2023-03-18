import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import addressFactory from './addressFactory'
import phoneFactory from './phoneFactory'
import AccountType from '../enums/account.type.enum'
import { Specialities } from '../enums/specialities.enum'
import { Registration } from '../models/auth'


export default Factory.Sync.makeFactoryWithRequired<Registration, 'productId'>({
  addresses: Factory.each(() => addressFactory.buildList(2)),
  calendlyEvent: Factory.each(() => faker.internet.url()),
  confirmedAt: Factory.each(() => faker.date.past()),
  coordinates: Factory.each(() => phoneFactory.buildList(2)),
  email: Factory.each(() => faker.internet.email()),
  firstName: Factory.each(() => faker.name.firstName()),
  lastName: Factory.each(() => faker.name.lastName()),
  phoneNumber: Factory.each(() => faker.phone.number('### ### ###')),
  sex: Factory.each(() => faker.name.gender()),
  speciality: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Specialities)),
  ),
  type: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(AccountType)),
  ),
})
