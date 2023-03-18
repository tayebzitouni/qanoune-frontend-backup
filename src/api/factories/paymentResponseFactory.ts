import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import { GlobalStatus } from '../enums/global.status.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'
import { PaymentResponse } from '../models/payment'

export default Factory.Sync.makeFactory<PaymentResponse>({
  providerCode: Factory.each(() => faker.datatype.uuid()),
  status: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(GlobalStatus)),
  ),
  provider: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(PaymentProvider)),
  ),
  transactionId: Factory.each(() => faker.datatype.uuid()),
  accountId: Factory.each(() => faker.datatype.uuid()),
  providerMeta: {},
})
