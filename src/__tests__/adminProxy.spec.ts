import { describe, expect, it } from 'vitest'

import { isTrustedRequest, resolveTarget } from '@/server/adminProxy'

describe('resolveTarget', () => {
  it('reaches the routes the dashboard uses', () => {
    expect(resolveTarget(['accounts', 'abc', 'document', 'identity'])).toEqual({
      base: 'private',
      path: 'accounts/abc/document/identity',
    })
    expect(resolveTarget(['space', 'payments'])?.base).toBe('private')
    expect(resolveTarget(['campaigns', 'segments'])?.base).toBe('private')
    expect(resolveTarget(['audit'])?.base).toBe('private')
    expect(resolveTarget(['partners', 'abc'])?.base).toBe('private')
    expect(resolveTarget(['plans', 'commercial'])?.base).toBe('private')
    expect(resolveTarget(['professional-messages', 'admin'])?.base).toBe(
      'private',
    )
  })

  it('reaches the registrations of an event, for the team', () => {
    expect(
      resolveTarget(['event-registrations', 'admin', 'event', 'abc']),
    ).toEqual({ base: 'private', path: 'event-registrations/admin/event/abc' })
    expect(
      resolveTarget(['event-registrations', 'admin', 'abc', 'status'])?.base,
    ).toBe('private')
  })

  it('maps who-am-I to the public API', () => {
    expect(resolveTarget(['auth', 'me'])).toEqual({
      base: 'public',
      path: 'auth/me',
    })
  })

  it.each([
    [['auth', 'login']],
    [['auth', 'forgot-password']],
    [['payments', 'mollie', 'webhook']],
    [['internal']],
    [[]],
    [undefined],
    [['accounts', '..', 'users']],
    [['accounts', '.', 'x']],
  ])('refuses %j', (segments) => {
    expect(resolveTarget(segments as string[] | undefined)).toBeNull()
  })

  it('accepts a single string path too', () => {
    expect(resolveTarget('articles/list')?.path).toBe('articles/list')
  })
})

describe('isTrustedRequest', () => {
  const host = 'staging.qanoune.com'

  it('lets reads through', () => {
    expect(isTrustedRequest('GET', { host })).toBe(true)
    expect(isTrustedRequest('get', { host })).toBe(true)
    expect(isTrustedRequest('HEAD', { host })).toBe(true)
  })

  it('requires the custom header for any write', () => {
    ;['POST', 'PUT', 'PATCH', 'DELETE'].forEach((method) => {
      expect(isTrustedRequest(method, { host })).toBe(false)
      expect(isTrustedRequest(method, { host, 'x-qanoune-admin': '1' })).toBe(
        true,
      )
    })
  })

  it('rejects a write whose origin is another site', () => {
    expect(
      isTrustedRequest('POST', {
        host,
        'x-qanoune-admin': '1',
        origin: 'https://evil.example',
      }),
    ).toBe(false)
  })

  it('accepts a write whose origin is this host, and refuses a malformed origin', () => {
    expect(
      isTrustedRequest('PUT', {
        host,
        'x-qanoune-admin': '1',
        origin: `https://${host}`,
      }),
    ).toBe(true)
    expect(
      isTrustedRequest('PUT', {
        host,
        'x-qanoune-admin': '1',
        origin: 'not a url',
      }),
    ).toBe(false)
  })
})
