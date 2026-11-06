import client from '@/axios'
import { DEFAULT_PAGE_SIZE } from '@/utils'

import AccountType from './enums/account.type.enum'
import { GlobalStatus } from './enums/global.status.enum'
import PaymentProvider from './enums/payment.provider.enum'
import ProductType from './enums/product.type.enum'
import { IAPI } from './interfaces'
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
import { Person } from './models/person'
import { Product, ProductSearch } from './models/product'
import { Tag, TagSearch } from './models/tag'
import { Webinar, WebinarSearch } from './models/webinar'

const lRegex = /maitre/i

type Plan = {
  id: string
  name: string
  description: string
  price: number
  priceDzd?: number | null
  termDays?: number
  termDaysDzd?: number | null
  isRecurring?: boolean
  annualPrice?: number | null
  annualPriceDzd?: number | null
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
  type: string
  cardId?: string
  cardPro?: string
  planId: string
  country?: string
  city?: string
  street?: string
  zipcode?: string
  calendlyEvent?: string
  password?: string
  acceptsLegalAid?: boolean
}
type LegacyProductRequest = Person & {
  planId: string
  message: string
  AMOUNT: number
  CARD_ID?: string
  PAYMENT_ORDER_ID?: string
  PAYMENT_ENTENT_ID?: string
  with3Dsecure?: boolean
  country?: string
  city?: string
  password?: string
  type?: string
}

type LegacyProductResponse = {
  TRANSACTION_ID: string
  ACTION_ID: string
  PAYMENT_ORDER_ID?: string
  CLIENT_SECRET_KEY?: string
  ACTION: string
  INTERNAL_STATUS: string
  INTERNAL_ERROR_MESSAGE?: string
  REMOTE_STATUS_CODE: number
  REMOTE_STATUS: string
  REMOTE_ERROR_MESSAGE?: string
}

type LegacyArticle = Article & {
  user?: { account: Person } | null
}

const mapArticle = (x: LegacyArticle): Article => ({
  ...x,
  author: x.user?.account || {
    firstName: 'Qanoune',
    lastName: '',
    email: '',
    phoneNumber: '',
  },
})

/** 60000 -> "60 000". A no-break space, so a price never wraps mid-number. */
const groupThousands = (amount: number): string =>
  String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

/** 30 -> "/ mois", 365 or nothing -> "/ an". */
const perTerm = (termDays?: number | null): string => {
  if (termDays === 30 || termDays === 31) return '/ mois'
  if (!termDays || termDays === 365 || termDays === 366) return '/ an'
  return `/ ${termDays} jours`
}

const getProductType = (x: Plan): ProductType =>
  ['e-consultation', 'e-orientation'].includes(x.name)
    ? ProductType.PRESTATION
    : ProductType.PACK

/**
 * The one-line price under a plan on the vitrine.
 *
 * Unlike the sign-up form, nothing here knows where the reader is, so a plan
 * priced on both rails states both figures rather than picking one — Access
 * Plus is 35 € a month or 30 000 DZD for six months, and showing only the euro price to
 * an Algerian reader would misquote them by a factor of a hundred. The form
 * narrows it to the right one once a country has been chosen; see
 * api/planPricing.
 */
const getProductSubtitle = (x: Plan): string => {
  let v = 'gratuite'
  if (x.name === 'e-consultation') {
    v = `à partir de ${x.price} €`
  }
  if (x.name === 'plan-suits') {
    v = `sur devis`
  }
  if (x.price) {
    v = `${x.price} € ${perTerm(x.termDays)}`
    if (x.priceDzd) {
      v += ` ou ${groupThousands(x.priceDzd)} DZD ${perTerm(
        x.termDaysDzd || x.termDays,
      )}`
    }
  }
  return v
}

const mapProduct = (x: Plan): Product => ({
  id: x.id,
  type: getProductType(x),
  slug: x.name,
  subtitle: getProductSubtitle(x),
  displayName: x.displayName,
  description: x.description || '',
  // Every price is the plan row's: what the admin sets is what is shown and charged.
  price: x.price,
  priceDzd: x.priceDzd ?? null,
  // null, not undefined: a plan feature without a term must still serialize through getServerSideProps.
  termDays: x.termDays ?? null,
  termDaysDzd: x.termDaysDzd ?? null,
  isRecurring: x.isRecurring ?? false,
  annualPrice: x.annualPrice ?? null,
  annualPriceDzd: x.annualPriceDzd ?? null,
  expectMessage: [
    'laide-juridictionnelle',
    'e-consultation',
    'e-orientation',
  ].includes(x.name),
  category: x.category || '',
  payment:
    x.price || x.name === 'e-orientation'
      ? PaymentProvider.STRIPE
      : PaymentProvider.FREE,
  market: x.type,
  rank: x.rank,
  live: Boolean(x.isPublished),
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
/**
 * The message the API actually sent, rather than axios's "Request failed with
 * status code 400".
 *
 * Errors come back as a JSON body — `{ message }` for the sign-up guards, or
 * `{ fr, en }` elsewhere — and sometimes as a raw string. A professional told
 * only "status code 400" cannot know their e-mail is already registered.
 */
const apiErrorMessage = (error: unknown, fallback: string): string => {
  const data = (error as { response?: { data?: unknown } })?.response?.data
  const body =
    typeof data === 'string'
      ? (() => {
          try {
            return JSON.parse(data)
          } catch {
            return data
          }
        })()
      : data

  if (typeof body === 'string' && body.trim()) return body
  const b = body as { message?: string; fr?: string; en?: string } | undefined
  return b?.message || b?.fr || b?.en || fallback
}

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
  password: x.password,
  acceptsLegalAid: x.acceptsLegalAid,
})
/*
 * A cabinet is listed as soon as its account is open, so a row can still be
 * missing things a validated one always has (no profession picked yet, no
 * competence, no address). One incomplete cabinet must never take the whole page
 * of real cabinets down with it: every optional field is read defensively.
 */
export const mapListing = (listing): Listing => ({
  // Only sent for the Plus and Suits plans (the professional e-mail, never the login one).
  email: listing.email || '',
  gender: listing.user?.account.sex || '',
  phoneNumber: listing.phoneNumber || '',
  id: listing.id,
  firstName: listing.firstName,
  lastName: (listing.lastName ?? '').replace(lRegex, ''),
  description: listing.description,
  speciality: (listing.profession ?? '').toLowerCase(),
  avatarUrl: listing.avatar,
  // DirectoryService already carries this on every account row (it even
  // orders listings by it); only the frontend mapping was dropping it, which
  // is why no card has ever shown a Vérifié badge.
  isConfirmed: Boolean(listing.isConfirmed),
  languages: Array.isArray(listing.languages) ? listing.languages : undefined,
  yearsExperience:
    typeof listing.yearsExperience === 'number'
      ? listing.yearsExperience
      : listing.onboardingData?.suits?.yearsExperience,
  lastLoginAt: listing.lastLoginAt || listing.user?.lastLoginAt,
  plan: listing.plan,
  website: listing.website || undefined,
  socialLinks: listing.socialLinks ?? undefined,
  skillCount:
    typeof listing.skillCount === 'number' ? listing.skillCount : undefined,
  acceptsLegalAid: Boolean(listing.acceptsLegalAid),
  cabinetName: listing.cabinetName || undefined,
  addresses: (listing.addresses ?? [])
    .filter((x) => x.street || x.city || x.country)
    .map((y) => ({
      ...y,
      postCode: listing.zipcode || '',
    })),
  coordinates: listing.coordinates,
  skills: (listing.skills ?? []).map((y) => ({ ...y, slug: y.name })),
})
const mapProductRequest = (r: ProductRequest): LegacyProductRequest => ({
  ...r.client,
  planId: r.job.productId,
  AMOUNT: r.payment.amount,
  message: r.job.message,
  CARD_ID: r.payment.meta?.cardId,
  PAYMENT_ORDER_ID: r.payment.meta?.paymentOrderId,
  PAYMENT_ENTENT_ID: r.payment.meta?.paymentIntentId,
  with3Dsecure: r.payment.meta?.with3Dsecure as boolean,
  country: r.client.country,
  city: r.client.city,
  password: r.client.password,
  type: 'client',
})

const mapPaymentResponse = (r: LegacyProductResponse): PaymentResponse => ({
  provider: PaymentProvider.STRIPE,
  providerCode: r.REMOTE_STATUS_CODE.toString(),
  status:
    r.REMOTE_STATUS_CODE != 2 ? GlobalStatus.FAILED : GlobalStatus.COMPLETED,
  transactionId: r.TRANSACTION_ID,
  providerMeta: {
    clientSecretKey: r.CLIENT_SECRET_KEY,
    paymentOrderId: r.PAYMENT_ORDER_ID,
  },
})

const LegacyAPI: IAPI = {
  submitRequest: async (
    request: ProductRequest,
  ): Promise<CheckoutResponse | PaymentResponse | void> => {
    try {
      const response = await client.post(
        '/accounts/client',
        mapProductRequest(request),
      )
      if (response.data?.checkoutUrl) {
        return {
          checkoutUrl: response.data.checkoutUrl,
          accountId: response.data.id,
        }
      }
    } catch (error) {
      if (error.response && error.response.status === 402) {
        return mapPaymentResponse(error.response.data)
      }
      // "Request failed with status code 400" tells nobody that their e-mail
      // is already registered or that their password is too weak.
      throw new Error(
        apiErrorMessage(error, 'Impossible de préparer votre commande.'),
      )
    }
  },

  /**
   * Create the professional's account.
   *
   * Returns where to pay when the chosen plan is a priced one (Access Plus):
   * the account and its login already exist, but the plan stays pending until
   * the payment lands, so the caller sends them to the gateway instead of
   * straight into their space.
   */
  register: async (payload: Registration): Promise<string | null> => {
    const data = mapRegistration(payload)
    // Access Suits attaches an identity card + professional card, so the request
    // must be multipart. Only build FormData when there are files to send;
    // otherwise a plain JSON body keeps the common (Access) path simple.
    try {
      if (payload.cardId || payload.cardPro) {
        const form = new FormData()
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined && value !== null)
            form.append(key, String(value))
        })
        if (payload.cardId) form.append('cardId', payload.cardId)
        if (payload.cardPro) form.append('cardPro', payload.cardPro)
        const res = await client.post('/accounts', form)
        return res.data?.checkoutUrl ?? null
      }
      const res = await client.post('/accounts', data)
      return res.data?.checkoutUrl ?? null
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          "Une erreur s'est produite. Veuillez contacter Qanoune",
        ),
      )
    }
  },

  /**
   * Open a registration at the payment page.
   *
   * Only the offer and the way to pay go up. The back end opens an account to
   * hold them, with the plan pending until the payment lands, and hands back
   * where to pay — or, for an offer with nothing to pay, the key to the form.
   */
  startRegistration: async (
    payload: StartRegistration,
  ): Promise<StartedRegistration> => {
    try {
      const res = await client.post('/registrations/start', {
        planId: payload.productId,
        ...(payload.country ? { country: payload.country } : {}),
        ...(payload.simulate ? { simulate: payload.simulate } : {}),
      })
      return {
        checkoutUrl: res.data?.checkoutUrl ?? null,
        registrationToken: res.data?.registrationToken ?? null,
      }
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          "Une erreur s'est produite. Veuillez contacter Qanoune",
        ),
      )
    }
  },

  /**
   * A cabinet joins: the form first. The account exists as soon as this answers,
   * on the free Access term, and the confirmation e-mail (with its code) has been
   * sent by the server. What comes next (payment, a meeting, nothing) depends on
   * the plan the person chose.
   */
  getSuitsSlots: async (): Promise<string[]> => {
    const res = await client.get('/suits/slots')
    return Array.isArray(res.data) ? res.data : []
  },

  submitSuitsRequest: async (
    payload: SuitsSubmission,
  ): Promise<SuitsSubmitted> => {
    try {
      const res = await client.post('/suits/requests', {
        firstName: payload.firstName,
        lastName: payload.lastName,
        ...(payload.cabinetName ? { cabinetName: payload.cabinetName } : {}),
        email: payload.email,
        password: payload.password,
        profession: payload.profession,
        ...(payload.phoneNumber ? { phoneNumber: payload.phoneNumber } : {}),
        country: payload.country,
        city: payload.city,
        acceptsLegalAid: payload.acceptsLegalAid,
        consent: payload.consent,
        meetingAt: payload.meetingAt,
        answers: payload.answers,
        skills: payload.skills,
      })
      return res.data
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          "Votre demande n'a pas pu être envoyée. Veuillez contacter Qanoune",
        ),
      )
    }
  },

  registerCabinet: async (payload: RegisterCabinet): Promise<void> => {
    try {
      await client.post('/registrations/cabinet', {
        firstName: payload.firstName,
        lastName: payload.lastName,
        ...(payload.cabinetName ? { cabinetName: payload.cabinetName } : {}),
        email: payload.email,
        password: payload.password,
        profession: payload.profession,
        ...(payload.phoneNumber ? { phoneNumber: payload.phoneNumber } : {}),
        country: payload.country,
        city: payload.city,
        ...(payload.street ? { street: payload.street } : {}),
        acceptsLegalAid: payload.acceptsLegalAid,
        consent: payload.consent,
        ...(payload.intendedPlan ? { intendedPlan: payload.intendedPlan } : {}),
      })
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          "Une erreur s'est produite. Veuillez contacter Qanoune",
        ),
      )
    }
  },

  /** Opens the payment behind the link the team e-mailed after accepting a Suits request. */
  startSuitsCheckout: async (token: string): Promise<string> => {
    try {
      const res = await client.post('/registrations/suits-checkout', { token })
      const url = res.data?.checkoutUrl
      if (!url) throw new Error('missing')
      return String(url)
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          'Le paiement n’a pas pu être ouvert. Réessayez dans un instant.',
        ),
      )
    }
  },

  /** The one form after the payment: it turns the registration into an account. */
  completeRegistration: async (
    payload: CompleteRegistration,
  ): Promise<void> => {
    try {
      await client.post('/registrations/complete', {
        token: payload.token,
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        password: payload.password,
        profession: payload.speciality,
        sex: payload.gender,
        phoneNumber: payload.phoneNumber,
        country: payload.country,
        city: payload.city,
        street: payload.street,
        acceptsLegalAid: payload.acceptsLegalAid,
      })
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          "Une erreur s'est produite. Veuillez contacter Qanoune",
        ),
      )
    }
  },

  getCategories: async (
    query_: CategorySearch & Pager,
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
  },

  getTags: async (query: TagSearch & Pager): Promise<ListResponse<Tag>> => {
    const res = await client.get('/tags', {
      params: { ...query, limit: query.size },
    })
    return {
      count: res.data.count,
      items: res.data.list.map((x) => ({
        slug: x.name,
        displayName: x.displayName,
      })),
      pageCount: 0,
    }
  },

  getCountries: async (): Promise<CountriesList> => {
    const res = await client.get('/countries')
    const { data } = res
    return {
      countries: data.countries.map((x) => ({ ...x, slug: x.name })),
      cities: data.cities.map((x) => ({ ...x, slug: x.name })),
    }
  },

  getPartners: async (): Promise<Partner[]> => {
    const res = await client.get('/partners')
    return Array.isArray(res.data) ? res.data : []
  },

  getProfessions: async (): Promise<SpecialitiesList> => {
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
  },

  getProducts: async (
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
  },

  getArticles: async (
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
  },

  getArticle: async (id: string): Promise<Article> => {
    const res = await client.get(`/articles/${id}`)
    const { data } = res
    return mapArticle(data)
  },

  getListing: async (id: string): Promise<Listing> => {
    const res = await client.get(`/accounts/${id}`)
    const { data } = res
    return mapListing(data)
  },

  getListings: async (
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
  },

  getWebinars: async (
    query: WebinarSearch & Pager,
  ): Promise<ListResponse<Webinar>> => {
    const pageSize = query.size || DEFAULT_PAGE_SIZE
    // Only what the team shows: a hidden item must not reach the public site. The
    // list comes in the order the team set.
    const res = await client.post(`/events/search`, { search: query.name })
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
  },
  login: async (payload: Creds): Promise<void> => {
    const res = await client.post(`/auth/login`, payload)
    const token = res.data.token
    const dash = process.env.NEXT_PUBLIC_DASHBOARD_URL
    const dashboardUrl = `${dash}/user/login/${token}`
    location.assign(dashboardUrl)
  },
  validate: async (payload: NewPassword): Promise<void> => {
    const { token, newPassword, confirmPassword } = payload

    try {
      await client.post(
        `/auth/reset-password`,
        { password: newPassword, passwordConfirm: confirmPassword },
        {
          headers: {
            'reset-password': `Bearer ${token}`,
          },
        },
      )
    } catch (error) {
      throw new Error(
        apiErrorMessage(
          error,
          'Ce lien n’est plus valable. Demandez-en un nouveau.',
        ),
      )
    }
  },
  requestReset: async (payload: Reset): Promise<void> => {
    try {
      await client.post(`/auth/forgot-password`, payload)
    } catch (error) {
      throw new Error(
        apiErrorMessage(error, 'Le message n’a pas pu être envoyé.'),
      )
    }
  },
  /** Chooses a new password from the six-digit code in the reset message. */
  resetPasswordWithCode: async (payload: ResetWithCode): Promise<void> => {
    try {
      await client.post(`/auth/reset-password-code`, {
        email: payload.email,
        code: payload.code,
        password: payload.newPassword,
        passwordConfirm: payload.confirmPassword,
      })
    } catch (error) {
      throw new Error(
        apiErrorMessage(error, 'Le mot de passe n’a pas pu être changé.'),
      )
    }
  },
}
export default LegacyAPI
