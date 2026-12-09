import { AccountSpace } from '@/api/space.api'

/**
 * What a client has, and so which sections "Mon espace" shows.
 *
 * The space shows only what the account has: its messages, its consultation(s), its
 * subscription, its events. A section the person has no use for is not greyed out
 * and does not sell an upgrade: it is simply not there. Pure, so it is pinned in a
 * test.
 */
export type ClientSectionKey =
  | 'overview'
  | 'appointments'
  | 'calendar'
  | 'events'
  | 'payments'
  | 'messages'
  | 'plans'
  | 'notifications'
  | 'profile'
  | 'book'

export interface WhatTheAccountHas {
  subscription: boolean
  consultation: boolean
  messages: boolean
  events: boolean
  orientation: boolean
  payments: boolean
  /** The subscription was started and is not paid: nothing opens until it is. */
  awaitingPayment: boolean
}

type Reading = Pick<
  AccountSpace,
  'subscription' | 'appointments' | 'payments' | 'orientationUnlocked'
> & {
  counts?: { messages: number; events: number }
  awaitingPayment?: boolean
}

/**
 * Statuses of a consultation that was bought: paid and waiting for its time, booked,
 * done, or bought and then cancelled/refunded (it stays in the history). A booking
 * still waiting for its payment, expired or whose payment failed was not bought.
 */
const PURCHASED_STATUSES = [
  'awaiting_slot',
  'confirmed',
  'completed',
  'cancelled',
  'refunded',
]

export const isPurchasedConsultation = (status: string): boolean =>
  PURCHASED_STATUSES.includes(status)

export const whatTheAccountHas = (
  space: Reading | null | undefined,
): WhatTheAccountHas => ({
  subscription: Boolean(space?.subscription),
  consultation: (space?.appointments ?? []).some(
    (item) => item.side === 'client' && isPurchasedConsultation(item.status),
  ),
  messages: (space?.counts?.messages ?? 0) > 0,
  events: (space?.counts?.events ?? 0) > 0,
  orientation: Boolean(space?.orientationUnlocked),
  payments: (space?.payments?.length ?? 0) > 0,
  awaitingPayment: space?.awaitingPayment === true,
})

/**
 * The sections of the space, in the order the menu shows them.
 *
 * Messages are always there (an empty page says so). Consultations only once one
 * has been bought (the menu entry is locked until then, and leads to buying one);
 * the rest only when the account has something in it.
 */
export const availableSectionKeys = (
  have: WhatTheAccountHas,
): ClientSectionKey[] => {
  // An unpaid subscription opens no section at all.
  if (have.awaitingPayment) return []
  const keys: ClientSectionKey[] = []
  // The overview is the front of the subscription dashboard: not of a bought
  // consultation, which has its own page.
  if (have.subscription || have.orientation) keys.push('overview')
  // A subscriber's dashboard always offers the consultations its plan includes.
  if (have.consultation || have.subscription) keys.push('appointments')
  if (have.subscription || have.consultation) keys.push('calendar')
  if (have.events) keys.push('events')
  if (have.subscription || have.payments) keys.push('payments')
  keys.push('messages')
  if (have.subscription || have.orientation) keys.push('plans')
  keys.push('notifications', 'profile', 'book')
  return keys
}

/**
 * The three separate features of Mon espace. Opening one shows only that one:
 * messages are a page of their own, consultations are a page of their own, and the
 * rest (overview, calendar, payments, offer, profile…) is the subscription dashboard.
 */
export type SpaceFeature = 'messages' | 'consultations' | 'subscription'

export const featureOf = (section: ClientSectionKey): SpaceFeature => {
  if (section === 'messages') return 'messages'
  if (section === 'appointments' || section === 'book') return 'consultations'
  return 'subscription'
}

/**
 * What the sidebar lists while a feature is open.
 *
 * A subscriber has one space, their dashboard: it holds every section, messages and
 * consultations included, and they are never shown apart. For everyone else the
 * three features stay separate — messages and consultations list only themselves —
 * unless the person has both, which `combined` puts together in one space.
 */
export const navKeysFor = (
  feature: SpaceFeature,
  available: ClientSectionKey[],
  subscriber = false,
  combined = false,
): ClientSectionKey[] => {
  if (subscriber) return available.filter((k) => k !== 'book')
  // Whoever has messages or consultations also has their profile (their details,
  // country and city included, editable) next to them.
  const own = (keys: ClientSectionKey[]) =>
    available.filter((k) => keys.includes(k) || k === 'profile')
  // Bought consultation: messages and consultations share one space.
  if (combined && (feature === 'messages' || feature === 'consultations')) {
    return own(['appointments', 'messages'])
  }
  if (feature === 'messages') return own(['messages'])
  if (feature === 'consultations') {
    return available.includes('appointments') ? own(['appointments']) : []
  }
  // The profile (or notifications) of someone with no dashboard: their own features.
  if (!available.includes('overview')) return own(['appointments', 'messages'])
  return available.filter(
    (k) => k !== 'messages' && k !== 'appointments' && k !== 'book',
  )
}

/** Where a client lands when they did not ask for a particular section. */
export const defaultSectionKey = (
  have: WhatTheAccountHas,
  available: ClientSectionKey[],
): ClientSectionKey => {
  if (available.includes('overview')) return 'overview'
  if (have.messages) return 'messages'
  if (have.consultation) return 'appointments'
  return 'messages'
}
