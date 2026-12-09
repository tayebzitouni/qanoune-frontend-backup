import type { NextApiRequest, NextApiResponse } from 'next'

import { clearSessionCookie, publicApiUrl, readSession } from '@/server/session'

/**
 * The visitor started buying a subscription, never paid, and came back to do
 * something else (book a consultation): the unpaid sign-up is cancelled on the back
 * end — the account and the address typed are released — and the session ends, so
 * the site treats them as nobody.
 *
 * Only an unpaid client sign-up is ever removed (the back end checks it); for any
 * other session this does nothing and the session stays.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ message: 'Méthode non autorisée' })
    return
  }

  const cookie = readSession(req)
  if (!cookie || !cookie.session.registrationPending) {
    res.status(200).json({ removed: false })
    return
  }

  try {
    const upstream = await fetch(`${publicApiUrl()}/auth/abandon-unpaid`, {
      method: 'POST',
      headers: { authorization: `Bearer ${cookie.token}` },
    })
    const body = upstream.ok
      ? ((await upstream.json()) as { removed?: boolean })
      : {}
    if (body.removed) {
      clearSessionCookie(req, res)
      res.status(200).json({ removed: true })
      return
    }
  } catch {
    // The session is left as it was.
  }
  res.status(200).json({ removed: false })
}
