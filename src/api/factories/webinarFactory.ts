import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import imageFactory from './imageFactory'
import tagFactory from './tagFactory'
import Countries from '../enums/country.enum'
import FileNamespace from '../enums/file.namespace.enum'
import { Webinar } from '../models/webinar'

export default Factory.Sync.makeFactory<Webinar>({
  id: Factory.each(() => faker.datatype.uuid()),
  tags: Factory.each(() => tagFactory.buildList(2)),
  title: Factory.each(() => faker.lorem.sentence(5)),
  slug: Factory.each(() => faker.lorem.slug(5)),
  subtitle: Factory.each(() => faker.lorem.sentences(2)),
  content: Factory.each(() => faker.lorem.text()),
  price: Factory.each(() => faker.datatype.number({ min: 0, max: 50 })),
  country: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Countries)),
  ),
  startsAt: Factory.each(() => faker.date.past().toString()),
  endsAt: Factory.each(() => faker.date.past().toString()),
  publishedAt: Factory.each(() => faker.date.past().toString()),
  imageUrl: Factory.each(() => faker.image.image(800, 300)),
  cover: Factory.each(() =>
    imageFactory.build({ namespace: FileNamespace.WEBINAR }),
  ),
})
