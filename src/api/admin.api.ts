/*
 * The back-office's way to the API.
 *
 * Every call goes through /api/admin-proxy (pages/api/admin-proxy), which
 * attaches the session cookie server-side — nothing here holds a token. A call
 * that changes state carries the custom header the proxy requires, which a
 * cross-site form cannot set.
 */

const PROXY = '/api/admin-proxy'
const ADMIN_HEADER = 'x-qanoune-admin'

export class AdminError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AdminError'
    this.status = status
  }
}

/** The back end answers {message: '{"fr":…}'}, {"fr":…} or a plain string. */
const readableMessage = async (res: Response, fallback: string) => {
  try {
    const body = await res.json()
    if (typeof body?.fr === 'string' && body.fr) return body.fr
    const raw = typeof body === 'string' ? body : body?.message
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw)
        return parsed.fr || parsed.en || fallback
      } catch {
        return raw.length < 240 ? raw : fallback
      }
    }
  } catch {
    // keep the fallback
  }
  return fallback
}

type Params = Record<string, string | number | boolean | null | undefined>

const withQuery = (path: string, params?: Params): string => {
  if (!params) return path
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })
  const text = query.toString()
  return text ? `${path}?${text}` : path
}

const send = async (
  path: string,
  init: RequestInit = {},
  fallback = 'La requête n’a pas pu aboutir.',
): Promise<Response> => {
  const method = (init.method ?? 'GET').toUpperCase()
  const headers: Record<string, string> = {
    ...(method === 'GET' ? {} : { [ADMIN_HEADER]: '1' }),
    ...(init.body && !(init.body instanceof FormData)
      ? { 'content-type': 'application/json' }
      : {}),
  }

  let res: Response
  try {
    res = await fetch(`${PROXY}/${path.replace(/^\/+/, '')}`, {
      credentials: 'same-origin',
      ...init,
      headers: { ...headers, ...(init.headers as Record<string, string>) },
    })
  } catch {
    throw new AdminError(
      'Le serveur ne répond pas. Réessayez dans un instant.',
      0,
    )
  }

  if (!res.ok) {
    // The session cookie lasts a day. A page left open past that still shows the
    // shell, but every call now answers 401: send the person to sign in again
    // instead of leaving them on an empty list and an unexplained error.
    if (
      res.status === 401 &&
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/admin/connexion')
    ) {
      window.location.assign(
        `/admin/connexion?next=${encodeURIComponent(
          window.location.pathname + window.location.search,
        )}`,
      )
    }
    throw new AdminError(await readableMessage(res, fallback), res.status)
  }
  return res
}

const json = async <T>(res: Response): Promise<T> => {
  if (res.status === 204) return undefined as unknown as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export type Listing<T> = { count: number; list: T[] }

export const AdminAPI = {
  get: async <T>(path: string, params?: Params): Promise<T> =>
    json<T>(await send(withQuery(path, params))),

  post: async <T = void>(path: string, body?: unknown): Promise<T> =>
    json<T>(
      await send(path, {
        method: 'POST',
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    ),

  put: async <T = void>(path: string, body?: unknown): Promise<T> =>
    json<T>(
      await send(path, {
        method: 'PUT',
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    ),

  /** A multipart form, for a request that carries a file: the browser sets its own content type. */
  form: async <T = void>(
    path: string,
    data: FormData,
    method: 'POST' | 'PUT' = 'POST',
  ): Promise<T> => json<T>(await send(path, { method, body: data })),

  del: async <T = void>(path: string): Promise<T> =>
    json<T>(await send(path, { method: 'DELETE' })),

  blob: async (path: string): Promise<Blob> =>
    (await send(path, {}, 'Le document n’a pas pu être ouvert.')).blob(),
}

/* --------------------------------- shapes ----------------------------------- */

export type AdminSubscription = {
  id: string
  status: string
  amount: number
  currency: string
  paymentMethod: string
  isRecurring: boolean
  startAt: string | null
  expireAt: string | null
  canceledAt?: string | null
  plan?: { name: string; displayName: string }
  account?: { id: string; firstName: string; lastName: string }
}

export type AdminAccount = {
  id: string
  type: 'PRO' | 'CLIENT' | 'ADMIN'
  firstName: string
  lastName: string
  profession?: string | null
  isConfirmed: boolean
  isActivated: boolean
  createdAt: string
  cardId?: string | null
  cardPro?: string | null
  user?: { email: string } | null
  addresses?: { city?: string | null; country?: string | null }[]
  coordinates?: { type: string; content: string }[]
  planSubscriptions?: AdminSubscription[]
  /**
   * Only on the clients list: what the client bought, read by the server (a
   * subscription running today, E-Orientation, a paid consultation).
   */
  kind?: ClientKind
  profile?: {
    subscribed: boolean
    orientation: boolean
    paidConsultations: number
  }
}

export type ClientKind = 'subscribed' | 'orientation' | 'consultation' | 'none'

/** The clients filter: what the client bought. Empty is everyone. */
export type ClientSegment =
  | ''
  | 'subscribed'
  | 'unsubscribed'
  | 'orientation'
  | 'consultation'

export type ClientSegmentCounts = Record<
  'all' | 'subscribed' | 'unsubscribed' | 'orientation' | 'consultation',
  number
>

export type AdminAppointment = {
  id: string
  status: string
  /** Null while a paid booking is waiting for its slot. */
  startAt: string | null
  /** Minor units (centimes). */
  priceAmount: number
  currency: string
  meetLink: string | null
  subject: string | null
  consultationType?: { name: string }
  clientAccount?: { id: string; firstName: string; lastName: string }
  professionalAccount?: {
    id: string
    firstName: string
    lastName: string
  } | null
}

export type AdminPayment = {
  id: string
  kind: string
  label: string
  gateway: string
  status: string
  amount: number
  currency: string
  orderReference: string
  createdAt: string
  paidAt: string | null
  /** Set when this payment bought a plan: its detail is on the Abonnements page. */
  planSubscriptionId?: string | null
  subscription?: {
    id: string
    status: string
    startAt: string | null
    expireAt: string | null
  } | null
  /** The latest refund request on this payment, if there is one. */
  refund?: {
    id: string
    status: string
    statusLabel: string
    createdAt: string
    refundedAt: string | null
  } | null
  account: {
    id: string
    firstName: string
    lastName: string
    type: string
  } | null
}

export type PaymentsLedger = Listing<AdminPayment> & {
  totals: {
    paid: Record<string, number>
    refunded: Record<string, number>
    byStatus: Record<string, number>
  }
  /** What can be filtered on: the consultation, then every plan that was paid for. */
  services?: { value: string; label: string }[]
}

export type PlatformSummary = {
  appointments: Record<string, number>
  messages: number
  revenue: Record<string, number>
  activeSubscriptions: number
  revenueByMonth: Record<string, Record<string, number>>
  subscriptionsByPlan: {
    planName: string
    name: string
    count: number
    /** Subscribers per currency: dinars (Algeria) and euros (elsewhere). */
    byCurrency?: Record<string, number>
  }[]
  refunds?: { open: number; refunded: Record<string, number> }
  documentsToReview?: number
}

export type AdminMessageReply = {
  id: string
  body: string
  authorRole: 'professional' | 'client'
  authorName: string
  createdAt: string
}

export type AdminMessage = {
  id: string
  reference: string
  subject: string
  body: string
  senderFirstName: string
  senderLastName: string
  senderEmail: string
  createdAt: string
  professionalAccount?: { id: string; firstName: string; lastName: string }
  replies?: AdminMessageReply[]
}

export const accountName = (
  account?: { firstName?: string; lastName?: string } | null,
  fallback = 'Équipe Qanoune',
): string => {
  if (!account) return fallback
  return [account.firstName, account.lastName].filter(Boolean).join(' ') || '—'
}

export const accountContact = (
  account: AdminAccount,
  type: 'email' | 'phone_number',
): string | null =>
  account.coordinates?.find((item) => item.type === type)?.content ??
  (type === 'email' ? account.user?.email ?? null : null)
