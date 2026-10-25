/*
 * The guides search form and the address it keeps its answers in.
 *
 * What was typed (`name`), the country and the category live in the address, so a
 * search can be shared, reloaded and paged. "Tout" (`ALL`) and an empty field mean
 * no filter, and a filter that is not asked for is not in the address at all.
 */

export const SEARCH_KEYS = ['name', 'country', 'category'] as const

export type SearchValues = Record<(typeof SEARCH_KEYS)[number], string>

type Query = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) ?? ''

/** What the form shows for the address it is on. */
export const searchValuesFromQuery = (query: Query): SearchValues => ({
  name: first(query.name),
  country: first(query.country),
  category: first(query.category),
})

/**
 * The address a submitted form leads to: the other parts of the address kept, the
 * three filters set or removed, and the list back on its first page.
 */
export const nextSearchQuery = (
  current: Query,
  values: Partial<SearchValues>,
): Query => {
  const next: Query = { ...current, page: '1' }
  SEARCH_KEYS.forEach((key) => {
    const value = (values[key] ?? '').trim()
    if (!value || value === 'ALL') delete next[key]
    else next[key] = value
  })
  return next
}

/** Whether the address carries any of the three filters. */
export const hasActiveFilters = (query: Query): boolean =>
  SEARCH_KEYS.some((key) => {
    const value = first(query[key]).trim()
    return value !== '' && value !== 'ALL'
  })

/** The address with the three filters taken off, back on the first page. */
export const clearedSearchQuery = (current: Query): Query => {
  const next: Query = { ...current }
  SEARCH_KEYS.forEach((key) => delete next[key])
  delete next.page
  return next
}

/**
 * Whether the values on screen differ from what the address already answers, so
 * that choosing the same thing twice does not load the list again.
 */
export const differsFromQuery = (
  query: Query,
  values: Partial<SearchValues>,
): boolean => {
  const shown = searchValuesFromQuery(query)
  return SEARCH_KEYS.some((key) => {
    const wanted = (values[key] ?? '').trim()
    const normal = wanted === 'ALL' ? '' : wanted
    return normal !== shown[key].trim()
  })
}
