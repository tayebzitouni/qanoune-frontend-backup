import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import categoryFactory from './categoryFactory'
import imageFactory from './imageFactory'
import tagFactory from './tagFactory'
import ArticleStatus from '../enums/article.status.enum'
import Countries from '../enums/country.enum'
import FileNamespace from '../enums/file.namespace.enum'
import { Article } from '../models/article'


export default Factory.Sync.makeFactoryWithRequired<Article, 'authorId'>({
  tags: Factory.each(() => tagFactory.buildList(2)),
  categories: Factory.each(() => categoryFactory.buildList(2)),
  comments: [],
  title: Factory.each(() => faker.lorem.sentence(5)),
  slug: Factory.each(() => faker.lorem.slug(5)),
  subtitle: Factory.each(() => faker.lorem.sentences(2)),
  content: Factory.each(() => faker.lorem.text()),
  country: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Countries)),
  ),
  publishedAt: Factory.each(() => faker.date.past()),
  status: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(ArticleStatus)),
  ),
  cover: Factory.each(() =>
    imageFactory.build({ namespace: FileNamespace.ARTICLE }),
  ),
  viewCount: Factory.each(() => faker.datatype.number()),
})
