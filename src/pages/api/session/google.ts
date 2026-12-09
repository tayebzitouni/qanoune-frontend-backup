import type { NextApiRequest, NextApiResponse } from 'next'

import { toSession } from '@/api/models/session'
import { publicApiUrl, setSessionCookie } from '@/server/session'

/**
 * "Continuer avec Google": the ID token Google gave the page is checked by the back
 * end, which signs in the account of that (verified) address or opens a client
 * account for it.
 *
 * Same contract as /api/session/login: the token goes into the httpOnly cookie and
 * only the account summary goes back to the page.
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

  const { credential, intendedPlan, createIfMissing, rejectExisting } =
    req.body ?? {}
  if (typeof credential !== 'string' || !credential) {
    res.status(400).json({ message: 'Connexion Google incomplète' })
    return
  }

  const upstream = await fetch(`${publicApiUrl()}/auth/google`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      credential,
      ...(typeof intendedPlan === 'string' ? { intendedPlan } : {}),
      ...(createIfMissing === false ? { createIfMissing: false } : {}),
      ...(rejectExisting === true ? { rejectExisting: true } : {}),
    }),
  })

  if (!upstream.ok) {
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
