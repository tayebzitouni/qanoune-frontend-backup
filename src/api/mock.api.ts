import { faker } from '@faker-js/faker'

import AccountType from './enums/account.type.enum'
import PaymentProvider from './enums/payment.provider.enum'
import ProductType from './enums/product.type.enum'
import articleFactory from './factories/articleFactory'
import categoryFactory from './factories/categoryFactory'
import listingFactory from './factories/listingFactory'
import { productWithFeatures } from './factories/productFactory'
import tagFactory from './factories/tagFactory'
import webinarFactory from './factories/webinarFactory'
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
} from './models/auth'
import { CategorySearch } from './models/category'
import { ListResponse, Pager } from './models/filters'
import { Listing, ListingSearch } from './models/listing'
import { PaymentResponse, ProductRequest } from './models/payment'
import { Product, ProductSearch } from './models/product'
import { TagSearch } from './models/tag'
import { WebinarSearch } from './models/webinar'
import { flatCities, flatCountries, flatProfessions, flatSkills } from './utils'

const waitFor = (seconds: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, seconds * 1000))
}

/** Stable public offers for the frontend-only ordering preview. */
const previewOffers: Product[] = [
  {
    id: 'mock-e-consultation',
    slug: 'e-consultation',
    displayName: 'E-Consultation de qualification',
    subtitle: '29 € / 3 500 DZD par consultation',
    description: 'Un échange de 30 minutes avec un conseiller Qanoune.',
    price: 29,
    priceDzd: 3500,
    rank: 1,
    type: ProductType.PRESTATION,
    payment: PaymentProvider.STRIPE,
    market: AccountType.CLIENT,
    live: true,
    expectMessage: true,
    features: [],
  },
  {
    id: 'mock-e-orientation',
    slug: 'e-orientation',
    displayName: 'E-Orientation',
    subtitle: '15 € / 2 000 DZD — paiement unique',
    description: 'Qualification et sélection de trois cabinets adaptés.',
    price: 15,
    priceDzd: 2000,
    rank: 2,
    type: ProductType.PRESTATION,
    payment: PaymentProvider.STRIPE,
    market: AccountType.CLIENT,
    live: true,
    expectMessage: true,
    features: [],
  },
  {
    id: 'mock-abonnement-particulier',
    slug: 'abonnement-particulier',
    displayName: 'Qanoune Perso',
    subtitle: '250 € / 37 500 DZD par an · 10 e-consultations',
    description: 'Dix crédits d’e-consultation utilisables pendant douze mois.',
    price: 250,
    priceDzd: 37500,
    rank: 3,
    type: ProductType.PACK,
    payment: PaymentProvider.STRIPE,
    market: AccountType.CLIENT,
    live: true,
    expectMessage: false,
    features: [],
  },
  {
    id: 'mock-abonnement-start-up',
    slug: 'abonnement-start-up',
    displayName: 'Qanoune Start',
    subtitle: 'à partir de 250 € / 37 500 DZD par mois',
    description: 'Accompagnement juridique des indépendants et startups.',
    price: 250,
    priceDzd: 37500,
    rank: 4,
    type: ProductType.PLAN,
    payment: PaymentProvider.STRIPE,
    market: AccountType.CLIENT,
    live: true,
    expectMessage: true,
    features: [],
  },
  {
    id: 'mock-abonnement-business',
    slug: 'abonnement-entreprises-pme-mpi-tpe',
    displayName: 'Qanoune Business',
    subtitle: 'à partir de 350 € / 52 500 DZD par mois',
    description: 'Pilotage juridique pour TPE, PME et PMI.',
    price: 350,
    priceDzd: 52500,
    rank: 5,
    type: ProductType.PLAN,
    payment: PaymentProvider.STRIPE,
    market: AccountType.CLIENT,
    live: true,
    expectMessage: true,
    features: [],
  },
  {
    id: 'mock-contractek',
    slug: 'contractek',
    displayName: 'Contratèque',
    subtitle: 'Modèles à partir de 19 € / 2 850 DZD',
    description: 'Demande de personnalisation d’un modèle contractuel.',
    price: 19,
    priceDzd: 2850,
    rank: 6,
    type: ProductType.PRESTATION,
    payment: PaymentProvider.STRIPE,
    market: AccountType.CLIENT,
    live: true,
    expectMessage: true,
    features: [],
  },
]

const previewProPlans: Product[] = [
  {
    id: 'mock-plan-marhaba',
    slug: 'plan-marhaba',
    displayName: 'Marhaba',
    subtitle: 'Gratuit pendant 3 mois',
    description: 'Découvrez le réseau Qanoune.',
    price: 0,
    rank: 1,
    type: ProductType.PLAN,
    payment: PaymentProvider.STRIPE,
    market: AccountType.PRO,
    live: true,
    features: [],
  },
  {
    id: 'mock-plan-oustad',
    slug: 'plan-oustad',
    displayName: 'Oustad',
    subtitle: 'Visibilité et outils professionnels',
    description: 'Développez votre présence en ligne.',
    price: 45,
    priceDzd: 42000,
    annualPrice: 495,
    annualPriceDzd: 84000,
    termDays: 30,
    termDaysDzd: 183,
    isRecurring: true,
    rank: 2,
    type: ProductType.PLAN,
    payment: PaymentProvider.STRIPE,
    market: AccountType.PRO,
    live: true,
    features: [],
  },
  {
    id: 'mock-plan-suits',
    slug: 'plan-suits',
    displayName: 'Suits',
    subtitle: 'Profil professionnel vérifié',
    description: 'Plan vérifié avec justificatifs.',
    price: 59,
    rank: 3,
    type: ProductType.PLAN,
    payment: PaymentProvider.STRIPE,
    market: AccountType.PRO,
    live: true,
    features: [],
  },
]

const MockAPI: IAPI = {
  register: async (payload: Registration) => {
    if (payload.firstName === 'error') {
      throw new Error('Destined to fail')
    }
    // No gateway in mock mode, so never a checkout to send anyone to.
    return null
  },

  startRegistration: async (
    payload: StartRegistration,
  ): Promise<StartedRegistration> => {
    // No gateway in mock mode: nothing to pay, the form opens at once.
    return {
      checkoutUrl: null,
      registrationToken: payload.productId ? 'mock-token' : null,
    }
  },

  completeRegistration: async (payload: CompleteRegistration) => {
    if (payload.firstName === 'error') {
      throw new Error('Destined to fail')
    }
  },

  getProducts: async (query: ProductSearch & Pager) => {
    if (!query.market) {
      return {
        count: previewOffers.length,
        pageCount: 1,
        items: previewOffers,
      }
    }

    if (query.market === AccountType.PRO) {
      return {
        count: previewProPlans.length,
        pageCount: 1,
        items: previewProPlans,
      }
    }

    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: productWithFeatures.buildList(size, {
        live: true,
      }),
    }
  },

  getCategories: async (query: CategorySearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: categoryFactory.buildList(size),
    }
  },
  getTags: async (query: TagSearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: tagFactory.buildList(size),
    }
  },
  getCountries: async () => ({ countries: flatCountries, cities: flatCities }),
  getPartners: async () => [
    {
      id: 'mock-partner-1',
      name: 'JuridiLab',
      kind: 'Legaltech',
      description:
        "Laboratoire d'innovation juridique : formations, ateliers pratiques et accompagnement des professionnels du droit vers les outils numériques.",
      website: null,
      logoUrl: '/img/partners/juridilab.svg',
      logoMonochrome: false,
    },
    {
      id: 'mock-partner-2',
      name: 'AXA',
      kind: 'Assurance',
      description:
        "Groupe international d'assurance et de gestion d'actifs : protection des personnes, des biens et des entreprises.",
      website: null,
      logoUrl: '/img/partners/axa.svg',
      logoMonochrome: false,
    },
  ],
  getProfessions: async () => ({
    professions: flatProfessions,
    skills: flatSkills,
  }),
  getArticle: async (id_: string) => articleFactory.build(),
  getArticles: async (
    query: ArticleSearch & Pager,
  ): Promise<ListResponse<Article>> => {
    {
      const rand = faker.datatype.number({ min: 2, max: 7 })
      const { size = 6 } = query
      return {
        count: size * rand,
        pageCount: size * rand,
        items: articleFactory.buildList(size),
      }
    }
  },
  getListing: async (id_: string) => listingFactory.build(),
  getListings: async (
    query: ListingSearch & Pager,
  ): Promise<ListResponse<Listing>> => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: listingFactory.buildList(size),
    }
  },
  getWebinars: async (query: WebinarSearch & Pager) => {
    const rand = faker.datatype.number({ min: 2, max: 7 })
    const { size = 6 } = query
    return {
      count: size * rand,
      pageCount: size * rand,
      items: webinarFactory.buildList(size),
    }
  },
  submitRequest: async (
    request_: ProductRequest,
  ): Promise<void | PaymentResponse> => {
    throw new Error('Function not implemented.')
  },
  login: async (payload: Creds): Promise<void> => {
    await waitFor(1)
    if (payload.email !== 'admin@test.com') {
      throw new Error('Function not implemented.')
    }
  },
  validate: async (payload: NewPassword): Promise<void> => {
    await waitFor(1)
    if (payload.newPassword !== 'changeme') {
      throw new Error('Function not implemented.')
    }
  },
  requestReset: async (payload: Reset): Promise<void> => {
    await waitFor(1)
    if (payload.email !== 'admin@test.com') {
      throw new Error('Function not implemented.')
    }
  },
  getSuitsSlots: async () => [],
  submitSuitsRequest: async (payload) => ({
    status: 'requested',
    meetingAt: payload.meetingAt,
    hasMeetingLink: false,
  }),
  registerCabinet: async (payload: RegisterCabinet): Promise<void> => {
    if (!payload.email) throw new Error('Function not implemented.')
    await waitFor(1)
  },
  startSuitsCheckout: async (token: string): Promise<string> => {
    await waitFor(1)
    if (!token) throw new Error('Function not implemented.')
    return '/paiement/confirmation'
  },
  resetPasswordWithCode: async (payload: ResetWithCode): Promise<void> => {
    await waitFor(1)
    if (payload.code !== '123456') {
      throw new Error('Function not implemented.')
    }
  },
}
export default MockAPI
