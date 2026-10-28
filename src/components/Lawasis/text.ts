/** Lower-cases and strips accents, so a search matches "conformite" to "Conformité". */
export const fold = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** What a search box does to a list: the text must contain what was typed. */
export const matchesText = (text: string, query: string): boolean => {
  const needle = fold(query.trim())
  return !needle || fold(text).includes(needle)
}
