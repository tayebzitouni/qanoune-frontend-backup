import { CoordinateType } from '@/api/enums/coordinate.type.enum'
import { ProAccount } from '@/api/models/proAccount'
import { SOCIAL_NETWORKS, SocialNetwork } from '@/api/models/socialLinks'
import { joinPhone, splitPhone } from '@/components/Phone/IndicatifPhone'

/*
 * Flattening a professional's account into an editable form, and back.
 *
 * The account arrives nested — coordinates keyed by type, a list of addresses,
 * skills as objects — while the espace-pro form is flat. This is the one place
 * that reconciles the two, kept pure so the rules that matter (which coordinate
 * wins, what "works remotely" means, never silently deactivating) are tested on
 * their own rather than through the page.
 */

export interface ProfileAddress {
  street: string
  zipcode: string
  city: string
  country: string
}

/** The flat shape the form binds to. */
export interface ProfileForm {
  firstName: string
  lastName: string
  sex: string
  profession: string
  description: string
  email: string
  phone: string
  address: ProfileAddress
  /** The pro has no address / works remotely — only the city is meaningful. */
  remote: boolean
  /** Every competence the cabinet has, by display name. */
  skills: string[]
  /** The ones put forward on the annuaire card (3, or 6 on Suits), by display name. */
  featuredSkills: string[]
  /** The languages the cabinet works in, shown on its annuaire card. */
  languages: string[]
  /** Présence digitale: the website and one link per network ('' when empty). */
  website: string
  socialLinks: Record<SocialNetwork, string>
  /** Read-only on this form; shown on the profile card. */
  visitCount: number
  phoneClickCount: number
}

/** Mirrors the back end's UpdateAccountDTO. */
export interface UpdateAccountPayload {
  firstName: string
  lastName: string
  sex: string
  description: string
  profession: string
  isActivated: boolean
  email: string
  phoneNumber: string
  address?: ProfileAddress
  skills: string[]
  /** Sent with the skills: the put-forward ones are always a subset of them. */
  featuredSkills: string[]
  /** Only sent when the Langues card is saved: the rest of the profile leaves them alone. */
  languages?: string[]
  /** Only sent when the Présence digitale card is saved. */
  website?: string
  socialLinks?: Record<string, string>
  cardId?: string
  cardPro?: string
  avatar?: string
  /** Asked for when the cabinet's profile is first completed. */
  acceptsLegalAid?: boolean
}

const EMPTY_ADDRESS: ProfileAddress = {
  street: '',
  zipcode: '',
  city: '',
  country: '',
}

/** The content of the best coordinate of a type: a priority one, else the first. */
const coordinateOf = (account: ProAccount, type: CoordinateType): string => {
  const matches = (account.coordinates ?? []).filter(
    (c) => c.type === type && typeof c.content === 'string',
  )
  const chosen = matches.find((c) => c.priority) ?? matches[0]
  return chosen?.content?.trim() ? chosen.content : ''
}

/** The address to edit: the priority one, else the first on record. */
const primaryAddress = (account: ProAccount): ProfileAddress => {
  const addresses = account.addresses ?? []
  const chosen = addresses.find((a) => a.priority) ?? addresses[0]
  if (!chosen) return { ...EMPTY_ADDRESS }
  return {
    street: chosen.street ?? '',
    // The back end names it `zipcode`; the front model exposes `postCode`.
    zipcode:
      (chosen as { postCode?: string; zipcode?: string }).postCode ??
      (chosen as { zipcode?: string }).zipcode ??
      '',
    city: chosen.city ?? '',
    country: (chosen.country as unknown as string) ?? '',
  }
}

/** The active plan's stable name (`plan-marhaba`, …), or null if unsubscribed. */
export const activePlanName = (
  account: ProAccount,
  now = Date.now(),
): string | null => {
  const active = (account.planSubscriptions ?? [])
    .filter((subscription) => {
      if (
        (subscription.status !== undefined &&
          subscription.status !== 'succeed') ||
        subscription.canceledAt
      ) {
        return false
      }
      if (!subscription.expireAt) return true
      const expiry = new Date(subscription.expireAt).getTime()
      return Number.isFinite(expiry) && expiry >= now
    })
    .sort((left, right) => {
      const leftStart = new Date(left.startAt || 0).getTime()
      const rightStart = new Date(right.startAt || 0).getTime()
      return rightStart - leftStart
    })[0]

  return active?.plan?.name ?? null
}

/**
 * An Access Suits professional whose documents an admin has not yet verified
 * (#139). Such an account can log in and edit its profile, but does not appear
 * in the annuaire — the espace pro tells them their account is under review.
 */
export const isVerificationPending = (account: ProAccount): boolean =>
  activePlanName(account) === 'plan-suits' && !account.isConfirmed

/**
 * Canonicalise the stored sex to the two values the form offers.
 *
 * The column is free text and has been written both ways over the years —
 * 'MALE'/'FEMALE' and 'homme'/'femme'. The select only knows 'homme'/'femme', so
 * a raw 'MALE' would show as blank and read as "no gender". Anything
 * unrecognised is dropped to '' rather than guessed.
 */
export const normalizeSex = (sex?: string | null): string => {
  const v = (sex ?? '').trim().toLowerCase()
  if (v === 'homme' || v === 'male' || v === 'm' || v === 'h') return 'homme'
  if (v === 'femme' || v === 'female' || v === 'f') return 'femme'
  return ''
}

/** The skills' stored names (slugs) put back into the display names the form uses. */
const featuredNames = (account: ProAccount): string[] => {
  const byName = new Map(
    (account.skills ?? []).map((skill) => [
      (skill as { name?: string }).name ?? skill.slug ?? '',
      skill.displayName ?? '',
    ]),
  )
  return (account.featuredSkills ?? [])
    .map((name) => byName.get(name) ?? '')
    .filter(Boolean)
}

const emptyLinks = (): Record<SocialNetwork, string> => {
  const links = {} as Record<SocialNetwork, string>
  SOCIAL_NETWORKS.forEach((network) => {
    links[network] = ''
  })
  return links
}

export const toProfileForm = (account: ProAccount): ProfileForm => {
  const address = primaryAddress(account)

  return {
    firstName: account.firstName ?? '',
    lastName: account.lastName ?? '',
    sex: normalizeSex(account.sex),
    profession: account.profession ?? '',
    description: account.description ?? '',
    email: coordinateOf(account, CoordinateType.EMAIL),
    phone: coordinateOf(account, CoordinateType.PHONE),
    address,
    // "Works remotely" is the state the design's checkbox captures. Derived,
    // because the back end has no flag for it — it just holds a city-only
    // address. Required to be truly city-only (no street, no zipcode, no
    // country): a pro with a partial address must not be read as remote and
    // then have those parts stripped on the next save.
    remote:
      Boolean(address.city) &&
      !address.street &&
      !address.zipcode &&
      !address.country,
    skills: (account.skills ?? [])
      .map((s) => s.displayName ?? '')
      .filter(Boolean),
    featuredSkills: featuredNames(account),
    languages: [...(account.languages ?? [])],
    website: account.website ?? '',
    socialLinks: { ...emptyLinks(), ...(account.socialLinks ?? {}) },
    visitCount: account.visitCount ?? 0,
    phoneClickCount: account.phoneClickCount ?? 0,
  }
}

/**
 * Which parts of the account a save is allowed to touch.
 *
 * The account update is a destructive full-object PUT: on the back end it
 * deletes every address and re-inserts one whenever an address is present, and
 * it wipes the skills and re-adds only what the payload carries. So two rules:
 *
 *  - skills are ALWAYS sent — omitting them deletes them;
 *  - the address is sent ONLY when the section that owns it is being saved, so
 *    that editing "À propos" cannot collapse a pro's addresses as a side effect.
 */
export interface UpdateOptions {
  /** Include the address block. Only the Information section sets this. */
  includeAddress?: boolean
  /** Include the website and social links. Only the Présence digitale card sets this. */
  includeDigital?: boolean
  /** Include the languages. Only the Langues card sets this. */
  includeLanguages?: boolean
}

export const toUpdatePayload = (
  form: ProfileForm,
  account: ProAccount,
  options: UpdateOptions = { includeAddress: true },
): UpdateAccountPayload => {
  const phone = splitPhone(form.phone)
  const payload: UpdateAccountPayload = {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    // Prefer the pro's selection; fall back to the raw stored value rather than
    // sending an empty string. `sex` is required by the DTO, so a blank one
    // 400s every save — and an account whose stored sex is unrecognised (e.g.
    // legacy 'MALE') normalises to '' in the form. Sending the raw value keeps
    // such a save working instead of locking the pro out of every edit.
    sex: form.sex.trim() || account.sex?.trim() || '',
    description: form.description.trim(),
    profession: form.profession.trim(),
    // Carried from the loaded account, never assumed. isActivated is required
    // by the DTO, and defaulting it to false here would deactivate the pro on
    // every save.
    isActivated: account.isActivated ?? true,
    email: form.email.trim(),
    phoneNumber: joinPhone(phone.code, phone.local),
    // Always sent: the back end wipes skills and repopulates from the payload,
    // so an omitted list is a deleted list.
    skills: form.skills.map((s) => s.trim()).filter(Boolean),
    // Always a subset of the skills above; the back end refuses more than the
    // plan allows and drops any that are no longer a competence of the cabinet.
    featuredSkills: form.featuredSkills
      .map((s) => s.trim())
      .filter((name) => form.skills.some((skill) => skill.trim() === name)),
    // Preserved unless the caller replaces them after a new upload.
    ...(account.cardId ? { cardId: account.cardId } : {}),
    ...(account.cardPro ? { cardPro: account.cardPro } : {}),
  }

  if (options.includeLanguages) {
    payload.languages = form.languages
  }

  if (options.includeDigital) {
    payload.website = form.website.trim()
    payload.socialLinks = Object.fromEntries(
      SOCIAL_NETWORKS.map((network) => [
        network,
        (form.socialLinks[network] ?? '').trim(),
      ]),
    )
  }

  if (options.includeAddress) {
    payload.address = form.remote
      ? { street: '', zipcode: '', city: form.address.city.trim(), country: '' }
      : {
          street: form.address.street.trim(),
          zipcode: form.address.zipcode.trim(),
          city: form.address.city.trim(),
          country: form.address.country.trim(),
        }
  }

  return payload
}

export default toProfileForm
