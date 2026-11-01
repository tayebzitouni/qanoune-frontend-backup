import client from '@/axios'

import { proxied } from './booking.api'

/**
 * The legal pages.
 *
 * Reading one needs no account (the public API, server-rendered so the text is
 * in the HTML). What the signed-in person still has to approve, and approving
 * it, go through the session proxy.
 */

export type LegalDocument = {
  slug: string
  title: string
  /** Sanitised HTML written in the back-office editor. */
  content: string
  version: number
  publishedAt: string
  requiresAcceptance: boolean
  audience: 'ALL' | 'PRO'
}

export type LegalListing = {
  slug: string
  title: string
  version: number
  publishedAt: string
  requiresAcceptance: boolean
}

export type PendingLegal = {
  slug: string
  title: string
  version: number
  publishedAt: string
  path: string
}

/** Fired on `window` once the person approved a document. */
export const LEGAL_ACCEPTED_EVENT = 'qanoune:legal-accepted'

const LegalAPI = {
  get: async (slug: string): Promise<LegalDocument> => {
    const res = await client.get(`/legal/${encodeURIComponent(slug)}`)
    return res.data
  },

  list: async (): Promise<LegalListing[]> => {
    const res = await client.get('/legal')
    return res.data
  },

  pending: async (): Promise<PendingLegal[]> =>
    (await proxied('legal/pending')) as PendingLegal[],

  accept: async (slug: string): Promise<void> => {
    await proxied('legal/accept', {
      method: 'POST',
      body: JSON.stringify({ slug }),
    })
    window.dispatchEvent(new Event(LEGAL_ACCEPTED_EVENT))
  },
}

export default LegalAPI
