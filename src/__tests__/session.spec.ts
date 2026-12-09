import type { IncomingMessage, ServerResponse } from 'http'

import { describe, expect, it, beforeEach, afterEach } from 'vitest'

import { toSession } from '@/api/models/session'
import {
  SESSION_COOKIE,
  clearSessionCookie,
  privateApiUrl,
  publicApiUrl,
  readSession,
  setSessionCookie,
} from '@/server/session'

const req = (cookie?: string, proto?: string) =>
  ({
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(proto ? { 'x-forwarded-proto': proto } : {}),
    },
  }) as unknown as IncomingMessage

const res = () => {
  const headers: Record<string, string> = {}
  return {
    setHeader: (name: string, value: string) => {
      headers[name.toLowerCase()] = value
    },
    get cookie() {
      return headers['set-cookie'] ?? ''
    },
  } as unknown as ServerResponse & { cookie: string }
}

const payload = {
  token: 'a.jwt.value',
  session: {
    userId: 'u-1',
    email: 'client@example.dz',
    accountId: 'a-1',
    accountType: 'CLIENT',
    firstName: 'Test',
    lastName: 'Client',
    pendingConfirmation: false,
    registrationPending: false,
  },
}

describe('the session cookie', () => {
  it('is httpOnly, so no script on the page can read the token', () => {
    // The whole reason authenticated calls go through /api/booking.
    const response = res()
    setSessionCookie(req(undefined, 'https'), response, payload)
    expect(response.cookie).toContain('HttpOnly')
  })

  it('is SameSite=Lax, so it survives the return from the payment gateway', () => {
    // Strict would withhold the cookie on SATIM's top-level redirect back and
    // the payer would land on the confirmation page signed out.
    const response = res()
    setSessionCookie(req(undefined, 'https'), response, payload)
    expect(response.cookie).toContain('SameSite=Lax')
  })

  it('is Secure behind https', () => {
    const response = res()
    setSessionCookie(req(undefined, 'https'), response, payload)
    expect(response.cookie).toContain('Secure')
  })

  it('is not Secure over plain http, which would drop it in development', () => {
    const response = res()
    setSessionCookie(req(undefined, 'http'), response, payload)
    expect(response.cookie).not.toContain('Secure')
  })

  it('round-trips', () => {
    const response = res()
    setSessionCookie(req(undefined, 'https'), response, payload)

    const value = response.cookie.split(';')[0]
    expect(readSession(req(value))).toEqual(payload)
  })

  it('is found among other cookies', () => {
    const response = res()
    setSessionCookie(req(undefined, 'https'), response, payload)
    const value = response.cookie.split(';')[0]

    const read = readSession(req(`qanouneAcceptCookie=true; ${value}; _ga=x`))
    expect(read?.session.accountId).toBe('a-1')
  })

  it('reads a malformed cookie as no session rather than throwing', () => {
    // What a truncated or stale cookie looks like; it must not 500 the page.
    expect(readSession(req(`${SESSION_COOKIE}=not-base64-json`))).toBeNull()
    expect(readSession(req(`${SESSION_COOKIE}=`))).toBeNull()
    expect(readSession(req())).toBeNull()
  })

  it('rejects a cookie carrying no account, which nothing could book under', () => {
    const encoded = Buffer.from(JSON.stringify({ token: 't' })).toString(
      'base64url',
    )
    expect(readSession(req(`${SESSION_COOKIE}=${encoded}`))).toBeNull()
  })

  it('is expired by clearing, not merely blanked', () => {
    const response = res()
    clearSessionCookie(req(undefined, 'https'), response)
    expect(response.cookie).toContain('Max-Age=0')
  })
})

describe('the backend base URLs', () => {
  const original = process.env.INTERNAL_BACKEND_URL

  beforeEach(() => {
    delete process.env.INTERNAL_BACKEND_URL
  })
  afterEach(() => {
    process.env.INTERNAL_BACKEND_URL = original
  })

  it('does not double the prefix already present in the configured URL', () => {
    // Both deployed values end in /public/api/v1 — that is why legacy.api.ts
    // posts to a bare /accounts/client.
    process.env.INTERNAL_BACKEND_URL = 'http://backend:5000/public/api/v1'
    expect(publicApiUrl()).toBe('http://backend:5000/public/api/v1')
    expect(privateApiUrl()).toBe('http://backend:5000/api/v1')
  })

  it('adds the prefix when the configured URL has none', () => {
    process.env.INTERNAL_BACKEND_URL = 'http://backend:5000'
    expect(publicApiUrl()).toBe('http://backend:5000/public/api/v1')
    expect(privateApiUrl()).toBe('http://backend:5000/api/v1')
  })

  it('copes with a trailing slash', () => {
    process.env.INTERNAL_BACKEND_URL = 'http://backend:5000/public/api/v1/'
    expect(privateApiUrl()).toBe('http://backend:5000/api/v1')
  })
})

describe('toSession', () => {
  it('keeps only what the interface needs', () => {
    expect(
      toSession({
        id: 'u-1',
        email: 'client@example.dz',
        password: 'should never appear',
        account: { id: 'a-1', type: 'CLIENT', firstName: 'A', lastName: 'B' },
      }),
    ).toEqual({
      userId: 'u-1',
      email: 'client@example.dz',
      accountId: 'a-1',
      accountType: 'CLIENT',
      firstName: 'A',
      lastName: 'B',
      pendingConfirmation: false,
      registrationPending: false,
    })
  })

  it('marks a sign-up whose e-mail address is not confirmed yet', () => {
    expect(
      toSession({
        id: 'u-1',
        email: 'new@example.dz',
        pendingConfirmation: true,
        account: { id: 'a-1', type: 'CLIENT', firstName: 'A', lastName: 'B' },
      })?.pendingConfirmation,
    ).toBe(true)
  })

  it('marks an account whose offer is not paid yet', () => {
    expect(
      toSession({
        id: 'u-1',
        email: 'new@example.dz',
        account: {
          id: 'a-1',
          type: 'CLIENT',
          firstName: 'A',
          lastName: 'B',
          registrationPending: true,
        },
      })?.registrationPending,
    ).toBe(true)
  })

  it('refuses a user with no account', () => {
    // Booking happens under an account; a user without one cannot proceed.
    expect(toSession({ id: 'u-1', email: 'x@y.z' })).toBeNull()
    expect(toSession(null)).toBeNull()
  })
})
