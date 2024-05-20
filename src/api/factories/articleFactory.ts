import { faker } from '@faker-js/faker'
import * as Factory from 'factory.ts'

import categoryFactory from './categoryFactory'
import commentFactory from './commentFactory'
import imageFactory from './imageFactory'
import personFactory from './personFactory'
import tagFactory from './tagFactory'
import ArticleStatus from '../enums/article.status.enum'
import Countries from '../enums/country.enum'
import FileNamespace from '../enums/file.namespace.enum'
import { Article } from '../models/article'

export default Factory.Sync.makeFactory<Article>({
  id: Factory.each(() => faker.datatype.uuid()),
  tags: Factory.each(() =>
    tagFactory.buildList(faker.datatype.number({ min: 2, max: 7 })),
  ),
  categories: Factory.each(() =>
    categoryFactory.buildList(faker.datatype.number({ min: 2, max: 7 })),
  ),
  author: Factory.each(() => personFactory.build()),
  comments: Factory.each(() =>
    commentFactory.buildList(faker.datatype.number({ min: 2, max: 7 })),
  ),
  title: Factory.each(() =>
    faker.lorem.sentence(faker.datatype.number({ min: 5, max: 20 })),
  ),
  slug: Factory.each(() => faker.lorem.slug(5)),
  subtitle: Factory.each(() => faker.lorem.sentences(2)),
  content: Factory.each(() => faker.lorem.paragraphs(5, '<br/><br/>')),
  country: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(Countries)),
  ),
  publishedAt: Factory.each(() => faker.date.past().toString()),
  status: Factory.each(() =>
    faker.helpers.arrayElement(Object.values(ArticleStatus)),
  ),
  cover: Factory.each(() =>
    imageFactory.build({ namespace: FileNamespace.ARTICLE }),
  ),
  viewCount: Factory.each(() => faker.datatype.number()),
})
