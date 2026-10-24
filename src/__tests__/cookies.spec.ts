import { describe, expect, it } from 'vitest'

import {
  COOKIE_POLICY_VERSION,
  acceptAllPrefs,
  cookiePurposes,
  createCookieConsent,
  defaultCookiePrefs,
  parseCookieConsent,
} from '@/lib/cookies'

const now = new Date('2026-10-24T10:00:00Z')

describe('cookie consent', () => {
  it('starts with everything optional switched off', () => {
    cookiePurposes.forEach(({ key }) => {
      expect(defaultCookiePrefs[key]).toBe(false)
    })
    expect(defaultCookiePrefs.necessaire).toBe(true)
  })

  it('round-trips an accepted and a refused choice', () => {
    const accepted = createCookieConsent(acceptAllPrefs(), now)
    expect(parseCookieConsent(JSON.stringify(accepted), now)).toEqual(
      acceptAllPrefs(),
    )

    const refused = createCookieConsent({ ...defaultCookiePrefs }, now)
    expect(parseCookieConsent(JSON.stringify(refused), now)).toEqual(
      defaultCookiePrefs,
    )
  })

  it('keeps an individual choice', () => {
    const mixed = { ...defaultCookiePrefs, audience: true }
    const saved = createCookieConsent(mixed, now)
    const read = parseCookieConsent(JSON.stringify(saved), now)
    expect(read?.audience).toBe(true)
    expect(read?.publicite).toBe(false)
  })

  it('asks again after six months', () => {
    const saved = JSON.stringify(createCookieConsent(acceptAllPrefs(), now))
    const justBefore = new Date('2027-04-23T10:00:00Z')
    const after = new Date('2027-04-25T10:00:00Z')
    expect(parseCookieConsent(saved, justBefore)).not.toBeNull()
    expect(parseCookieConsent(saved, after)).toBeNull()
  })

  it('asks again when the policy version changed', () => {
    const old = {
      ...createCookieConsent(acceptAllPrefs(), now),
      version: COOKIE_POLICY_VERSION - 1,
    }
    expect(parseCookieConsent(JSON.stringify(old), now)).toBeNull()
  })

  it('does not trust malformed, missing or future-dated records', () => {
    expect(parseCookieConsent(null, now)).toBeNull()
    expect(parseCookieConsent('not json', now)).toBeNull()
    expect(parseCookieConsent('{}', now)).toBeNull()
    const future = createCookieConsent(
      acceptAllPrefs(),
      new Date('2026-12-01T00:00:00Z'),
    )
    expect(parseCookieConsent(JSON.stringify(future), now)).toBeNull()
    const partial = { ...createCookieConsent(acceptAllPrefs(), now) } as Record<
      string,
      unknown
    >
    delete partial.audience
    expect(parseCookieConsent(JSON.stringify(partial), now)).toBeNull()
  })
})
