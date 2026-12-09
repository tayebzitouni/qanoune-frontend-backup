import type { NextApiRequest, NextApiResponse } from 'next'

import { resolveOwnAccountId } from '@/pages/api/account'
import { privateApiUrl, readSession } from '@/server/session'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST').status(405).json({
      message: 'Méthode non autorisée',
    })
    return
  }

  const session = readSession(req)
  if (!session) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }
  const accountId = await resolveOwnAccountId(session.token)
  if (!accountId) {
    res.status(401).json({ message: 'Session invalide' })
    return
  }

  const upstream = await fetch(
    `${privateApiUrl()}/accounts/${accountId}/subscription`,
    {
      method: 'POST',
      headers: {
        authorization: `Bearer ${session.token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        planId: req.body?.planId,
        ...(req.body?.period ? { period: req.body.period } : {}),
        ...(req.body?.payCurrency === 'EUR' || req.body?.payCurrency === 'DZD'
          ? { payCurrency: req.body.payCurrency }
          : {}),
      }),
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
