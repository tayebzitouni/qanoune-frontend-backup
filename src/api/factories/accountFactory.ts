import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import addressFactory from './addressFactory'
import phoneFactory from './phoneFactory'
import AccountType from '../enums/account.type.enum'
import { Account } from '../models/account'


export default Factory.Sync.makeFactory<Account>({
  email: Factory.each(() => faker.internet.email()),
  firstName: Factory.each(() => faker.name.firstName()),
  lastName: Factory.each(() => faker.name.lastName()),
  phoneNumber: Factory.each(() => faker.phone.number('### ### ###')),
  sex: Factory.each(() => faker.name.gender()),
  coordinates: Factory.each(() => phoneFactory.buildList(2)),
  addresses: Factory.each(() => addressFactory.buildList(2)),
  calendlyEvent: Factory.each(() => faker.internet.url()),
  confirmedAt: Factory.each(() => faker.date.past()),
  type: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(AccountType)),
  ),
})
