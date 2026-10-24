import type { NextApiRequest, NextApiResponse } from 'next'

import { publicApiUrl, readSession } from '@/server/session'

/**
 * The signed-in person's e-mail confirmation.
 *
 *  - POST: send the confirmation message to their address (again, if need be).
 *  - GET: has the address been confirmed yet? The sign-up screen asks this while
 *    it waits for them to click the link, and moves on by itself once it is.
 *
 * The token is httpOnly, so the page cannot attach it; this route does. Neither
 * call names an account: the back end reads it from the token.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'POST') {
    res
      .setHeader('Allow', 'GET, POST')
      .status(405)
      .json({ message: 'Méthode non autorisée' })
    return
  }

  const cookie = readSession(req)
  if (!cookie) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }

  const upstream = await fetch(
    `${publicApiUrl()}/auth/${
      method === 'POST' ? 'resendVerificationEmail' : 'email-status'
    }`,
    {
      method: method === 'POST' ? 'PUT' : 'GET',
      headers: { authorization: `Bearer ${cookie.token}` },
    },
  )

  const body = await upstream.text()
  res
    .status(upstream.status)
    .setHeader(
      'content-type',
      upstream.headers.get('content-type') ?? 'application/json',
    )
    .send(body)
}
