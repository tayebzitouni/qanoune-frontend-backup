/*
 * A cabinet's request for the Suits plan, as the cabinet sees it.
 *
 * Every call goes through the booking proxy, which attaches the session token the
 * page cannot read; the account is the one on the session, never one named here.
 */

export type SuitsStatus =
  | 'requested'
  | 'meeting_done'
  | 'accepted'
  | 'payment_sent'
  | 'paid'
  | 'refused'

export type SuitsApplication = {
  id: string
  status: SuitsStatus
  /** The meeting, as an instant. */
  meetingAt: string | null
  meetingLink: string | null
  meetingSyncStatus?: string | null
  answers: Record<string, unknown>
  /** Known once the team agreed a price: amount in major units. */
  amount: number | null
  currency: string | null
  termDays: number | null
  /** Where to pay, only while the team's payment link is live. */
  payUrl: string | null
  createdAt: string
}

export class SuitsError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'SuitsError'
    this.status = status
  }
}

const messageFrom = async (
  res: Response,
  fallback: string,
): Promise<string> => {
  try {
    const data = await res.json()
    const raw =
      typeof data === 'string'
        ? data
        : (data as { message?: string; fr?: string }).message
    if (!raw) return (data as { fr?: string }).fr || fallback
    try {
      const parsed = JSON.parse(raw)
      return parsed.fr || parsed.message || fallback
    } catch {
      return raw.length < 300 ? raw : fallback
    }
  } catch {
    return fallback
  }
}

const call = async <T>(
  method: 'GET' | 'POST' | 'PUT',
  path: string,
  body?: unknown,
  fallback = 'Une erreur s’est produite. Réessayez dans un instant.',
): Promise<T> => {
  const res = await fetch(`/api/booking/${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok)
    throw new SuitsError(await messageFrom(res, fallback), res.status)
  return (await res.json()) as T
}

const SuitsAPI = {
  /** The team's free meeting slots, as instants. */
  slots: async (): Promise<string[]> =>
    (await call<{ slots: string[] }>('GET', 'suits/slots')).slots,

  /** The cabinet's own request, or null when it has not made one. */
  mine: async (): Promise<SuitsApplication | null> =>
    (await call<{ application: SuitsApplication | null }>('GET', 'suits/mine'))
      .application,

  /** Books (or moves) the meeting; this is what puts the request before the team. */
  book: async (input: {
    meetingAt: string
    answers: Record<string, unknown>
  }): Promise<SuitsApplication> =>
    (
      await call<{ application: SuitsApplication }>(
        'POST',
        'suits/mine',
        input,
        'Le rendez-vous n’a pas pu être réservé.',
      )
    ).application,

  /** Completes what the cabinet says about itself, until the team decides. */
  complete: async (
    answers: Record<string, unknown>,
  ): Promise<SuitsApplication> =>
    (
      await call<{ application: SuitsApplication }>(
        'PUT',
        'suits/mine',
        { answers },
        'Votre demande n’a pas pu être enregistrée.',
      )
    ).application,
}

export default SuitsAPI
