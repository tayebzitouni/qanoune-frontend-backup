/*
 * Country flag assets, shared by the migrated Qanoune Connect designs.
 *
 * The export fetched flags from flagcdn.com; these are the local assets in
 * public/img/flags, so nothing costs a third-party request. There is no
 * Mauritania asset, hence the world.png fallback.
 */

const FLAGS: Record<string, string> = {
  Algérie: '/img/flags/DZA.png',
  Tunisie: '/img/flags/TUN.png',
  Maroc: '/img/flags/MAR.png',
  France: '/img/flags/FRA.png',
}

export const FLAG_FALLBACK = '/img/flags/world.png'

export const flagSrc = (pays: string) => FLAGS[pays] || FLAG_FALLBACK
