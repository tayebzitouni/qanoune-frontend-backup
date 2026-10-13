import type { NextApiRequest, NextApiResponse } from 'next'

import { privateApiUrl, publicApiUrl, readSession } from '@/server/session'

/**
 * The signed-in professional's own account — read and update.
 *
 * The account id is derived from the TOKEN, not from the cookie. The cookie
 * carries an account summary for cheap rendering, but that blob is not signed —
 * a determined caller can rewrite `session.accountId` in their own cookie. If
 * this trusted it, a pro could read and overwrite anyone's account, because the
 * account endpoints are keyed by id in the path and the back end does not yet
 * bind them to the caller. So the id is resolved from `/auth/me`, which the
 * back end derives from the JWT — a user only ever holds their own token, so
 * this returns their own account and no one else's.
 *
 * The token is httpOnly, so the page cannot attach it; this route does,
 * server-side — the same reason /api/booking exists.
 */
export const resolveOwnAccountId = async (
  token: string,
): Promise<string | null> => {
  const res = await fetch(`${publicApiUrl()}/auth/me`, {
    headers: { authorization: `Bearer ${token}` },
  })
  if (!res.ok) return null
  const user = (await res.json()) as { account?: { id?: string } }
  return user.account?.id ?? null
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'PUT') {
    res
      .setHeader('Allow', 'GET, PUT')
      .status(405)
      .json({ message: 'Méthode non autorisée' })
    return
  }

  const cookie = readSession(req)
  if (!cookie) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }

  const accountId = await resolveOwnAccountId(cookie.token)
  if (!accountId) {
    res.status(401).json({ message: 'Session invalide' })
    return
  }

  const target = `${privateApiUrl()}/accounts/${accountId}`

  const upstream = await fetch(target, {
    method,
    headers: {
      authorization: `Bearer ${cookie.token}`,
      ...(method === 'PUT' ? { 'content-type': 'application/json' } : {}),
    },
    // The account update endpoint also accepts multipart for file uploads;
    // this JSON path carries the text fields. Document/photo uploads are a
    // separate slice — see the espace-pro profile page.
    body: method === 'PUT' ? JSON.stringify(req.body ?? {}) : undefined,
  })

  const body = await upstream.text()
  res
    .status(upstream.status)
    .setHeader(
      'content-type',
      upstream.headers.get('content-type') ?? 'application/json',
    )
    .send(body)
}
