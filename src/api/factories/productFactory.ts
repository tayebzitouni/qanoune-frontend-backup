import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import imageFactory from './imageFactory'
import AccountType from '../enums/account.type.enum'
import FileNamespace from '../enums/file.namespace.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'
import ProductType from '../enums/product.type.enum'
import { Product } from '../models/product'


export default Factory.Sync.makeFactory<Product>({
  description: Factory.each(() => faker.lorem.sentences(2)),
  title: Factory.each(() => faker.lorem.sentence()),
  subtitle: Factory.each(() => faker.lorem.sentences(2)),
  category: Factory.each(() => faker.lorem.word()),
  price: Factory.each(() => faker.datatype.number()),
  priority: Factory.each(() => faker.datatype.number()),
  type: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(ProductType)),
  ),
  payment: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(PaymentProvider)),
  ),
  market: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(AccountType)),
  ),
  cover: Factory.each(() =>
    imageFactory.build({ namespace: FileNamespace.PRODUCT }),
  ),
})
