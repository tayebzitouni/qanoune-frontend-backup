import type { NextApiRequest, NextApiResponse } from 'next'

import { publicApiUrl } from '@/server/session'

/**
 * Confirms an e-mail address from the link in the message.
 *
 * Needs no session: the link is opened from a mail client, often on another
 * device than the one that signed up. The token in it is good for confirming that
 * one address and nothing else, and the back end checks it.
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

  const token = typeof req.body?.token === 'string' ? req.body.token : ''
  if (!token) {
    res.status(400).json({ message: 'Lien incomplet' })
    return
  }

  const upstream = await fetch(`${publicApiUrl()}/auth/confirm-email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token }),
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
