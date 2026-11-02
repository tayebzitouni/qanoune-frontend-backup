/**
 * Rules for the back-office proxy (`pages/api/admin-proxy`).
 *
 * The admin dashboard used to keep a bearer token in localStorage, readable by
 * any script that ran on its page. Behind this proxy the token stays in the
 * httpOnly session cookie (the same one the site uses, so signing in on one
 * signs in on the other) and the dashboard calls the API through here.
 *
 * Pure so the two decisions that matter — which backend routes are reachable,
 * and whether a state-changing request is trusted — are pinned by tests.
 */

/**
 * The first path segment of every backend route the dashboard uses. Anything
 * else is a 404: the proxy is the dashboard's bridge, not a general way to call
 * the API with a visitor's token.
 */
const PRIVATE_ROOTS = new Set([
  'accounts',
  'addresses',
  'appointments',
  'articles',
  'audit',
  'campaigns',
  'catalogue',
  'categories',
  'comments',
  'coordinates',
  'documents',
  'events',
  'event-registrations',
  'meetings-agenda',
  'legal-documents',
  'receipt-settings',
  'partners',
  'plans',
  'planSubscriptions',
  'professional-messages',
  'refunds',
  'serviceRequests',
  'skills',
  'space',
  'suits-applications',
  'team',
  'tags',
  'users',
])

/** The one public-API route that needs the token: who am I. */
const PUBLIC_ROUTES = new Set(['auth/me'])

export type Target = { base: 'private' | 'public'; path: string }

/** Where a proxied path goes, or null when it is not reachable through here. */
export const resolveTarget = (
  segments: string[] | string | undefined,
): Target | null => {
  const parts = (Array.isArray(segments) ? segments : [segments ?? ''])
    .join('/')
    .split('/')
    .filter(Boolean)

  // Dot segments are how a path climbs out of the allowed root.
  if (!parts.length || parts.some((part) => part === '.' || part === '..')) {
    return null
  }

  const path = parts.join('/')
  if (PUBLIC_ROUTES.has(path)) return { base: 'public', path }
  if (PRIVATE_ROOTS.has(parts[0])) return { base: 'private', path }
  return null
}

/** The header the dashboard adds to every request; a plain cross-site form cannot. */
export const ADMIN_HEADER = 'x-qanoune-admin'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * CSRF guard for a cookie-authenticated API.
 *
 * SameSite=Lax already withholds the cookie from most cross-site writes; this
 * is the second lock. A state-changing request must carry the custom header
 * (a cross-site page cannot set it without a CORS preflight this server never
 * approves) and, when the browser says where it came from, that origin must be
 * this host.
 */
export const isTrustedRequest = (
  method: string,
  headers: Record<string, string | string[] | undefined>,
): boolean => {
  if (SAFE_METHODS.has(method.toUpperCase())) return true

  if (headers[ADMIN_HEADER] !== '1') return false

  const origin = headers.origin
  if (typeof origin === 'string' && origin) {
    try {
      return new URL(origin).host === headers.host
    } catch {
      return false
    }
  }
  return true
}
