/**
 * The visitor's cookie choices.
 *
 * Stored in the browser only (localStorage), never sent to the server: the
 * choice is about what *this browser* may store and read. Everything that is
 * not strictly necessary starts switched off, and nothing optional runs before
 * the visitor has chosen. The choice is valid for six months, then asked again,
 * and is asked again whenever COOKIE_POLICY_VERSION changes (a new purpose or
 * partner needs a new consent, not the old one stretched over it).
 */

export const COOKIE_STORAGE_KEY = 'qanoune-cookie-consent'
export const COOKIE_POLICY_VERSION = 2
/** Sent on `window` whenever the saved choice changes. */
export const COOKIE_CHANGED_EVENT = 'qanoune:cookie-consent-changed'
/** Sent on `window` to open the preferences panel (footer, cookie policy). */
export const COOKIE_OPEN_EVENT = 'qanoune:cookies'

export const defaultCookiePrefs = {
  necessaire: true as const,
  reseaux: false,
  audience: false,
  publicite: false,
  personnalisation: false,
  geoloc: false,
  scan: false,
}

export type CookiePrefs = typeof defaultCookiePrefs
export type CookiePurposeKey = Exclude<keyof CookiePrefs, 'necessaire'>

export const cookiePurposes: { key: CookiePurposeKey; label: string }[] = [
  { key: 'reseaux', label: 'Fonctionnalités liées aux réseaux sociaux' },
  {
    key: 'audience',
    label: 'Mesure d’audience et statistiques de fréquentation',
  },
  {
    key: 'publicite',
    label: 'Publicité personnalisée et mesure de performance publicitaire',
  },
  {
    key: 'personnalisation',
    label: 'Personnalisation du contenu et des services',
  },
  {
    key: 'geoloc',
    label: 'Utilisation de données de géolocalisation précises',
  },
  {
    key: 'scan',
    label:
      'Analyse des caractéristiques du terminal à des fins d’identification',
  },
]

/** Every optional purpose accepted. */
export const acceptAllPrefs = (): CookiePrefs => {
  const prefs: CookiePrefs = { ...defaultCookiePrefs }
  cookiePurposes.forEach(({ key }) => {
    prefs[key] = true
  })
  return prefs
}

export const createCookieConsent = (prefs: CookiePrefs, now = new Date()) => {
  const expires = new Date(now)
  expires.setUTCMonth(expires.getUTCMonth() + 6)
  return {
    ...prefs,
    necessaire: true,
    version: COOKIE_POLICY_VERSION,
    date: now.toISOString(),
    expiresAt: expires.toISOString(),
  }
}

/**
 * The saved choice, or null when there is none worth honouring: missing,
 * malformed, from an older policy version, dated in the future, or expired.
 * Null means "ask again".
 */
export const parseCookieConsent = (
  raw: string | null,
  now = new Date(),
): CookiePrefs | null => {
  if (!raw) return null
  try {
    const data = JSON.parse(raw)
    if (!data || data.version !== COOKIE_POLICY_VERSION) return null
    if (data.necessaire !== true) return null
    if (typeof data.date !== 'string' || typeof data.expiresAt !== 'string') {
      return null
    }
    const saved = Date.parse(data.date)
    const expires = Date.parse(data.expiresAt)
    if (
      !Number.isFinite(saved) ||
      !Number.isFinite(expires) ||
      saved > now.getTime() ||
      expires <= now.getTime()
    ) {
      return null
    }
    const prefs: CookiePrefs = { ...defaultCookiePrefs }
    for (const { key } of cookiePurposes) {
      if (typeof data[key] !== 'boolean') return null
      prefs[key] = data[key]
    }
    return prefs
  } catch {
    return null
  }
}

/** Read the choice from the browser; null when none or storage is blocked. */
export const loadCookiePrefs = (): CookiePrefs | null => {
  try {
    return parseCookieConsent(window.localStorage.getItem(COOKIE_STORAGE_KEY))
  } catch {
    return null
  }
}

/** Save a choice and tell the rest of the page. Throws if storage is blocked. */
export const saveCookiePrefs = (prefs: CookiePrefs): void => {
  window.localStorage.setItem(
    COOKIE_STORAGE_KEY,
    JSON.stringify(createCookieConsent(prefs)),
  )
  window.dispatchEvent(new CustomEvent(COOKIE_CHANGED_EVENT, { detail: prefs }))
}

/** Open the preferences panel from anywhere (the footer, the policy page). */
export const openCookiePreferences = (): void => {
  window.dispatchEvent(new Event(COOKIE_OPEN_EVENT))
}
