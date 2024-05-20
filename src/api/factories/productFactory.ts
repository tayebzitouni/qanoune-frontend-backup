import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import imageFactory from './imageFactory'
import AccountType from '../enums/account.type.enum'
import FileNamespace from '../enums/file.namespace.enum'
import { PaymentProvider } from '../enums/payment.provider.enum'
import ProductType from '../enums/product.type.enum'
import { Product } from '../models/product'

const productFactory = Factory.Sync.makeFactory<Product>({
  id: Factory.each(() => faker.datatype.uuid()),
  slug: Factory.each(() =>
    faker.helpers.arrayElement([
      'plan-oustad',
      'plan-suits',
      'abonnement-particulier',
      'e-consultation',
      'e-orientation',
      'laide-juridictionnelle',
    ]),
  ),
  expectMessage: Factory.each(() => faker.datatype.boolean()),
  description: Factory.each(() => faker.lorem.sentences(1)),
  displayName: Factory.each(() => faker.lorem.word()),
  subtitle: Factory.each(() => faker.lorem.word(2)),
  category: Factory.each(() => faker.lorem.word()),
  price: Factory.each(() => faker.datatype.number({ min: 0, max: 300 })),
  rank: Factory.each(() => faker.datatype.number({ min: 1, max: 10 })),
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
export default productFactory
export const productWithFeatures = productFactory.withDerivation1(
  ['market'],
  'features',
  (market) =>
    productFactory.buildList(faker.datatype.number({ min: 1, max: 7 }), {
      market,
    }),
)
