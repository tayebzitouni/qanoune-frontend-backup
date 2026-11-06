/**
 * The languages a cabinet can say it works in, for its annuaire card.
 *
 * A fixed list, the same as the back end's (LANGUAGE_OPTIONS): the card reads the
 * same everywhere and a language is never spelled four ways. Keep the two lists in
 * step.
 */
export const LANGUAGE_OPTIONS = [
  'Arabe',
  'Français',
  'Anglais',
  'Tamazight',
  'Espagnol',
  'Allemand',
  'Italien',
  'Portugais',
  'Néerlandais',
  'Turc',
  'Russe',
  'Chinois',
] as const

/** No more than this many are kept. */
export const MAX_LANGUAGES = 8

/**
 * How many appear on the annuaire card. The cabinet may choose more; the rest
 * are on the professional's page.
 */
export const CARD_LANGUAGES = 3

/** The languages printed on the card, in the order they were chosen. */
export const languagesOnCard = (list: string[]): string[] =>
  list.slice(0, CARD_LANGUAGES)

/** One language added or taken off a list, never past the most that are kept. */
export const toggleLanguage = (list: string[], language: string): string[] => {
  if (list.includes(language)) return list.filter((item) => item !== language)
  return list.length >= MAX_LANGUAGES ? list : [...list, language]
}
