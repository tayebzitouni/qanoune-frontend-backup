import type {
  PaymentCurrency,
  PaymentOption,
  RegistrationForm,
  RegistrationView,
} from '@/api/eventRegistration.api'

import { LibraryItem } from './library'

/*
 * What the page of an event decides, as pure rules.
 *
 * The page of an event is where a visitor registers and, for a paid event, chooses
 * how to pay: in dinars (SATIM) or in euros (Mollie). Which box the aside shows,
 * which way to pay starts selected and what the button says are settled here, so
 * they are tested without a page.
 */

/** The webinar a path names: by its id, or by its slug when it has one. */
export const findEventItem = (
  items: LibraryItem[],
  key: string,
): LibraryItem | null => {
  const wanted = key.trim().toLowerCase()
  if (!wanted) return null
  return (
    items.find(
      (item) =>
        item.kind === 'webinar' &&
        (item.id.toLowerCase() === wanted ||
          (item.slug !== null && item.slug.toLowerCase() === wanted)),
    ) ?? null
  )
}

/**
 * The way to pay that starts selected: the one the payer's country points to if
 * the event can be paid for in it, else the first one it can be paid for in. Null
 * when it cannot be paid for at all (a paid event with no price set).
 */
export const startingCurrency = (
  options: PaymentOption[],
  suggested: PaymentCurrency | null | undefined,
  /** The currency of a registration waiting on its payment, kept as the choice. */
  waitingOn?: string | null,
): PaymentCurrency | null => {
  const available = options.filter((option) => option.available)
  if (!available.length) return null
  const kept = available.find((option) => option.currency === waitingOn)
  if (kept) return kept.currency
  return (
    available.find((option) => option.currency === suggested)?.currency ??
    available[0].currency
  )
}

/** What the registration button says. */
export const submitLabel = (
  paid: boolean,
  option: PaymentOption | null | undefined,
): string => {
  if (!paid) return 'Je m’inscris'
  return option?.label ? `Payer ${option.label} et s’inscrire` : 'Payer'
}

/** How a way to pay is named for the payer, and by whom it is taken. */
export const METHOD_LABELS: Record<
  PaymentCurrency,
  { title: string; note: string }
> = {
  DZD: {
    title: 'Carte CIB / Edahabia',
    note: 'Paiement en dinars, sécurisé par SATIM',
  },
  EUR: {
    title: 'Carte bancaire',
    note: 'Paiement en euros, sécurisé par Mollie',
  },
}

export type AsideState =
  | { kind: 'over' }
  | { kind: 'closed' }
  | { kind: 'full' }
  | { kind: 'loading' }
  | { kind: 'guest' }
  | { kind: 'confirmed'; registration: RegistrationView }
  | { kind: 'refused'; message: string }
  | { kind: 'form'; waiting: RegistrationView | null }

/**
 * Which box the aside of an event shows.
 *
 * An event that is over, closed or full says so before anything else. A visitor who
 * is not signed in is shown the small form (no account to open); a signed-in one
 * sees their confirmed registration, or the form, with a banner when an unpaid
 * registration is still holding their place.
 */
export const asideState = (input: {
  item: Pick<LibraryItem, 'past' | 'isRegistrationOpen' | 'isFull'>
  sessionLoading: boolean
  signedIn: boolean
  form: RegistrationForm | null
  confirmed?: RegistrationView | null
}): AsideState => {
  const { item, form } = input
  if (input.confirmed)
    return { kind: 'confirmed', registration: input.confirmed }
  if (item.past) return { kind: 'over' }
  if (input.sessionLoading) return { kind: 'loading' }
  if (!input.signedIn) {
    if (!item.isRegistrationOpen) return { kind: 'closed' }
    if (item.isFull) return { kind: 'full' }
    return { kind: 'guest' }
  }
  if (!form) return { kind: 'loading' }

  const mine = form.registration
  if (mine && ['confirmed', 'attended'].includes(mine.status)) {
    return { kind: 'confirmed', registration: mine }
  }
  if (!form.decision.ok && form.decision.code !== 'payment_pending') {
    if (form.decision.code === 'closed') return { kind: 'closed' }
    if (form.decision.code === 'full') return { kind: 'full' }
    if (form.decision.code === 'over') return { kind: 'over' }
    return {
      kind: 'refused',
      message: form.decision.message ?? 'Inscription impossible.',
    }
  }
  return {
    kind: 'form',
    waiting: mine && mine.status === 'pending' ? mine : null,
  }
}
