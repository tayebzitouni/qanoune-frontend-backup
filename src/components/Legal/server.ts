import type { GetServerSideProps } from 'next'

import LegalAPI, { LegalDocument } from '@/api/legal.api'

import type { LegalSlug } from './links'

export type LegalPageProps = { doc: LegalDocument | null }

/**
 * `getServerSideProps` of one legal page: the current text, read on the server
 * so it is in the HTML (search engines, no flash of an empty page) and an
 * edit in the back office shows up on the next request. If the text cannot be
 * read the page says so — it never serves an old copy pretending to be current.
 */
export const legalServerProps =
  (slug: LegalSlug): GetServerSideProps<LegalPageProps> =>
  async ({ res }) => {
    try {
      const doc = await LegalAPI.get(slug)
      // An edit must be visible on the next request, so nothing caches it.
      res.setHeader('Cache-Control', 'no-store')
      return { props: { doc } }
    } catch {
      res.statusCode = 503
      return { props: { doc: null } }
    }
  }
