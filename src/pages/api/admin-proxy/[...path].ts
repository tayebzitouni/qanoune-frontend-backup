import type { NextApiRequest, NextApiResponse } from 'next'

import { isTrustedRequest, resolveTarget } from '@/server/adminProxy'
import { privateApiUrl, publicApiUrl, readSession } from '@/server/session'

/**
 * The back-office's bridge to the API.
 *
 * The dashboard holds no token: the session cookie (httpOnly, shared with the
 * site) does, and this route attaches it server-side. Bodies are forwarded
 * untouched — JSON, urlencoded and multipart uploads alike — so the dashboard's
 * article and avatar uploads keep working, and responses come back byte for
 * byte (including document downloads).
 *
 * Reachable routes are an allowlist (see server/adminProxy), and anything that
 * changes state needs the custom header, so this is not a way for another site
 * or a stray script to act with someone's session.
 */
export const config = { api: { bodyParser: false, responseLimit: false } }

/** Above the back end's own upload cap, so its message is the one shown. */
const MAX_BODY_BYTES = 12 * 1024 * 1024

const readBody = (req: NextApiRequest): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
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
  const method = (req.method ?? 'GET').toUpperCase()

  const target = resolveTarget(req.query.path)
  if (!target) {
    res.status(404).json({ message: 'Route inconnue' })
    return
  }

  if (!isTrustedRequest(method, req.headers)) {
    res.status(403).json({ message: 'Requête non autorisée' })
    return
  }

  const cookie = readSession(req)
  if (!cookie) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }

  const hasBody = !['GET', 'HEAD', 'DELETE'].includes(method)
  let body: Buffer | undefined
  if (hasBody) {
    try {
      body = await readBody(req)
    } catch {
      res.status(413).json({ message: 'Fichier trop volumineux' })
      return
    }
  }

  const base = target.base === 'public' ? publicApiUrl() : privateApiUrl()
  const [, search = ''] = (req.url ?? '').split('?')

  const headers: Record<string, string> = {
    authorization: `Bearer ${cookie.token}`,
  }
  const contentType = req.headers['content-type']
  if (hasBody && contentType) headers['content-type'] = contentType

  const upstream = await fetch(
    `${base}/${target.path}${search ? `?${search}` : ''}`,
    { method, headers, body },
  )

  const payload = Buffer.from(await upstream.arrayBuffer())
  res.status(upstream.status)
  ;['content-type', 'content-disposition'].forEach((name) => {
    const value = upstream.headers.get(name)
    if (value) res.setHeader(name, value)
  })
  res.send(payload)
}
