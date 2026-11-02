/*
 * Who has the Qanoune messaging.
 *
 * It is a benefit of the paid plans: a cabinet on Access Plus or Suits can be
 * written to; an Access cabinet cannot, and no button offers it. The back end
 * refuses a message to an Access cabinet whatever this says, so hiding the button
 * is a courtesy and never the only lock.
 *
 * The annuaire speaks 'access' | 'plus' | 'suits'; the reservation cards (the
 * Lovable model) speak 'standard' | 'acces-plus' | 'suits'.
 */
export const canMessage = (plan?: string | null): boolean =>
  plan === 'plus' || plan === 'suits' || plan === 'acces-plus'

/** Where the message page is, for a cabinet. */
export const messageHref = (professionalId: string): string =>
  `/message/${professionalId}`

/** Where a signed-out visitor goes to open the account they need to write. */
export const clientSignupHref = (returnTo: string): string =>
  `/inscription/client?next=${encodeURIComponent(returnTo)}`
