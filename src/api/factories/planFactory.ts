import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import AccountType from '../enums/account.type.enum'
import { PlanFeature, Plan } from '../models/plan'

const planChildFeatureFactory = Factory.Sync.makeFactory<PlanFeature>({
    title: Factory.each(() => faker.lorem.sentence()),
  }) 

const planFeatureFactory = Factory.Sync.makeFactory<PlanFeature>({
  title: Factory.each(() => faker.lorem.sentence()),
  children: Factory.each(() => planChildFeatureFactory.buildList(3)), 
})

export default Factory.Sync.makeFactory<Plan>({
  id: Factory.each(() => faker.datatype.uuid()),
  live: Factory.each(() => faker.datatype.boolean()),
  rank: Factory.each(() => faker.datatype.number({ min: 1, max: 7 })),
  price: Factory.each(() => faker.datatype.number({ min: 15, max: 250 })),
  title: Factory.each(() => faker.lorem.word()),
  slug: Factory.each(() => faker.lorem.slug(2)),
  subtitle: Factory.each(() => faker.lorem.words(2)),
  description: Factory.each(() => faker.lorem.sentence()),
  features: Factory.each(() => planFeatureFactory.buildList(2)),
  market: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(AccountType)),
  ),
})
