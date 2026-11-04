import type { NextApiRequest, NextApiResponse } from 'next'

import { privateApiUrl, readSession } from '@/server/session'

/**
 * The bridge between the browser and the authenticated booking API.
 *
 * The session token is httpOnly, so the page cannot attach it itself. This
 * route does, server-side. That is the point of putting the token out of
 * JavaScript's reach in the first place.
 *
 * The allowlist matters: without it this would be a general-purpose way to
 * call any backend route with the visitor's token, from any script that gets
 * to run on the page. Only the booking endpoints are reachable, and only with
 * the method each one actually uses.
 */

type Rule = { method: string; pattern: RegExp }

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'

const ALLOWED: Rule[] = [
  { method: 'GET', pattern: /^appointments\/mine$/ },
  { method: 'GET', pattern: /^appointments\/professional$/ },
  { method: 'GET', pattern: /^professional-messages\/mine$/ },
  {
    method: 'POST',
    pattern: new RegExp(`^professional-messages/${UUID}/replies$`, 'i'),
  },
  // Writing to a cabinet (needs an account: the back end reads who is writing
  // from the token) and the messages the person wrote.
  { method: 'POST', pattern: /^messages$/ },
  { method: 'GET', pattern: /^messages\/mine$/ },
  {
    method: 'POST',
    pattern: new RegExp(`^messages/${UUID}/replies$`, 'i'),
  },
  // The signed-in person's own space (subscriptions, bookings, payments), and
  // a cabinet's weekly hours. None takes an id: the back end reads the account
  // from the token.
  { method: 'GET', pattern: /^space\/mine$/ },
  { method: 'GET', pattern: /^space\/hours$/ },
  { method: 'PUT', pattern: /^space\/hours$/ },
  // A cabinet's own clients, and the printable invoice behind a payment (the
  // back end checks that the caller is the payer, the cabinet or the team).
  { method: 'GET', pattern: /^space\/clients$/ },
  { method: 'GET', pattern: new RegExp(`^space/invoice/${UUID}$`, 'i') },
  // One consultation as each side sees it, the cabinet's notes on it, and its
  // closing. The back end decides who is part of it.
  { method: 'GET', pattern: new RegExp(`^appointments/${UUID}/detail$`, 'i') },
  { method: 'PUT', pattern: new RegExp(`^appointments/${UUID}/notes$`, 'i') },
  {
    method: 'POST',
    pattern: new RegExp(`^appointments/${UUID}/complete$`, 'i'),
  },
  // The bell: the person's own notifications, never anyone else's.
  { method: 'GET', pattern: /^notifications\/mine$/ },
  { method: 'POST', pattern: /^notifications\/read-all$/ },
  { method: 'POST', pattern: new RegExp(`^notifications/${UUID}/read$`, 'i') },
  // Commenting under an article. The back end binds the comment to the
  // caller's account and refuses to edit or delete anyone else's.
  { method: 'POST', pattern: /^comments\/add\/to\/article$/ },
  { method: 'PUT', pattern: new RegExp(`^comments/${UUID}$`, 'i') },
  { method: 'DELETE', pattern: new RegExp(`^comments/${UUID}$`, 'i') },
  // Legal documents the person still has to approve, and approving one. The
  // back end reads the account from the token.
  { method: 'GET', pattern: /^legal\/pending$/ },
  { method: 'POST', pattern: /^legal\/accept$/ },
  { method: 'POST', pattern: /^appointments\/hold$/ },
  // Registering for an Event: whether the person may and what it costs them,
  // registering, and their own registrations. The back end reads the account
  // from the token and resolves the price itself; nothing here carries an amount.
  { method: 'GET', pattern: /^event-registrations\/mine$/ },
  {
    method: 'GET',
    pattern: new RegExp(`^event-registrations/event/${UUID}$`, 'i'),
  },
  {
    method: 'POST',
    pattern: new RegExp(`^event-registrations/event/${UUID}$`, 'i'),
  },
  // Booking an E-Consultation as the signed-in client or cabinet.
  { method: 'POST', pattern: /^appointments\/request-mine$/ },
  // A cabinet's own Suits request: the team's meeting slots, booking one, and
  // completing what it says about itself. The account comes from the token.
  { method: 'GET', pattern: /^suits\/slots$/ },
  { method: 'GET', pattern: /^suits\/mine$/ },
  { method: 'POST', pattern: /^suits\/mine$/ },
  { method: 'PUT', pattern: /^suits\/mine$/ },
  { method: 'POST', pattern: new RegExp(`^appointments/${UUID}/cancel$`, 'i') },
]

const isAllowed = (method: string, path: string): boolean =>
  ALLOWED.some((rule) => rule.method === method && rule.pattern.test(path))

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<void> {
  const segments = req.query.path
  const path = (Array.isArray(segments) ? segments : [segments ?? '']).join('/')
  const method = (req.method ?? 'GET').toUpperCase()

  if (!isAllowed(method, path)) {
    res.status(404).json({ message: 'Route inconnue' })
    return
  }

  const cookie = readSession(req)
  if (!cookie) {
    res.status(401).json({ message: 'Connexion requise' })
    return
  }

  const hasBody = method === 'POST' || method === 'PUT'

  // Query string is forwarded, the path is not taken from it: `path` has
  // already been matched against the allowlist above.
  const [, search = ''] = (req.url ?? '').split('?')
  const target = `${privateApiUrl()}/${path}${search ? `?${search}` : ''}`

  const upstream = await fetch(target, {
    method,
    headers: {
      authorization: `Bearer ${cookie.token}`,
      ...(hasBody ? { 'content-type': 'application/json' } : {}),
    },
    body: hasBody ? JSON.stringify(req.body ?? {}) : undefined,
  })

  const body = await upstream.text()
  res
    .status(upstream.status)
    .setHeader(
      'content-type',
      upstream.headers.get('content-type') ?? 'application/json',
    )
    .send(body)
}
