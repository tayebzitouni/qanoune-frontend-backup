import type { AccountSpace, SpaceAppointment } from '@/api/space.api'

/*
 * How the admin reads one client's history: where each consultation stands, how
 * many of the subscription's credits it spent, and what the client is.
 *
 * Pure, over the reading the server already gives (`space/account/:id`).
 */

export type AppointmentBucket = 'upcoming' | 'done' | 'waiting' | 'cancelled'
export type AppointmentFilter = 'all' | AppointmentBucket

const CANCELLED = ['cancelled', 'refunded', 'expired', 'payment_failed']
const WAITING = ['awaiting_slot', 'pending_payment']

/** Where a consultation stands today. */
export const bucketOf = (
  appointment: Pick<SpaceAppointment, 'status' | 'endAt'>,
  now: number = Date.now(),
): AppointmentBucket => {
  if (CANCELLED.includes(appointment.status)) return 'cancelled'
  if (appointment.status === 'completed') return 'done'
  if (WAITING.includes(appointment.status)) return 'waiting'
  // Confirmed: still to come, or over without having been closed.
  return appointment.endAt && new Date(appointment.endAt).getTime() < now
    ? 'done'
    : 'upcoming'
}

export const countByBucket = (
  appointments: Pick<SpaceAppointment, 'status' | 'endAt'>[],
  now: number = Date.now(),
): Record<AppointmentFilter, number> => {
  const counts: Record<AppointmentFilter, number> = {
    all: appointments.length,
    upcoming: 0,
    done: 0,
    waiting: 0,
    cancelled: 0,
  }
  appointments.forEach((appointment) => {
    counts[bucketOf(appointment, now)] += 1
  })
  return counts
}

export const filterAppointments = <
  T extends Pick<SpaceAppointment, 'status' | 'endAt'>,
>(
  appointments: T[],
  filter: AppointmentFilter,
  now: number = Date.now(),
): T[] =>
  filter === 'all'
    ? appointments
    : appointments.filter((item) => bucketOf(item, now) === filter)

/** Which bookings spend a credit (the server's own rule, to LIST what was spent). */
const SPENDING = ['confirmed', 'completed', 'awaiting_slot']

const whenOf = (appointment: SpaceAppointment): number =>
  new Date(appointment.startAt ?? appointment.createdAt).getTime()

/**
 * The consultations that spent the subscription's credits, oldest first: the
 * client's own bookings with the Qanoune team, made since the subscription began.
 * The balance itself comes from the server's `allowance`; this only lists.
 */
export const spentCredits = (space: AccountSpace): SpaceAppointment[] => {
  const since = space.subscription?.startAt
    ? new Date(space.subscription.startAt).getTime()
    : 0
  return space.appointments
    .filter(
      (item) =>
        item.side === 'client' &&
        item.team !== false &&
        SPENDING.includes(item.status) &&
        whenOf(item) >= since,
    )
    .sort((left, right) => whenOf(left) - whenOf(right))
}

export type ClientKindLabel =
  | 'subscribed'
  | 'orientation'
  | 'consultation'
  | 'none'

/** What this client is, from their own history (same order as the list). */
export const clientKindOf = (space: AccountSpace): ClientKindLabel => {
  if (space.subscription) return 'subscribed'
  if (
    space.orientationUnlocked ||
    space.subscriptions.some(
      (item) =>
        item.status === 'succeed' &&
        !item.canceledAt &&
        (item.planName ?? '').includes('orientation'),
    )
  ) {
    return 'orientation'
  }
  if (
    space.payments.some(
      (payment) => payment.kind === 'appointment' && payment.status === 'paid',
    )
  ) {
    return 'consultation'
  }
  return 'none'
}

/** Whole days left until a date; 0 once it has passed, null without a date. */
export const daysLeft = (
  expireAt: string | null | undefined,
  now: number = Date.now(),
): number | null => {
  if (!expireAt) return null
  const end = new Date(expireAt).getTime()
  if (Number.isNaN(end)) return null
  return Math.max(0, Math.ceil((end - now) / (24 * 60 * 60 * 1000)))
}

/** How much of the period has passed, 0 to 100, or null without both dates. */
export const periodElapsed = (
  startAt: string | null | undefined,
  expireAt: string | null | undefined,
  now: number = Date.now(),
): number | null => {
  if (!startAt || !expireAt) return null
  const start = new Date(startAt).getTime()
  const end = new Date(expireAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null
  return Math.min(
    100,
    Math.max(0, Math.round(((now - start) / (end - start)) * 100)),
  )
}
