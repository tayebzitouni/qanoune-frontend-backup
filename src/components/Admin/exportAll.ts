import { Listing } from '@/api/admin.api'

/**
 * Every row of a list the admin is looking at, page by page, for an export.
 *
 * The screens show a page at a time; an export is the whole filtered list. It
 * stops after `maxPages` so a runaway filter cannot hold the browser for
 * minutes, and says nothing about it: 50 pages of 100 is far more than the
 * back-office has today.
 */
export const fetchAllPages = async <T>(
  load: (page: number, limit: number) => Promise<Listing<T>>,
  maxPages = 50,
  limit = 100,
): Promise<T[]> => {
  const rows: T[] = []
  for (let page = 0; page < maxPages; page += 1) {
    // eslint-disable-next-line no-await-in-loop
    const batch = await load(page, limit)
    rows.push(...batch.list)
    if (rows.length >= batch.count || !batch.list.length) break
  }
  return rows
}
