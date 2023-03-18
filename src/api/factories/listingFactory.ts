import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'
import { factory } from 'typescript'

import avatarFactory from './avatarFactory'
import imageFactory from './imageFactory'
import skillFactory from './skillFactory'
import Addon from '../enums/addon.enum'
import FileNamespace from '../enums/file.namespace.enum'
import RestrictedPolicy from '../enums/restrict.policy.enum'
import RestrictedField from '../enums/restricted.fields.enum'
import { Specialities } from '../enums/specialities.enum'
import { Listing } from '../models/listing'


export default Factory.Sync.makeFactoryWithRequired<Listing, 'id'>({
  description: Factory.each(() => faker.lorem.text()),
  speciality: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Specialities)),
  ),
  skills: Factory.each(() => skillFactory.buildList(2)),
  avatar: Factory.each(() => avatarFactory.build()),
  card: Factory.each(() =>
    imageFactory.build({ namespace: FileNamespace.CARD }),
  ),
  proCard: Factory.each(() =>
    imageFactory.build({ namespace: FileNamespace.PROCARD }),
  ),
  viewCount: Factory.each(() => faker.datatype.number()),
  coordinatesViewCount: Factory.each(() => faker.datatype.number()),
  messageCount: Factory.each(() => faker.datatype.number()),
  settings: Factory.each(() => ({
    restrictions: [
      {
        policy: faker.helpers.arrayElement(Object.values(RestrictedPolicy)),
        field: faker.helpers.arrayElement(Object.values(RestrictedField)),
      },
    ],
    addons: [faker.helpers.arrayElement(Object.values(Addon))],
  })),
})
