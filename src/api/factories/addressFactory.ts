import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import Countries from '../enums/country.enum'
import { Address } from '../models/address'

export default Factory.Sync.makeFactory<Address>({
  id: Factory.each(() => faker.datatype.uuid()),
  street: Factory.each(() => faker.address.streetAddress()),
  postCode: Factory.each(() => faker.address.zipCode()),
  city: Factory.each(() => faker.address.city()),
  country: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Countries)),
  ),
  priority: true,
})
