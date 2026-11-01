import type { GetServerSideProps } from 'next'

import LegalAPI, { LegalDocument } from '@/api/legal.api'

import { isCoreLegal, legalHref } from './links'

export type LegalPageProps = {
  doc: LegalDocument | null
  /** The documents the team added, for the strip under the text. */
  others?: { href: string; label: string }[]
}

/**
 * `getServerSideProps` of one legal page: the current text, read on the server
 * so it is in the HTML (search engines, no flash of an empty page) and an
 * edit in the back office shows up on the next request. If the text cannot be
 * read the page says so — it never serves an old copy pretending to be current.
 */
export const legalServerProps =
  (slug: string): GetServerSideProps<LegalPageProps> =>
  async ({ res }) => {
    try {
      const [doc, listing] = await Promise.all([
        LegalAPI.get(slug),
        LegalAPI.list().catch(() => []),
      ])
      // An edit must be visible on the next request, so nothing caches it.
      res.setHeader('Cache-Control', 'no-store')
      return { props: { doc, others: othersOf(listing) } }
    } catch {
      res.statusCode = 503
      return { props: { doc: null } }
    }
  }

const othersOf = (
  listing: { slug: string; title: string }[],
): { href: string; label: string }[] =>
  listing
    .filter((item) => !isCoreLegal(item.slug))
    .map((item) => ({ href: legalHref(item.slug), label: item.title }))

/** `/legal/[slug]`: a document the team added. An unknown address is a 404. */
export const customLegalServerProps: GetServerSideProps<
  LegalPageProps
> = async ({ res, params }) => {
  const slug = String(params?.slug ?? '')
  if (isCoreLegal(slug)) {
    return { redirect: { destination: legalHref(slug), permanent: false } }
  }
  try {
    const [doc, listing] = await Promise.all([
      LegalAPI.get(slug),
      LegalAPI.list().catch(() => []),
    ])
    res.setHeader('Cache-Control', 'no-store')
    return { props: { doc, others: othersOf(listing) } }
  } catch (error) {
    const status = (error as { response?: { status?: number } })?.response
      ?.status
    if (status === 404) return { notFound: true }
    res.statusCode = 503
    return { props: { doc: null } }
  }
}
