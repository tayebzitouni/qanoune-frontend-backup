import type { NextApiRequest, NextApiResponse } from 'next'

import { toSession } from '@/api/models/session'
import { publicApiUrl, setSessionCookie } from '@/server/session'

/**
 * Sign in and keep the session here.
 *
 * The token goes straight into an httpOnly cookie and is never returned to the
 * page, so a script on the site cannot read it. Only the account summary goes
 * back to the browser.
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

  const { email, password } = req.body ?? {}
  if (!email || !password) {
    res.status(400).json({ message: 'Email et mot de passe requis' })
    return
  }

  const upstream = await fetch(`${publicApiUrl()}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!upstream.ok) {
    // Pass the refusal through as-is rather than inventing one: the backend
    // distinguishes bad credentials from an unconfirmed account.
    res
      .status(upstream.status)
      .setHeader('content-type', 'application/json')
      .send(await upstream.text())
    return
  }

  const { user, token } = (await upstream.json()) as {
    user?: unknown
    token?: string
  }
  const session = toSession(user)

  if (!token || !session) {
    res.status(502).json({ message: 'Réponse inattendue du serveur' })
    return
  }

  setSessionCookie(req, res, { token, session })
  res.status(200).json({ session })
}
