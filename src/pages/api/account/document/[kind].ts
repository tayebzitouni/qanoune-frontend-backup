import type { NextApiRequest, NextApiResponse } from 'next'

import { resolveOwnAccountId } from '@/pages/api/account'
import { privateApiUrl, readSession } from '@/server/session'

/**
 * A cabinet sends one verification document — identity or professional card.
 *
 * The page cannot attach the httpOnly token, so this route does. The account id
 * comes from the token (never from the request), and the multipart body is
 * forwarded untouched: parsing it here would mean buffering and re-encoding a
 * scan for nothing, and the back end already validates type and size.
 */
export const config = { api: { bodyParser: false } }

const KINDS = new Set(['identity', 'professional'])

/** A little over the back end's own cap, so its message is the one shown. */
const MAX_BYTES = 12 * 1024 * 1024

const readBody = (req: NextApiRequest): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BYTES) {
        reject(new Error('too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  if ((req.method ?? 'GET').toUpperCase() !== 'POST') {
    res
      .setHeader('Allow', 'POST')
      .status(405)
      .json({ message: 'Méthode non autorisée' })
    return
  }

  const kind = Array.isArray(req.query.kind)
    ? req.query.kind[0]
    : req.query.kind
  if (!kind || !KINDS.has(kind)) {
    res.status(404).json({ message: 'Document inconnu' })
    return
  }

  const cookie = readSession(req)
  if (!cookie) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }

  const contentType = req.headers['content-type'] ?? ''
  if (!contentType.startsWith('multipart/form-data')) {
    res.status(400).json({ message: 'Fichier attendu' })
    return
  }

  const accountId = await resolveOwnAccountId(cookie.token)
  if (!accountId) {
    res.status(401).json({ message: 'Session invalide' })
    return
  }

  let body: Buffer
  try {
    body = await readBody(req)
  } catch {
    res.status(413).json({ message: 'Fichier trop volumineux' })
    return
  }

  const upstream = await fetch(
    `${privateApiUrl()}/accounts/${accountId}/document/${kind}`,
    {
      method: 'POST',
      headers: {
        authorization: `Bearer ${cookie.token}`,
        'content-type': contentType,
      },
      body,
    },
  )

  const text = await upstream.text()
  res
    .status(upstream.status)
    .setHeader(
      'content-type',
      upstream.headers.get('content-type') ?? 'application/json',
    )
    .send(text)
}
