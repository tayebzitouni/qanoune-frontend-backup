import client from '@/axios'
import { DEFAULT_PAGE_SIZE } from '@/utils'

import AccountType from './enums/account.type.enum'
import PaymentProvider from './enums/payment.provider.enum'
import ProductType from './enums/product.type.enum'
import { IAPI } from './interfaces'
import { Article, ArticleSearch } from './models/article'
import { Registration } from './models/auth'
import { Category, CategorySearch } from './models/category'
import { Comment } from './models/comment'
import { ListResponse, Pager } from './models/filters'
import {
  CountriesList,
  Listing,
  ListingSearch,
  SpecialitiesList,
} from './models/listing'
import { Product, ProductSearch } from './models/product'
import { Tag, TagSearch } from './models/tag'
import { Webinar, WebinarSearch } from './models/webinar'


const lRegex = /maitre/i

type Plan = {
  id: string
  name: string
  description: string
  price: number
  rank: number
  category?: string
  type: AccountType
  displayName: string
  planGroups?: { displayName: string; planFeatures: Plan[] }[]
  isPublished?: boolean
}
type LegacyRegistration = {
  firstName: string
  lastName: string
  phoneNumber: string
  email: string
  profession: string
  sex: string
  type: any
  cardId?: string
  cardPro?: string
  planId: string
  country?: string
  city?: string
  street?: string
  zipcode?: string
  calendlyEvent?: string
}

const mapArticle = (x): Article => ({ ...x, author: x.user.account })
const mapProduct = (x: Plan): Product => ({
  id: x.id,
  type: ProductType.PRESTATION,
  slug: x.name,
  subtitle: x.name === 'e-consultation'
  ? 'à partir de 29 EUR'
  : x.name === 'plan-suits'
  ? 'sur devis'
  : x.price
  ? `${x.price} EUR`
  : 'gratuite',
  displayName: x.displayName,
  description: x.description || '',
  price: x.price,
  category: x.category || '',
  payment: x.price ? PaymentProvider.STRIPE : PaymentProvider.FREE,
  market: x.type,
  rank: x.rank,
  live: x.isPublished,
  features:
    x.planGroups
      ?.map((g) =>
        g.planFeatures.map((f) => ({
          ...f,
          category: g.displayName,
          type: x.type,
          isPublished: x.isPublished,
        })),
      )
      .reduce((acc, inst) => {
        for (const i of inst) {
          acc.push(mapProduct(i))
        }
        return acc
      }, [] as Product[]) || [],
})
const mapRegistration = (x: Registration): LegacyRegistration => ({
  firstName: x.firstName,
  lastName: x.lastName,
  phoneNumber: x.phoneNumber,
  email: x.email,
  type: AccountType.PRO,
  sex: x.gender!,
  profession: x.speciality,
  street: x.addresses[0].street,
  city: x.addresses[0].city,
  country: x.addresses[0].country,
  zipcode: x.addresses[0].postCode,
  planId: x.productId,
})
const mapListing = (listing): Listing => ({
  email: listing.user?.email || '',
  gender: listing.user?.account.sex || '',
  phoneNumber: listing.phoneNumber || '',
  id: listing.id,
  firstName: listing.firstName,
  lastName: listing.lastName.replace(lRegex, ''),
  description: listing.description,
  speciality: listing.profession.toLowerCase(),
  avatarUrl: listing.avatar,
  addresses: listing.addresses
    .filter((x) => x.street || x.city || x.country)
    .map((y) => ({
      ...y,
      postCode: listing.zipcode || '',
    })),
  coordinates: listing.coordinates,
  skills: listing.skills.map((y) => ({ ...y, slug: y.name })),
})

export default class LegacyAPI implements IAPI {
  register = async (payload: Registration): Promise<void> => {
    const data = mapRegistration(payload)
    await client.post('/accounts', data)
  }

  getCategories = async (
    query: CategorySearch & Pager,
  ): Promise<ListResponse<Category>> => {
    const res = await client.get('/categories')

    return {
      count: res.data.count,
      items: res.data.list.map((x) => ({
        slug: x.name,
        displayName: x.displayName,
        contextCount: x.articlesCount,
      })),
      pageCount: 0,
    }
  }

  getTags = async (query: TagSearch & Pager): Promise<ListResponse<Tag>> => {
    const res = await client.get('/tags')
    return {
      count: res.data.count,
      items: res.data.list.map((x) => ({
        slug: x.name,
        displayName: x.displayName,
      })),
      pageCount: 0,
    }
  }

  makeComment = async (comment: Comment): Promise<Comment> => {
    const res = await client.post('/comments/add/to/article', comment)
    return res.data
  }

  getCountries = async (): Promise<CountriesList> => {
    const res = await client.get('/countries')
    return res.data
  }

  getProfessions = async (): Promise<SpecialitiesList> => {
    const res = await client.get('/professions')
    const { data } = res
    return {
      skills: data.skills.map((x) => ({
        ...x,
        slug: x.name,
        speciality: x.profession,
      })),
      professions: data.professions.map((x) => ({ ...x, slug: x.name })),
    }
  }

  getProducts = async (
    query: ProductSearch & Pager,
  ): Promise<ListResponse<Product>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    const body = {
      ...query,
      type: query.market?.toLowerCase(),
    }
    const res = await client.post(`/plans/client`, body)
    const { data } = res
    return {
      count: data.length,
      items: data.map(mapProduct),
      pageCount: data.length / pageSize,
    }
  }

  getArticles = async (
    query: ArticleSearch & Pager,
  ): Promise<ListResponse<Article>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    const page = query.page ? query.page - 1 : 0
    const body = {
      ...query,
      pageSize,
      page,
      search: query.name,
    }

    const res = await client.post(`/articles/search`, body)
    const { data } = res
    return {
      count: data.count,
      items: data.list.map(mapArticle),
      pageCount: data.count / pageSize,
    }
  }

  getArticle = async (id: string): Promise<Article> => {
    const res = await client.get(`/articles/${id}`)
    const { data } = res
    return mapArticle(data)
  }

  getListing = async (id: string): Promise<Listing> => {
    const res = await client.get(`/accounts/${id}`)
    const { data } = res
    return mapListing(data)
  }

  getListings = async (
    query: ListingSearch & Pager,
  ): Promise<ListResponse<Listing>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    const page = query.page ? query.page - 1 : 0
    const body = {
      ...query,
      pageSize,
      page,
      profession: query.speciality,
    }
    const res = await client.post(`/accounts/search`, body)
    const { data } = res
    return {
      count: data.count,
      items: data.list.map(mapListing),
      pageCount: data.count / pageSize,
    }
  }

  getWebinars = async (
    query: WebinarSearch & Pager,
  ): Promise<ListResponse<Webinar>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    const res = await client.get(`/events`)
    const { data } = res
    return {
      count: data.count,
      items: data.list.map((x) => ({
        ...x,
        startsAt: x.startAt,
        endsAt: x.endAt,
      })),
      pageCount: data.count / pageSize,
    }
  }
}
