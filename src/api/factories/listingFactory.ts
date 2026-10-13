import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import addressFactory from './addressFactory'
import imageFactory from './imageFactory'
import phoneFactory from './phoneFactory'
import skillFactory from './skillFactory'
import Addon from '../enums/addon.enum'
import FileNamespace from '../enums/file.namespace.enum'
import RestrictedPolicy from '../enums/restrict.policy.enum'
import RestrictedField from '../enums/restricted.fields.enum'
import { Specialities } from '../enums/specialities.enum'
import { Listing } from '../models/listing'

export default Factory.Sync.makeFactory<Listing>({
  id: Factory.each(() => faker.datatype.uuid()),
  firstName: Factory.each(() => faker.name.firstName()),
  lastName: Factory.each(() => faker.name.lastName()),
  email: Factory.each(() => faker.internet.email()),
  phoneNumber: Factory.each(() => faker.phone.number('### ### ###')),
  description: Factory.each(() => faker.lorem.sentence()),
  // Local preview metadata. The real API remains authoritative outside mock
  // mode; these fields simply let the directory design be reviewed end to end.
  isConfirmed: true,
  languages: Factory.each(() =>
    faker.helpers
      .shuffle(['Français', 'Arabe', 'Anglais'])
      .slice(0, faker.datatype.number({ min: 1, max: 3 })),
  ),
  yearsExperience: Factory.each(() =>
    faker.datatype.number({ min: 2, max: 28 }),
  ),
  lastLoginAt: Factory.each(() => faker.date.recent(6).toISOString()),
  coordinates: Factory.each(() => phoneFactory.buildList(2)),
  addresses: Factory.each(() => addressFactory.buildList(1)),
  speciality: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Specialities)),
  ),
  skills: Factory.each(() =>
    skillFactory.buildList(faker.datatype.number({ min: 2, max: 7 })),
  ),
  // Initials are deterministic and offline-safe in the local preview. Faker's
  // remote IPFS avatar URLs regularly fail DNS and flood the browser console.
  avatar: null as unknown as Listing['avatar'],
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
