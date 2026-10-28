import { Article, ArticleSearch } from './models/article'
import {
  Creds,
  NewPassword,
  Registration,
  Reset,
  ResetWithCode,
  CompleteRegistration,
  RegisterCabinet,
  StartedRegistration,
  StartRegistration,
  SuitsSubmission,
  SuitsSubmitted,
} from './models/auth'
import { Category, CategorySearch } from './models/category'
import { ListResponse, Pager } from './models/filters'
import {
  CountriesList,
  Listing,
  ListingSearch,
  SpecialitiesList,
} from './models/listing'
import { Partner } from './models/partner'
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
  /** The partners listed on the adhesion page, in the team's order. */
  getPartners: () => Promise<Partner[]>
  getCountries: () => Promise<CountriesList>
  submitRequest: (
    request: ProductRequest,
  ) => Promise<CheckoutResponse | PaymentResponse | void>
  getArticles: (query: ArticleSearch & Pager) => Promise<ListResponse<Article>>
  getArticle: (id: string) => Promise<Article>
  getWebinars: (query: WebinarSearch & Pager) => Promise<ListResponse<Webinar>>
  getListings: (query: ListingSearch & Pager) => Promise<ListResponse<Listing>>
  getListing: (id: string) => Promise<Listing>
  /** Resolves to a checkout URL when the chosen plan must be paid for, else null. */
  register: (payload: Registration) => Promise<string | null>
  /**
   * Opens a registration at the payment page — only the offer and the way to
   * pay — and says where to pay.
   */
  startRegistration: (
    payload: StartRegistration,
  ) => Promise<StartedRegistration>
  /** The one form after the payment: who the cabinet is and how it signs in. */
  completeRegistration: (payload: CompleteRegistration) => Promise<void>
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
  /** Chooses a new password from the six-digit code in the reset message. */
  resetPasswordWithCode: (payload: ResetWithCode) => Promise<void>
  /** The meeting slots on offer for a Suits request, as instants. */
  getSuitsSlots: () => Promise<string[]>
  /** A cabinet asks for Suits: one request, no account to sign in to. */
  submitSuitsRequest: (payload: SuitsSubmission) => Promise<SuitsSubmitted>
  /** A cabinet joins: the form first (see AccountService.registerCabinet). */
  registerCabinet: (payload: RegisterCabinet) => Promise<void>
  /** Opens the payment behind an e-mailed Suits payment link. */
  startSuitsCheckout: (token: string) => Promise<string>
}
