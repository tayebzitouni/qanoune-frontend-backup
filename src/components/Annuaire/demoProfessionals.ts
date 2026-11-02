import Countries from '@/api/enums/country.enum'
import Specialities from '@/api/enums/specialities.enum'
import { Address } from '@/api/models/address'
import { ListResponse } from '@/api/models/filters'
import { Listing } from '@/api/models/listing'
import { Skill } from '@/api/models/skill'
import { SocialLinks } from '@/api/models/socialLinks'
import { DEFAULT_PAGE_SIZE } from '@/utils'

/*
 * Demonstration professionals for the annuaire, front end only.
 *
 * The Qanoune Connect design shows a populated directory; a staging database
 * that deliberately holds no personal data would show an empty one. These twelve
 * profiles are fictional (the first four mirror the design's own samples) and
 * live in the bundle, so no professional's real data is needed to preview the
 * page.
 *
 * It is opt-in and off everywhere by default: it only runs when the build sets
 * NEXT_PUBLIC_DEMO_PROFESSIONALS=true (the staging installer does; the
 * production build never does) AND the API returned nothing at all, so real
 * listings always win. Skills use the real slugs from the backend's profession
 * list, so the Compétence filter works on them exactly as on real data.
 *
 * Demo ids start with "demo-": the profile and message pages recognise them,
 * and the message form refuses to send, so nothing here ever reaches a backend.
 */

export const isDemoMode = (): boolean =>
  process.env.NEXT_PUBLIC_DEMO_PROFESSIONALS === 'true'

export const isDemoId = (id?: string): boolean =>
  Boolean(id?.startsWith('demo-'))

const skill = (slug: string, displayName: string): Skill => ({
  id: `demo-skill-${slug}`,
  slug,
  displayName,
})

const SKILLS = {
  famille: skill('droit-de-la-famille', 'Droit de la Famille/Statut personnel'),
  commercial: skill('droit-commercial', 'Droit commercial'),
  civil: skill('droit-civil', 'Droit civil'),
  societes: skill('droit-des-societes', 'Droit des sociétés'),
  penal: skill('droit-penal', 'Droit pénal'),
  social: skill('droit-social', 'Droit Social'),
  contrats: skill('droit-des-contrats', 'Droit des contrats'),
  immobilier: skill(
    'droit-immobilier-et-des-successions',
    'Droit immobilier/successions',
  ),
  etrangers: skill(
    'droit-des-etrangers-et-de-la-nationalite',
    'Droit des étrangers et de la nationalité',
  ),
  expert: skill('expert-comptable', 'Expert-comptable'),
  commissaire: skill('commissaire-au-compte', 'Commissaire aux comptes'),
}

const place = (city: string, country: string): Address => ({
  street: '',
  city,
  country: country as unknown as Countries,
})

type Seed = {
  slug: string
  firstName: string
  lastName: string
  speciality: Specialities
  isConfirmed: boolean
  city: string
  country: string
  description: string
  skills: Skill[]
  languages: string[]
  /** Like the API: the phone, the website and the social links only reach the public on Suits. */
  plan?: 'access' | 'plus' | 'suits'
  phone?: string
  website?: string
  social?: SocialLinks
}

const SEEDS: Seed[] = [
  {
    slug: 'nabil-sahoui',
    firstName: 'Nabil',
    lastName: 'Sahoui',
    speciality: Specialities.AVOCAT,
    isConfirmed: true,
    city: 'Alger',
    country: 'Algérie',
    description:
      'Avocat au barreau d’Alger, accompagne entreprises et particuliers en droit des affaires et droit du travail.',
    skills: [SKILLS.commercial, SKILLS.social, SKILLS.contrats],
    languages: ['Français', 'Arabe'],
    plan: 'suits',
    phone: '+213 550 12 34 56',
    website: 'https://www.sahoui-avocats.example',
    social: {
      linkedin: 'https://www.linkedin.com/in/demo-sahoui',
      facebook: 'https://www.facebook.com/demo.sahoui',
    },
  },
  {
    slug: 'wassim-jouini',
    firstName: 'Wassim',
    lastName: 'Jouini',
    speciality: Specialities.NOTAIRE,
    isConfirmed: true,
    city: 'Tunis',
    country: 'Tunisie',
    description:
      'Notaire à Tunis : actes de famille, successions et opérations immobilières.',
    skills: [],
    languages: ['Français', 'Arabe'],
  },
  {
    slug: 'elhamd-oualid',
    firstName: 'Elhamd',
    lastName: 'Oualid',
    speciality: Specialities.AVOCAT,
    isConfirmed: true,
    city: 'Marrakech',
    country: 'Maroc',
    description:
      'Avocat à Marrakech, spécialiste des successions et du droit immobilier pour la diaspora.',
    skills: [SKILLS.immobilier, SKILLS.famille, SKILLS.civil],
    languages: ['Français', 'Arabe', 'Anglais'],
    plan: 'plus',
    phone: '+212 661 00 22 33',
    social: { linkedin: 'https://www.linkedin.com/in/demo-oualid' },
  },
  {
    slug: 'anissa-boudjellal',
    firstName: 'Anissa',
    lastName: 'Boudjellal',
    speciality: Specialities.AVOCAT,
    isConfirmed: true,
    city: 'Oran',
    country: 'Algérie',
    description:
      'Avocate à Oran, intervient en droit civil, droit de la famille et droit pénal.',
    skills: [SKILLS.civil, SKILLS.famille, SKILLS.penal],
    languages: ['Français', 'Arabe', 'Amazigh'],
    plan: 'access',
    // An Access cabinet: no phone, no website on the public side; links stay public.
    phone: '+213 770 00 11 22',
    social: { instagram: 'https://www.instagram.com/demo.boudjellal' },
  },
  {
    slug: 'camille-lefevre',
    firstName: 'Camille',
    lastName: 'Lefèvre',
    speciality: Specialities.AVOCAT,
    isConfirmed: true,
    city: 'Paris',
    country: 'France',
    description:
      'Avocate à Paris, droit des étrangers et droit de la famille, dossiers franco-maghrébins.',
    skills: [SKILLS.etrangers, SKILLS.famille],
    languages: ['Français', 'Anglais'],
    plan: 'plus',
    phone: '+33 6 12 34 56 78',
    website: 'https://www.lefevre-avocats.example',
  },
  {
    slug: 'lucas-peeters',
    firstName: 'Lucas',
    lastName: 'Peeters',
    speciality: Specialities.AVOCAT,
    isConfirmed: true,
    city: 'Bruxelles',
    country: 'Belgique',
    description:
      'Avocat à Bruxelles : droit des sociétés, contrats commerciaux et création d’entreprise.',
    skills: [SKILLS.societes, SKILLS.contrats, SKILLS.commercial],
    languages: ['Français', 'Anglais'],
  },
  {
    slug: 'sophie-dubois',
    firstName: 'Sophie',
    lastName: 'Dubois',
    speciality: Specialities.NOTAIRE,
    isConfirmed: false,
    city: 'Liège',
    country: 'Belgique',
    description:
      'Notaire à Liège : successions, donations et actes immobiliers.',
    skills: [],
    languages: ['Français'],
  },
  {
    slug: 'mehdi-trabelsi',
    firstName: 'Mehdi',
    lastName: 'Trabelsi',
    speciality: Specialities.AVOCAT,
    isConfirmed: false,
    city: 'Sfax',
    country: 'Tunisie',
    description: 'Avocat à Sfax, droit social et droit des sociétés.',
    skills: [SKILLS.social, SKILLS.societes],
    languages: ['Français', 'Arabe'],
  },
  {
    slug: 'yacine-merabet',
    firstName: 'Yacine',
    lastName: 'Merabet',
    speciality: Specialities.HUISSIER,
    isConfirmed: false,
    city: 'Alger',
    country: 'Algérie',
    description:
      'Huissier de justice à Alger : constats, significations et recouvrement.',
    skills: [],
    languages: ['Français', 'Arabe'],
  },
  {
    slug: 'karim-haddad',
    firstName: 'Karim',
    lastName: 'Haddad',
    speciality: Specialities.COMPTABLE,
    isConfirmed: true,
    city: 'Alger',
    country: 'Algérie',
    description:
      'Expert-comptable à Alger, accompagnement des TPE-PME et des start-ups.',
    skills: [SKILLS.expert],
    languages: ['Français', 'Arabe'],
  },
  {
    slug: 'salma-bennani',
    firstName: 'Salma',
    lastName: 'Bennani',
    speciality: Specialities.COMPTABLE,
    isConfirmed: true,
    city: 'Casablanca',
    country: 'Maroc',
    description:
      'Commissaire aux comptes et expert-comptable à Casablanca, audit et conformité.',
    skills: [SKILLS.expert, SKILLS.commissaire],
    languages: ['Français', 'Arabe', 'Anglais'],
  },
  {
    slug: 'thomas-martin',
    firstName: 'Thomas',
    lastName: 'Martin',
    speciality: Specialities.COMPTABLE,
    isConfirmed: true,
    city: 'Lyon',
    country: 'France',
    description:
      'Expert-comptable à Lyon, gestion, fiscalité et accompagnement des indépendants.',
    skills: [SKILLS.expert],
    languages: ['Français', 'Anglais'],
  },
]

const DAY_MS = 24 * 60 * 60 * 1000
// Keep preview data identical on the server and in the browser. Using
// `Date.now()` here caused the Annuaire to hydrate with different text.
const DEMO_LAST_LOGIN_BASE = Date.UTC(2026, 9, 13, 8, 0, 0)

export const DEMO_PROFESSIONALS: Listing[] = SEEDS.map((s, index) => ({
  id: `demo-${s.slug}`,
  firstName: s.firstName,
  lastName: s.lastName,
  email: '',
  // What the API would send: every contact detail (phone, website, social links)
  // for Suits only; the others are reached through the messaging.
  phoneNumber: s.plan === 'suits' ? s.phone ?? '' : '',
  plan: s.plan ?? 'access',
  website: s.plan === 'suits' ? s.website : undefined,
  socialLinks: s.plan === 'suits' ? s.social : undefined,
  speciality: s.speciality,
  description: s.description,
  isConfirmed: s.isConfirmed,
  addresses: [place(s.city, s.country)],
  skills: s.skills,
  languages: s.languages,
  yearsExperience: 5 + ((index * 3) % 17),
  lastLoginAt: new Date(
    DEMO_LAST_LOGIN_BASE - (index % 5) * DAY_MS,
  ).toISOString(),
}))

export const findDemo = (id: string): Listing | undefined =>
  DEMO_PROFESSIONALS.find((p) => p.id === id)

/** Lower-case and strip accents so "liege" finds "Liège". */
const fold = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export type DemoQuery = {
  speciality?: string
  skill?: string
  country?: string
  city?: string
  search?: string
  page?: string | number
  size?: string | number
}

/**
 * The same filters the real directory applies, run over the demo set: profession,
 * skill, country, city and the free-text box, then one page of the result.
 */
export const searchDemo = (query: DemoQuery = {}): ListResponse<Listing> => {
  const size = Number(query.size) || DEFAULT_PAGE_SIZE
  const page = Math.max(Number(query.page) || 1, 1)

  // Every word of the search must be found, in any order: "Patient Tayeb" and
  // "Tayeb Patient" find the same cabinet, like the real directory.
  const terms = query.search
    ? fold(query.search)
        .split(/[\s,;]+/)
        .filter(Boolean)
    : []

  const matches = DEMO_PROFESSIONALS.filter((p) => {
    const address = p.addresses?.[0]
    if (query.speciality && fold(p.speciality) !== fold(query.speciality)) {
      return false
    }
    if (
      query.skill &&
      !p.skills?.some((s) => fold(s.slug ?? '') === fold(query.skill))
    ) {
      return false
    }
    if (
      query.country &&
      fold(String(address?.country)) !== fold(query.country)
    ) {
      return false
    }
    if (query.city && fold(address?.city ?? '') !== fold(query.city)) {
      return false
    }
    if (terms.length) {
      const haystack = fold(
        [
          p.firstName,
          p.lastName,
          p.speciality,
          address?.city,
          address?.country,
          ...(p.skills ?? []).map((s) => s.displayName),
        ].join(' '),
      )
      if (!terms.every((word) => haystack.includes(word))) return false
    }
    return true
  })

  return {
    items: matches.slice((page - 1) * size, page * size),
    count: matches.length,
    pageCount: matches.length / size,
  }
}
