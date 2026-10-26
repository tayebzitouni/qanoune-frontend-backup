import type { NextApiRequest, NextApiResponse } from 'next'

import { publicApiUrl, readSession } from '@/server/session'

/**
 * Confirms the signed-in person's e-mail address from the six-digit code in the
 * message — the alternative to clicking its link.
 *
 * The token is httpOnly, so the page cannot attach it; this route does. The code
 * is checked, counted and limited by the back end; nothing is decided here.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res
      .setHeader('Allow', 'POST')
      .status(405)
      .json({ message: 'Méthode non autorisée' })
    return
  }

  const cookie = readSession(req)
  if (!cookie) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }

  const code = typeof req.body?.code === 'string' ? req.body.code : ''
  if (!code) {
    res.status(400).json({ message: 'Saisissez le code reçu par e-mail.' })
    return
  }

  const upstream = await fetch(`${publicApiUrl()}/auth/verify-email-code`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${cookie.token}`,
    },
    body: JSON.stringify({ code }),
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
