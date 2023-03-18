import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { PaymentProvider } from '../enums/payment.provider.enum'
import ProductType from '../enums/product.type.enum'
import { PayLog } from '../models/paylog'

export default Factory.Sync.makeFactoryWithRequired<PayLog, 'accountId'>({
  id: Factory.each(() => faker.datatype.uuid()),
  service: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(ProductType)),
  ),
  reference: Factory.each(() => faker.datatype.uuid()),
  provider: faker.helpers.arrayElement(Object.values(PaymentProvider)),
})
