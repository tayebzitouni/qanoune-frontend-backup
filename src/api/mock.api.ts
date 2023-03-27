import { faker } from '@faker-js/faker'

import articleFactory from './factories/articleFactory'
import categoryFactory from './factories/categoryFactory'
import commentFactory from './factories/commentFactory'
import listingFactory from './factories/listingFactory'
import { productWithFeatures } from './factories/productFactory'
import tagFactory from './factories/tagFactory'
import webinarFactory from './factories/webinarFactory'
import { IAPI } from './interfaces'
import { Article, ArticleSearch } from './models/article'
import { Registration } from './models/auth'
import { CategorySearch } from './models/category'
import { Comment } from './models/comment'
import { ListResponse, Pager } from './models/filters'
import { Listing, ListingSearch } from './models/listing'
import { PaymentResponse, ProductRequest } from './models/payment'
import { ProductSearch } from './models/product'
import { TagSearch } from './models/tag'
import { WebinarSearch } from './models/webinar'
import { flatCities, flatCountries, flatProfessions, flatSkills } from './utils'

export default class MockAPI implements IAPI {
  submitRequest: (request: ProductRequest) => Promise<PaymentResponse>
  getStripeKey = async () => process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY
  // TODO test false data
  register = async (payload: Registration) => {
    if (payload.firstName === 'error') {
      throw new Error('Destined to fail')
    }
  }
  
  getProducts = async (query: ProductSearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6, page = 1 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: productWithFeatures.buildList(size, {
        market: query.market,
        live: true,
        slug: faker.helpers.arrayElement([
          'plan-oustad',
          'plan-suits',
          'abonnement-particulier',
          'e-consultation',
          'e-orientation',
          'laide-juridictionnelle',
        ]),
      }),
    }
  }

  getCategories = async (query: CategorySearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6, page = 1 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: categoryFactory.buildList(size),
    }
  }
  getTags = async (query: TagSearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6, page = 1 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: tagFactory.buildList(size),
    }
  }
  submitComment = async (comment: Partial<Comment>) =>
    commentFactory.build({ ...comment })
  getCountries = async () => ({ countries: flatCountries, cities: flatCities })
  getProfessions = async () => ({
    professions: flatProfessions,
    skills: flatSkills,
  })
  getArticle = async (id: string) => articleFactory.build()
  getArticles = async (
    query: ArticleSearch & Pager,
  ): Promise<ListResponse<Article>> => {
    {
      const rand = faker.datatype.number({ min: 2, max: 7 })
      const { size = 6, page = 1 } = query
      return {
        count: size * rand,
        pageCount: size * rand,
        items: articleFactory.buildList(size),
      }
    }
  }
  getListing = async (id: string) => listingFactory.build()
  getListings = async (
    query: ListingSearch & Pager,
  ): Promise<ListResponse<Listing>> => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6, page = 1 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: listingFactory.buildList(size),
    }
  }
  getWebinars = async (query: WebinarSearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6, page = 1 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: webinarFactory.buildList(size),
    }
  }
}
