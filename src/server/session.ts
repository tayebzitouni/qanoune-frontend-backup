import type { IncomingMessage, ServerResponse } from 'http'

import type { Session } from '@/api/models/session'

/**
 * The public site's session.
 *
 * Until now qanoune.com held no session at all: signing in fetched a token and
 * immediately sent the browser to my.qanoune.com, so the public site kept
 * nothing. Booking needs a signed-in visitor to stay here, come back from the
 * payment gateway, and read their own appointments.
 *
 * The cookie is httpOnly, so page scripts cannot read the token. The
 * consequence is deliberate: the browser cannot call the API directly with it,
 * and authenticated calls go through the proxy in `pages/api/booking`, which
 * attaches the token server-side.
 *
 * The cookie carries the account summary next to the token so that rendering
 * the header costs no round trip. Only the token is ever trusted: every
 * booking action re-derives who the caller is from it, backend-side. A forged
 * summary could put a wrong name on the screen and nothing more.
 */

export const SESSION_COOKIE = 'qanoune_session'

/** Matches the backend's own JWT lifetime; the cookie should not outlive it. */
const MAX_AGE_SECONDS = 60 * 60 * 24
const ADMIN_MAX_AGE_SECONDS = 60 * 60 * 8

export interface SessionCookie {
  token: string
  session: Session
}

const isSecureRequest = (req: IncomingMessage): boolean => {
  const proto = req.headers['x-forwarded-proto']
  if (typeof proto === 'string') return proto.split(',')[0] === 'https'
  // Local development over plain http, where a Secure cookie would be dropped.
  return process.env.NODE_ENV === 'production'
}

const serialize = (value: string, maxAge: number, secure: boolean): string =>
  [
    `${SESSION_COOKIE}=${value}`,
    'Path=/',
    'HttpOnly',
    // Lax rather than Strict: the payer returns from the SATIM domain by
    // top-level redirect, and Strict would withhold the cookie on that hop —
    // the visitor would land on the confirmation page logged out.
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
    secure ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ')

const encode = (payload: SessionCookie): string =>
  Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')

const decode = (raw: string): SessionCookie | null => {
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    if (!parsed?.token || !parsed?.session?.accountId) return null
    return parsed as SessionCookie
  } catch {
    // A malformed cookie is treated as no session rather than an error: it is
    // what an old or truncated cookie looks like.
    return null
  }
}

export const setSessionCookie = (
  req: IncomingMessage,
  res: ServerResponse,
  payload: SessionCookie,
): void => {
  const privileged = ['ADMIN', 'TEAM'].includes(payload.session.accountType)
  const maxAge = privileged ? ADMIN_MAX_AGE_SECONDS : MAX_AGE_SECONDS
  res.setHeader(
    'Set-Cookie',
    serialize(encode(payload), maxAge, isSecureRequest(req)),
  )
}

export const clearSessionCookie = (
  req: IncomingMessage,
  res: ServerResponse,
): void => {
  res.setHeader('Set-Cookie', serialize('', 0, isSecureRequest(req)))
}

/**
 * Read the session off a request.
 *
 * Hand-parsed rather than pulling in a cookie library for one header.
 */
export const readSession = (req: IncomingMessage): SessionCookie | null => {
  const header = req.headers.cookie
  if (!header) return null

  const match = header
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))

  const value = match?.slice(SESSION_COOKIE.length + 1)
  return value ? decode(value) : null
}

/**
 * Where the backend lives as seen from the Next server.
 *
 * Server-side calls take the internal Docker address when there is one, the
 * same rule `src/axios.js` follows in getServerSideProps.
 *
 * Both configured URLs already carry the `/public/api/v1` prefix — that is why
 * `legacy.api.ts` can post to a bare `/accounts/client`. Authenticated routes
 * live under `/api/v1` instead, so the prefix is stripped back off and the
 * wanted one appended. Written to cope with a value that has no prefix at all,
 * since nothing guarantees one.
 */
const backendRoot = (): string => {
  const configured =
    process.env.INTERNAL_BACKEND_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    ''
  return configured.replace(/\/+$/, '').replace(/\/(public\/)?api\/v1$/, '')
}

/** Base for routes that need no token. */
export const publicApiUrl = (): string => `${backendRoot()}/public/api/v1`

/** Base for routes behind checkAuthToken. */
export const privateApiUrl = (): string => `${backendRoot()}/api/v1`
