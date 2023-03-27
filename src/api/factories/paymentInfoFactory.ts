import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { JobRequest } from '../models/payment'

export default Factory.Sync.makeFactoryWithRequired<JobRequest, 'productId'>({
  id: Factory.each(() => faker.datatype.uuid()),
  amount: Factory.each(() => faker.datatype.number()),
  meta: {
    cardId: Factory.each(() => faker.finance.creditCardNumber()),
    '3dsecure': true,
  },
})
