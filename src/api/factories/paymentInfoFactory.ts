import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { PaymentInfo } from '../models/payment'

export default Factory.Sync.makeFactoryWithRequired<PaymentInfo, 'productId'>({
  id: Factory.each(() => faker.datatype.uuid()),
  amount: Factory.each(() => faker.datatype.number()),
  meta: {
    cardId: Factory.each(() => faker.finance.creditCardNumber()),
    '3dsecure': true,
  },
})
