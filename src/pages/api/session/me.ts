import type { NextApiRequest, NextApiResponse } from 'next'

import { readSession } from '@/server/session'

/** The signed-in visitor, or 204 when there is nobody. */
export default function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): void {
  const cookie = readSession(req)

  if (!cookie) {
    // Not an error: browsing signed out is the normal case.
    res.status(204).end()
    return
  }

  res.status(200).json({ session: cookie.session })
}
