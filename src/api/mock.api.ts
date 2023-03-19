import { faker } from '@faker-js/faker'

import articleFactory from './factories/articleFactory'
import categoryFactory from './factories/categoryFactory'
import commentFactory from './factories/commentFactory'
import listingFactory from './factories/listingFactory'
import planFactory from './factories/planFactory'
import skillFactory from './factories/skillFactory'
import tagFactory from './factories/tagFactory'
import webinarFactory from './factories/webinarFactory'
import { IAPI } from './interfaces'
import { Article, ArticleSearch } from './models/article'
import { CategorySearch } from './models/category'
import { Comment } from './models/comment'
import { ListResponse, Pager } from './models/filters'
import {
  Listing,
  ListingSearch
} from './models/listing'
import { PlanSearch, Plan } from './models/plan'
import { SkillSearch } from './models/skill'
import { TagSearch } from './models/tag'
import { WebinarSearch } from './models/webinar'
import { flatCities, flatCountries, flatProfessions, flatSkills } from './utils'

export default class MockAPI implements IAPI {
  getPlans = async (query: PlanSearch & Pager): Promise<ListResponse<Plan>> => {
      const rand = faker.datatype.number({min:2, max:7})
      const { size = 6, page = 1} = query
      return {
        count: size * rand,
        pageCount: size * rand,
        items: planFactory.buildList(size, {market: query.market}),
      }
    }

  getCategories = async (query: CategorySearch & Pager) => categoryFactory.buildList(5)
  getSkills = async (query: SkillSearch & Pager) => skillFactory.buildList(6)
  getTags = async (query: TagSearch & Pager) => tagFactory.buildList(5)
  makeComment = async (comment: Partial<Comment>) =>  commentFactory.build({...comment})
  getCountries = async () => ({ countries: flatCountries, cities: flatCities })
  getProfessions = async () => ({
    professions: flatProfessions,
    skills: flatSkills,
  })
  getArticle= async (id: string) => articleFactory.build()
  getArticles = async (query: ArticleSearch & Pager): Promise<ListResponse<Article>> => {
    {
      const rand = faker.datatype.number({min:2, max:7})
      const { size = 6, page = 1} = query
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
    const rand = faker.datatype.number({min:2, max:7})
    const { size = 6, page = 1} = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: listingFactory.buildList(size),
    }
  }
  getWebinars = async (query: WebinarSearch & Pager) => {
    const rand = faker.datatype.number({min:2, max:7})
    const { size = 6, page = 1} = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: webinarFactory.buildList(size),
    }
  }
}
