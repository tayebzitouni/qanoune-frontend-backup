/*
 * Who has the Qanoune messaging.
 *
 * Access (the free trial), Access Plus and Suits can all be written to, so the
 * card shows the button. A cabinet the directory does not label has none.
 *
 * The annuaire speaks 'access' | 'plus' | 'suits'; the reservation cards (the
 * Lovable model) speak 'standard' | 'acces-plus' | 'suits'.
 */
export const canMessage = (plan?: string | null): boolean =>
  plan === 'access' ||
  plan === 'standard' ||
  plan === 'plus' ||
  plan === 'suits' ||
  plan === 'acces-plus'

/** Where the message page is, for a cabinet. */
export const messageHref = (professionalId: string): string =>
  `/message/${professionalId}`

/** Where a signed-out visitor goes to open the account they need to write. */
export const clientSignupHref = (returnTo: string): string =>
  `/inscription/client?next=${encodeURIComponent(returnTo)}`
