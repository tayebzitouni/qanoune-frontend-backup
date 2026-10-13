import { Article, ArticleSearch } from './models/article'
import { Creds, NewPassword, Registration, Reset } from './models/auth'
import { Category, CategorySearch } from './models/category'
import { Comment } from './models/comment'
import { ListResponse, Pager } from './models/filters'
import {
  CountriesList,
  Listing,
  ListingSearch,
  SpecialitiesList,
} from './models/listing'
import {
  CheckoutResponse,
  ProductRequest,
  PaymentResponse,
} from './models/payment'
import { Product, ProductSearch } from './models/product'
import { Tag, TagSearch } from './models/tag'
import { Webinar, WebinarSearch } from './models/webinar'

export interface IAPI {
  getProducts: (query: ProductSearch & Pager) => Promise<ListResponse<Product>>
  getCategories: (
    query: CategorySearch & Pager,
  ) => Promise<ListResponse<Category>>
  getTags: (query: TagSearch & Pager) => Promise<ListResponse<Tag>>
  getProfessions: () => Promise<SpecialitiesList>
  getCountries: () => Promise<CountriesList>
  submitRequest: (
    request: ProductRequest,
  ) => Promise<CheckoutResponse | PaymentResponse | void>
  submitComment: (comment: Comment) => Promise<Comment>
  getArticles: (query: ArticleSearch & Pager) => Promise<ListResponse<Article>>
  getArticle: (id: string) => Promise<Article>
  getWebinars: (query: WebinarSearch & Pager) => Promise<ListResponse<Webinar>>
  getListings: (query: ListingSearch & Pager) => Promise<ListResponse<Listing>>
  getListing: (id: string) => Promise<Listing>
  /** Resolves to a checkout URL when the chosen plan must be paid for, else null. */
  register: (payload: Registration) => Promise<string | null>
  /**
   * @deprecated
   * Redirect to `my.qanoune.com` instead
   */
  login: (payload: Creds) => Promise<void>
  /**
   * @deprecated
   * Redirect to `my.qanoune.com` instead
   */
  validate: (payload: NewPassword) => Promise<void>
  /**
   * @deprecated
   * Redirect to `my.qanoune.com` instead
   */
  requestReset: (creds: Reset) => Promise<void>
}
