import { SpaceAppointment } from '@/api/space.api'

/*
 * The client calendar, as plain functions.
 *
 * It draws the same appointments the list does — one source, the back end's
 * reading of the space — so a booking, a change or a cancellation shows up in
 * both at once. Days are the visitor's own local days, which is how the dates and
 * times beside them are already written in the space.
 */

/** A booking that is over, whatever way it ended. */
export const INACTIVE_STATUSES = [
  'cancelled',
  'expired',
  'payment_failed',
  'refunded',
]

export const isInactive = (status: string): boolean =>
  INACTIVE_STATUSES.includes(status)

export const startOf = (item: SpaceAppointment): Date | null =>
  item.startAt ? new Date(item.startAt) : null

const endTime = (item: SpaceAppointment): number =>
  item.endAt
    ? new Date(item.endAt).getTime()
    : item.startAt
      ? new Date(item.startAt).getTime()
      : Infinity

/** "2026-11-03": a local day as a key. */
export const dayKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`

/**
 * The day an instant falls on in the zone the appointment is held in
 * ("2026-11-03"). The browser's own day when there is no zone or it is unknown.
 */
export const dayKeyIn = (date: Date, timezone?: string | null): string => {
  if (timezone) {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(date)
    } catch {
      // An unknown zone: fall through to the browser's day.
    }
  }
  return dayKey(date)
}

export type CalendarDay = {
  date: Date
  key: string
  inMonth: boolean
}

/**
 * The weeks to draw for a month, Monday first, each of seven days. The first and
 * last weeks carry the neighbouring months' days so every row is full.
 */
export const monthWeeks = (year: number, month: number): CalendarDay[][] => {
  const first = new Date(year, month, 1)
  // getDay(): 0 = Sunday. Monday-first: Monday is 0, Sunday is 6.
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const total = Math.ceil((lead + daysInMonth) / 7) * 7

  const days: CalendarDay[] = Array.from({ length: total }, (_, index) => {
    const date = new Date(year, month, 1 - lead + index)
    return { date, key: dayKey(date), inMonth: date.getMonth() === month }
  })

  return Array.from({ length: total / 7 }, (_, week) =>
    days.slice(week * 7, week * 7 + 7),
  )
}

/** The appointments that have a time, by the day they start in their own zone, earliest first. */
export const groupByDay = (
  items: SpaceAppointment[],
): Map<string, SpaceAppointment[]> => {
  const groups = new Map<string, SpaceAppointment[]>()
  items.forEach((item) => {
    const start = startOf(item)
    if (!start) return
    const key = dayKeyIn(start, item.timezone)
    groups.set(key, [...(groups.get(key) ?? []), item])
  })
  groups.forEach((list) =>
    list.sort(
      (left, right) =>
        (startOf(left) as Date).getTime() - (startOf(right) as Date).getTime(),
    ),
  )
  return groups
}

/** Still to come, and still on: the next ones, soonest first. */
export const upcoming = (
  items: SpaceAppointment[],
  now: Date = new Date(),
): SpaceAppointment[] =>
  items
    .filter(
      (item) =>
        item.startAt &&
        !isInactive(item.status) &&
        endTime(item) >= now.getTime(),
    )
    .sort(
      (left, right) =>
        (startOf(left) as Date).getTime() - (startOf(right) as Date).getTime(),
    )

/**
 * Over, most recent first — and the cancelled ones whenever they were due, as what
 * they were: a booking cancelled for next week is no longer "to come", and it
 * must not vanish from the list either.
 */
export const past = (
  items: SpaceAppointment[],
  now: Date = new Date(),
): SpaceAppointment[] =>
  items
    .filter(
      (item) =>
        item.startAt &&
        (endTime(item) < now.getTime() || isInactive(item.status)),
    )
    .sort(
      (left, right) =>
        (startOf(right) as Date).getTime() - (startOf(left) as Date).getTime(),
    )

/** Paid, with no time chosen yet: they have no day, so the grid cannot show them. */
export const toSchedule = (items: SpaceAppointment[]): SpaceAppointment[] =>
  items.filter((item) => !item.startAt && item.status === 'awaiting_slot')

/** The month before or after, as a year and a zero-based month. */
export const shiftMonth = (
  year: number,
  month: number,
  by: number,
): { year: number; month: number } => {
  const moved = new Date(year, month + by, 1)
  return { year: moved.getFullYear(), month: moved.getMonth() }
}

export const monthTitle = (year: number, month: number): string => {
  const title = new Date(year, month, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })
  return title.charAt(0).toUpperCase() + title.slice(1)
}

/** What colour a booking's mark takes, by what it is. */
export type Mark = 'confirmed' | 'completed' | 'pending' | 'off'

export const markOf = (status: string): Mark => {
  if (status === 'confirmed') return 'confirmed'
  if (status === 'completed') return 'completed'
  if (isInactive(status)) return 'off'
  return 'pending'
}
