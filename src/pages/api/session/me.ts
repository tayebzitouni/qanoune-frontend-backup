import type { NextApiRequest, NextApiResponse } from 'next'

import { publicApiUrl, readSession, setSessionCookie } from '@/server/session'

/**
 * The signed-in visitor, or 204 when there is nobody.
 *
 * A sign-up still waiting for its e-mail code, or an account whose offer is still
 * unpaid, is asked about again here: the code can be accepted somewhere else (the
 * link opened on a phone) and the payment lands while the page is elsewhere, and the
 * cookie must not keep saying "unconfirmed" or "unpaid" once they have.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  const cookie = readSession(req)

  if (!cookie) {
    // Not an error: browsing signed out is the normal case.
    res.status(204).end()
    return
  }

  if (
    cookie.session.pendingConfirmation ||
    cookie.session.registrationPending
  ) {
    try {
      const upstream = await fetch(`${publicApiUrl()}/auth/email-status`, {
        headers: { authorization: `Bearer ${cookie.token}` },
      })
      if (upstream.ok) {
        const status = (await upstream.json()) as {
          confirmed?: boolean
          registrationPending?: boolean
        }
        const session = {
          ...cookie.session,
          pendingConfirmation: status.confirmed
            ? false
            : cookie.session.pendingConfirmation,
          registrationPending: status.registrationPending === true,
        }
        if (
          session.pendingConfirmation !== cookie.session.pendingConfirmation ||
          session.registrationPending !== cookie.session.registrationPending
        ) {
          setSessionCookie(req, res, { token: cookie.token, session })
          res.status(200).json({ session })
          return
        }
      }
    } catch {
      // The cookie's own reading stands.
    }
  }

  res.status(200).json({ session: cookie.session })
}
