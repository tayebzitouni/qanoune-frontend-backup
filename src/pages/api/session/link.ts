import type { NextApiRequest, NextApiResponse } from 'next'

import { toSession } from '@/api/models/session'
import { publicApiUrl, setSessionCookie } from '@/server/session'

/**
 * Sign in with the one-time link of an e-mail.
 *
 * Same contract as /api/session/login: the token goes into the httpOnly cookie
 * and only the account summary goes back to the page. The link itself is checked,
 * and used up, by the back end.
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

  const { userId, token } = req.body ?? {}
  if (!userId || !token) {
    res.status(400).json({ message: 'Lien incomplet' })
    return
  }

  const upstream = await fetch(`${publicApiUrl()}/auth/sign-in-link`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ userId, token }),
  })

  if (!upstream.ok) {
    res
      .status(upstream.status)
      .setHeader('content-type', 'application/json')
      .send(await upstream.text())
    return
  }

  const { user, token: sessionToken } = (await upstream.json()) as {
    user?: unknown
    token?: string
  }
  const session = toSession(user)
  if (!sessionToken || !session) {
    res.status(502).json({ message: 'Réponse inattendue du serveur' })
    return
  }

  setSessionCookie(req, res, { token: sessionToken, session })
  res.status(200).json({ session })
}
