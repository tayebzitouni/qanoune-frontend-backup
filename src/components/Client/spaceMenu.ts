import type { WhatTheAccountHas } from './spaceSections'

/**
 * The entries of the account menu for a signed-in client.
 *
 * A subscriber has one: their dashboard, which holds everything (messages and
 * consultations are sections of it), so the menu does not repeat them outside.
 *
 * Someone who already bought a consultation has messages and consultations both
 * open: they are combined in one « Messages & consultations » entry (plus the
 * locked offer).
 *
 * Everyone else has three separate features, each on its own page:
 *  - messages: always open, on their own page of Mon espace (an empty page says so);
 *  - consultations: open once a consultation has been bought, and leads to the
 *    history; until then shown closed, and leads to buying one;
 *  - subscription: shown closed, and leads to the subscriptions on offer.
 * There is no « Mon espace » entry: the space is reached through these. The desktop
 * dropdown and the mobile menu both read this one list. Pure, so it is pinned in a
 * test.
 */
export type SpaceMenuKey =
  | 'messages'
  | 'consultations'
  | 'subscription'
  | 'space'

export type SpaceMenuEntry = {
  key: SpaceMenuKey
  href: string
  /** Shown closed: what it opens has not been bought, the entry leads to buying it. */
  locked: boolean
  /** Said when the lock is hovered (and under the entry in the mobile menu). */
  hint?: string
}

export const OFFERS_HREF = '/service#abonnements'
export const CONSULTATION_HREF = '/reservation'
/** The front of the subscription dashboard, which holds every section. */
export const DASHBOARD_HREF = '/mon-espace'
/** The combined space of someone with both messages and consultations. */
export const SPACE_HREF = '/mon-espace'

export const CONSULTATION_LOCK_HINT =
  'Vous devez acheter une consultation pour accéder à votre historique de consultations.'
export const SUBSCRIPTION_LOCK_HINT =
  'Vous devez avoir un abonnement pour accéder au tableau de bord abonnement.'

const MESSAGES_HREF = '/mon-espace?section=messages'

/**
 * Where the avatar / name sends a signed-in client.
 *
 * Never a buy page (offers or reservation). Paid subscription → dashboard;
 * bought consultation → messages & consultations; otherwise messages alone.
 */
export const clientSpaceHomeHref = (have: WhatTheAccountHas | null): string => {
  const subscribed = Boolean(have?.subscription) && !have?.awaitingPayment
  const bought = Boolean(have?.consultation) && !have?.awaitingPayment
  if (subscribed) return DASHBOARD_HREF
  if (bought) return SPACE_HREF
  return MESSAGES_HREF
}

export const clientMenuEntries = (
  have: WhatTheAccountHas | null,
): SpaceMenuEntry[] => {
  // Until the account is known, or while its subscription is unpaid, both are closed.
  const subscribed = Boolean(have?.subscription) && !have?.awaitingPayment
  const bought = Boolean(have?.consultation) && !have?.awaitingPayment

  // A subscriber: everything is inside the dashboard, so that is the only entry.
  if (subscribed) {
    return [{ key: 'subscription', href: DASHBOARD_HREF, locked: false }]
  }

  // Messages are always open; once a consultation is bought, both are open and
  // share one « Messages & consultations » (the locked offer stays beside it).
  if (bought) {
    return [
      { key: 'space', href: SPACE_HREF, locked: false },
      {
        key: 'subscription',
        href: OFFERS_HREF,
        locked: true,
        hint: SUBSCRIPTION_LOCK_HINT,
      },
    ]
  }

  return [
    { key: 'messages', href: MESSAGES_HREF, locked: false },
    {
      key: 'consultations',
      href: CONSULTATION_HREF,
      locked: true,
      hint: CONSULTATION_LOCK_HINT,
    },
    {
      key: 'subscription',
      href: OFFERS_HREF,
      locked: true,
      hint: SUBSCRIPTION_LOCK_HINT,
    },
  ]
}
