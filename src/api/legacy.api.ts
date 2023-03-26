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
    const body = JSON.stringify({ pageSize: query.size })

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
      items: data.list,
      pageCount: 0,
    }
  }
  getArticle = async (id: string): Promise<Article> => {
    const res = await fetch(`${baseURL}/articles/${id}`)
    const data = await res.json()
    return { ...data, author: data.user.account }
  }

  getListing: (id: string) => Promise<Listing>

  getListings = async (
    query: ListingSearch & Pager,
  ): Promise<ListResponse<Listing>> => {
    const rest = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/public/api/v1/directory`,
    )
    return rest.json() as unknown as ListResponse<Listing>
  }

  getWebinars = async (
    query: WebinarSearch & Pager,
  ): Promise<ListResponse<Webinar>> => {
    const res = await fetch(`${baseURL}/events`)
    const data = await res.json()
    return {
      count: data.count,
      items: data.list.map((x) => ({
        ...x,
        startsAt: x.startAt,
        endsAt: x.endAt,
      })),
      pageCount: 0,
    }
  }
}
