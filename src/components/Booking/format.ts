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
