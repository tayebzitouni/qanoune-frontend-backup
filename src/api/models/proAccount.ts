import { Address } from './address'
import { UUID } from './common'
import { Coordinate } from './coordinate'
import { Skill } from './skill'
import { SocialLinks } from './socialLinks'
import { Upload } from './upload'

/**
 * The signed-in professional's own account, as their dashboard needs it.
 *
 * A deliberately fuller shape than `Listing`: the public directory card trims
 * away the counters, the subscription and the identity documents, but the pro's
 * own espace shows all of them. This is the raw `GET /accounts/:id` payload
 * narrowed to what the dashboard reads and edits — nothing the pro is not
 * allowed to see about themselves, which is everything on their own record.
 */
export interface ProAccountPlanSubscription {
  id?: UUID
  status?: string
  amount?: number
  currency?: string
  startAt?: string | null
  expireAt?: string | null
  canceledAt?: string | null
  plan?: {
    id?: UUID
    name?: string
    displayName?: string
    price?: number
  }
}

export interface ProAccount {
  id: UUID
  firstName: string
  lastName: string
  /** 'homme' | 'femme' on the wire; free-form tolerated. */
  sex?: string | null
  profession?: string | null
  description?: string | null

  /** The cabinet's website and social links (Présence digitale). */
  website?: string | null
  socialLinks?: SocialLinks | null
  /** The languages the cabinet works in, shown on its annuaire card. */
  languages?: string[] | null
  /** Names (slugs) of the competences put forward in the annuaire. */
  featuredSkills?: string[] | null

  /** Phone and e-mail live here, by `type`. */
  coordinates?: Coordinate[]
  addresses?: Address[]
  skills?: Skill[]

  avatar?: Upload | null
  avatarUrl?: string | null
  /** Identity + professional cards. Ids on the account, files via Upload. */
  cardId?: UUID | null
  card?: Upload | null
  cardPro?: UUID | null
  proCard?: Upload | null

  /** Vanity counters shown on the profile card. */
  visitCount?: number
  phoneClickCount?: number

  /** First entry's plan is the active one, as the old profile view read it. */
  planSubscriptions?: ProAccountPlanSubscription[]

  isActivated?: boolean
  isConfirmed?: boolean
}

export default ProAccount
