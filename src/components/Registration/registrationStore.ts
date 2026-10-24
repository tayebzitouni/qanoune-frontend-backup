/*
 * The key to a registration paid for but not yet filled in.
 *
 * Whoever pays has no account yet, so this key is all that ties them to what they
 * paid for. It is kept in the browser so that closing the tab between the payment
 * and the form — or coming back to the confirmation page later — does not lose it.
 * Storage can be blocked or empty; every read and write is allowed to fail.
 */

const KEY = 'qanoune:registration'

export type PendingRegistration = {
  token: string
  /** The plan's stable name (plan-suits…): what the form asks for depends on it. */
  plan: string | null
}

export const rememberRegistration = (entry: PendingRegistration): void => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entry))
  } catch {
    // Without storage the key still travels in the address; only a later return
    // by another route is lost.
  }
}

export const recallRegistration = (): PendingRegistration | null => {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const entry = JSON.parse(raw) as Partial<PendingRegistration>
    if (typeof entry.token !== 'string' || !entry.token) return null
    return {
      token: entry.token,
      plan: typeof entry.plan === 'string' ? entry.plan : null,
    }
  } catch {
    return null
  }
}

export const forgetRegistration = (): void => {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    // Nothing to forget.
  }
}

const COUNTRY_KEY = 'qanoune:registration-country'

/** The country chosen on the payment page: the form after it starts from it. */
export const rememberCheckoutCountry = (country: string): void => {
  try {
    window.localStorage.setItem(COUNTRY_KEY, country)
  } catch {
    // The form simply asks again.
  }
}

export const recallCheckoutCountry = (): string => {
  try {
    return window.localStorage.getItem(COUNTRY_KEY) ?? ''
  } catch {
    return ''
  }
}

/** The address of the form for a registration. */
export const registrationHref = (entry: PendingRegistration): string =>
  `/inscription/profil?token=${encodeURIComponent(entry.token)}${
    entry.plan ? `&plan=${encodeURIComponent(entry.plan)}` : ''
  }`
