import { DEFAULT_PAGE_SIZE } from '@/utils'

import { IAPI } from './interfaces'
import { ArticleSearch, Article } from './models/article'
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
import { PlanSearch, Plan } from './models/plan'
import { ProductSearch, Product } from './models/product'
import { Skill, SkillSearch } from './models/skill'
import { Tag, TagSearch } from './models/tag'
import { Webinar, WebinarSearch } from './models/webinar'

const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL

const lRegex = /maitre/i
const mapListing = (listing): Listing => ({
  email: listing.user?.email || null,
  gender: listing.user?.account.sex || null,
  phoneNumber: listing.phoneNumber || null,
  id: listing.id,
  firstName: listing.firstName,
  lastName: listing.lastName.replace(lRegex, ''),
  description: listing.description,
  speciality: listing.profession.toLowerCase(),
  avatarUrl: listing.avatar,
  addresses: listing.addresses.filter(x=> x.street || x.city || x.country).map((y) => ({
    ...y,
    postCode: listing.zipcode || null,
  })),
  coordinates: listing.coordinates,
  skills: listing.skills.map((y) => ({ ...y, slug: y.name })),
})

const mapArticle = (x): Article => ({ ...x, author: x.user.account })

export default class LegacyAPI implements IAPI {
  getProducts: (query: ProductSearch & Pager) => Promise<ListResponse<Product>>
  getCategories = async (
    query: CategorySearch & Pager,
  ): Promise<ListResponse<Category>> => {
    const res = await fetch(`${baseURL}/categories`)
    const data = await res.json()
    return {
      count: data.count,
      items: data.list.map((x) => ({
        slug: x.name,
        displayName: x.displayName,
        contextCount: x.articlesCount,
      })),
      pageCount: 0,
    }
  }
  getSkills: (query: SkillSearch & Pager) => Promise<ListResponse<Skill>>
  getTags = async (query: TagSearch & Pager): Promise<ListResponse<Tag>> => {
    const res = await fetch(`${baseURL}/tags`)
    const data = await res.json()
    return {
      count: data.count,
      items: data.list.map((x) => ({
        slug: x.name,
        displayName: x.displayName,
      })),
      pageCount: 0,
    }
  }
  register: (payload: Registration) => Promise<void>
  getPlans: (query: PlanSearch & Pager) => Promise<ListResponse<Plan>>
  makeComment = async (comment: Comment): Promise<Comment> => {
    const body = JSON.stringify(comment)
    const res = await fetch(`${baseURL}/comments/add/to/article`, {
      //😳
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    })
    return res.json()
  }
  getCountries = async (): Promise<CountriesList> => {
    const res = await fetch(`${baseURL}/countries`)
    return res.json()
  }
  getProfessions = async (): Promise<SpecialitiesList> => {
    const res = await fetch(`${baseURL}/professions`)
    const data = await res.json()
    return {
      skills: data.skills.map((x) => ({
        ...x,
        slug: x.name,
        speciality: x.profession,
      })),
      professions: data.professions.map((x) => ({ ...x, slug: x.name })),
    }
  }
  getArticles = async (
    query: ArticleSearch & Pager,
  ): Promise<ListResponse<Article>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    const page = query.page ? query.page - 1 : 0
    const body = JSON.stringify({
      ...query,
      pageSize,
      page,
      search: query.name,
    })

    const res = await fetch(`${baseURL}/articles/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    })
    const data = await res.json()
    return {
      count: data.count,
      items: data.list.map(mapArticle),
      pageCount: data.count / pageSize,
    }
  }

  getArticle = async (id: string): Promise<Article> => {
    const res = await fetch(`${baseURL}/articles/${id}`)
    const data = await res.json()
    return mapArticle(data)
  }

  getListing = async (id: string): Promise<Listing> => {
    const res = await fetch(`${baseURL}/accounts/${id}`)
    const data = await res.json()
    return mapListing(data)
  }

  getListings = async (
    query: ListingSearch & Pager,
  ): Promise<ListResponse<Listing>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    const page = query.page ? query.page - 1 : 0
    const body = JSON.stringify({
      ...query,
      pageSize,
      page,
      profession: query.speciality,
    })
    const res = await fetch(`${baseURL}/accounts/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    })
    const data = await res.json()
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
    const res = await fetch(`${baseURL}/events`)
    const data = await res.json()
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
