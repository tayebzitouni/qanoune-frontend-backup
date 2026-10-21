/**
 * Money and time, formatted once and in one place.
 *
 * Both are easy to get subtly wrong here: prices arrive in minor units, and
 * the issue asks for the timezone to be stated rather than assumed.
 */

/** Where the professionals are. Slots are theirs, so they are shown in it. */
export const PRACTICE_ZONE = 'Africa/Algiers'

/**
 * A price, from MINOR units, in the currency actually charged.
 *
 * No conversion, ever: showing a dinar amount as euros — or the reverse —
 * would misstate what leaves the payer's card.
 */
export const formatPrice = (minorUnits: number, currency: string): string => {
  if (minorUnits === 0) return 'Gratuit'

  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(minorUnits / 100)
  } catch {
    // An unknown currency code should still show a number.
    return `${(minorUnits / 100).toFixed(2)} ${currency}`
  }
}

/**
 * `formatPrice` without the trailing ",00": 2900 EUR -> "29 €", 350000 DZD ->
 * "3 500 DZD". For the places that show a price beside its other-currency twin,
 * where "29,00 € / 3 500,00 DZD" reads as clutter.
 */
export const formatPriceCompact = (
  minorUnits: number,
  currency: string,
): string => {
  if (minorUnits === 0) return 'Gratuit'

  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      minimumFractionDigits: minorUnits % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(minorUnits / 100)
  } catch {
    return `${(minorUnits / 100).toFixed(2)} ${currency}`
  }
}

/** A duration, said the way a person would. */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${rest}` : `${hours} h`
}

const time = (iso: string, zone: string): string =>
  new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: zone,
  }).format(new Date(iso))

/** 09:30 */
export const formatTime = (iso: string, zone = PRACTICE_ZONE): string =>
  time(iso, zone)

/** mercredi 5 août */
export const formatDay = (iso: string, zone = PRACTICE_ZONE): string =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: zone,
  }).format(new Date(iso))

/** mercredi 5 août 2026 à 09:30 */
export const formatDateTime = (iso: string, zone = PRACTICE_ZONE): string =>
  `${new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: zone,
  }).format(new Date(iso))} à ${time(iso, zone)}`

/** The visitor's own zone, or the practice's if the browser will not say. */
export const browserZone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || PRACTICE_ZONE
  } catch {
    return PRACTICE_ZONE
  }
}

/**
 * Whether a slot reads differently on the visitor's clock.
 *
 * Comparing zone names is not enough — Europe/Paris and Africa/Algiers are
 * different names that often show the same hour. What matters is whether the
 * displayed time actually differs, because that is the only case worth
 * cluttering the page over.
 */
export const showsDifferentTime = (iso: string, zone: string): boolean =>
  time(iso, zone) !== time(iso, PRACTICE_ZONE)

/** Group slots by their day in the practice's zone. */
export const groupByDay = <T extends { start: string }>(
  slots: T[],
): { day: string; label: string; slots: T[] }[] => {
  const days = new Map<string, { day: string; label: string; slots: T[] }>()

  slots.forEach((slot) => {
    // en-CA gives YYYY-MM-DD, which sorts correctly as a string.
    const day = new Intl.DateTimeFormat('en-CA', {
      timeZone: PRACTICE_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(slot.start))

    if (!days.has(day)) {
      days.set(day, { day, label: formatDay(slot.start), slots: [] })
    }
    days.get(day)!.slots.push(slot)
  })

  // Array.from rather than spread: the build targets es5, where iterating a
  // Map needs downlevelIteration.
  return Array.from(days.values()).sort((a, b) => a.day.localeCompare(b.day))
}

/** mm:ss, floored at zero. */
export const formatCountdown = (msRemaining: number): string => {
  const total = Math.max(0, Math.floor(msRemaining / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/**
 * How far ahead a slot can be booked.
 *
 * Sixty days, which is what Google's own appointment schedules default to and
 * about as far as a consultation is worth pencilling in. Two limits fall out
 * of it and must agree: which days the calendar offers, and how far the month
 * arrows will travel. The back end enforces the same number, so a hand-made
 * request cannot book into next year.
 */
export const BOOKING_HORIZON_DAYS = 60

const DAY_MS = 24 * 60 * 60 * 1000

/** YYYY-MM-DD for an instant, as the practice's calendar sees it. */
export const practiceDayKey = (value: string | Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: PRACTICE_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(typeof value === 'string' ? new Date(value) : value)

/** Today, as a day key in the practice's zone. */
export const todayKey = (now: Date = new Date()): string => practiceDayKey(now)

/** The last day that may be booked. */
export const horizonKey = (now: Date = new Date()): string =>
  practiceDayKey(new Date(now.getTime() + BOOKING_HORIZON_DAYS * DAY_MS))

/** 'août 2026', for the calendar heading. */
export const formatMonth = (year: number, month: number): string =>
  new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(
    new Date(Date.UTC(year, month, 1)),
  )

/** A day key's day-of-month, without re-parsing as a date. */
export const dayOfMonth = (key: string): number => Number(key.slice(8, 10))

export interface CalendarCell {
  key: string
  inMonth: boolean
}

/**
 * Six weeks of day keys covering a month, Sunday first.
 *
 * Always six rows so the grid does not jump height between months, and built
 * from UTC arithmetic on plain dates rather than from instants — a calendar
 * square is a date, not a moment, and treating it as one is how off-by-one
 * days creep in around midnight.
 */
export const monthGrid = (year: number, month: number): CalendarCell[][] => {
  const first = new Date(Date.UTC(year, month, 1))
  const start = new Date(first)
  start.setUTCDate(1 - first.getUTCDay())

  const weeks: CalendarCell[][] = []
  const cursor = new Date(start)

  for (let w = 0; w < 6; w += 1) {
    const week: CalendarCell[] = []
    for (let d = 0; d < 7; d += 1) {
      week.push({
        key: cursor.toISOString().slice(0, 10),
        inMonth: cursor.getUTCMonth() === month,
      })
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    weeks.push(week)
  }

  return weeks
}

/**
 * The Monday of the week containing a day key.
 *
 * Weeks are shown Monday to Saturday, so the strip needs its own anchor rather
 * than the Sunday-first one `monthGrid` uses. Computed on a plain UTC date: a
 * calendar square is a date, not a moment, and treating it as one is how
 * off-by-one days appear around midnight.
 */
export const mondayOfWeek = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number)
  const cursor = new Date(Date.UTC(y, m - 1, d))
  // getUTCDay: 0 = Sunday, so Sunday belongs to the week that began six days
  // earlier rather than the one starting the next day.
  const shift = (cursor.getUTCDay() + 6) % 7
  cursor.setUTCDate(cursor.getUTCDate() - shift)
  return cursor.toISOString().slice(0, 10)
}

/** How many days a week strip shows: Monday through Saturday. */
export const WEEK_STRIP_DAYS = 6

/** Day keys for the strip of days shown beside the calendar. */
export const dayStrip = (fromKey: string, length: number): string[] => {
  const [y, m, d] = fromKey.split('-').map(Number)
  const cursor = new Date(Date.UTC(y, m - 1, d))

  return Array.from({ length }, () => {
    const key = cursor.toISOString().slice(0, 10)
    cursor.setUTCDate(cursor.getUTCDate() + 1)
    return key
  })
}

/** 'jeu.' — the column heading for a day. */
export const weekdayShort = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** Whether a day key falls inside the bookable window. */
export const isBookableDay = (key: string, now: Date = new Date()): boolean =>
  key >= todayKey(now) && key <= horizonKey(now)
