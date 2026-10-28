/*
 * Country flag assets, shared by the migrated Qanoune Connect designs.
 *
 * The export fetched flags from flagcdn.com; these are the local assets in
 * public/img/flags, so nothing costs a third-party request.
 *
 * Two kinds of input have to resolve, because two kinds of caller exist:
 *
 *  - ISO-3 codes ('DZA', 'TUN'), which is what the API stores on an address and
 *    what the flag files are named after. components/UI/CountryFlag relied on
 *    that directly, upper-casing straight into the filename.
 *  - French names ('Algérie', 'Tunisie'), used by the static content on
 *    /service and /reservation, where the copy came from the export.
 *
 * Anything unrecognised falls back to world.png rather than a broken image —
 * there is no Mauritania asset, for one.
 */

const BY_CODE: Record<string, string> = {
  DZA: '/img/flags/DZA.png',
  TUN: '/img/flags/TUN.png',
  MAR: '/img/flags/MAR.png',
  FRA: '/img/flags/FRA.png',
  BEL: '/img/flags/BEL.png',
}

/** French names, as the migrated static copy writes them. */
const BY_NAME: Record<string, string> = {
  algérie: BY_CODE.DZA,
  algerie: BY_CODE.DZA,
  tunisie: BY_CODE.TUN,
  maroc: BY_CODE.MAR,
  france: BY_CODE.FRA,
  belgique: BY_CODE.BEL,
}

const NAME_BY_CODE: Record<string, string> = {
  DZA: 'Algérie',
  TUN: 'Tunisie',
  MAR: 'Maroc',
  FRA: 'France',
  BEL: 'Belgique',
}

/** "DZA" -> "Algérie"; a value that is not a known code is returned as it is. */
export const countryName = (country: string): string =>
  NAME_BY_CODE[country.trim().toUpperCase()] ?? country

export const FLAG_FALLBACK = '/img/flags/world.png'

export const flagSrc = (country: string): string => {
  if (!country) return FLAG_FALLBACK

  const raw = country.trim()
  return (
    BY_CODE[raw.toUpperCase()] ?? BY_NAME[raw.toLowerCase()] ?? FLAG_FALLBACK
  )
}
