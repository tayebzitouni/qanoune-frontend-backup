import { AccountSpace } from '@/api/space.api'

/**
 * Where "Réserver une consultation" leads a client.
 *
 * A client whose subscription still covers consultations books INSIDE their
 * space — the need, then the time, then the confirmation — and is never sent
 * back to the public site. Anyone else keeps the public funnel (which asks for a
 * payment or an offer first).
 */
export const BOOK_PATH = '/mon-espace?section=book'

/** An active subscription with at least one consultation left. */
export const canBookInSpace = (
  space: Pick<AccountSpace, 'subscription' | 'allowance'> | null | undefined,
): boolean =>
  Boolean(space?.subscription) && (space?.allowance?.remaining ?? 0) > 0

export const bookHref = (
  space: Pick<AccountSpace, 'subscription' | 'allowance'> | null | undefined,
): string =>
  canBookInSpace(space) ? BOOK_PATH : '/reservation?offer=subscription'

/** Where a booking that still has no time continues, inside the space. */
export const resumeBookingHref = (token: string): string =>
  `${BOOK_PATH}&annulation=${encodeURIComponent(token)}`
