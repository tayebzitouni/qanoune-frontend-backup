import type { NextApiRequest, NextApiResponse } from 'next'

import { clearSessionCookie } from '@/server/session'

/**
 * Sign out.
 *
 * Clearing the cookie is the whole of it. The backend has a `logout` handler
 * but never registers a route for it, so there is nothing upstream to call and
 * no server-side revocation to wait on — the token simply stops being sent and
 * expires on its own.
 */
export default function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): void {
  clearSessionCookie(req, res)
  res.status(204).end()
}
