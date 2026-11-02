import { afterEach, describe, expect, it } from 'vitest'

import {
  DEMO_PROFESSIONALS,
  findDemo,
  isDemoId,
  isDemoMode,
  searchDemo,
} from '@/components/Annuaire/demoProfessionals'

describe('demo professionals (staging preview)', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_DEMO_PROFESSIONALS
  })

  it('is off unless the build opts in', () => {
    expect(isDemoMode()).toBe(false)
    process.env.NEXT_PUBLIC_DEMO_PROFESSIONALS = 'true'
    expect(isDemoMode()).toBe(true)
    process.env.NEXT_PUBLIC_DEMO_PROFESSIONALS = 'yes'
    expect(isDemoMode()).toBe(false)
  })

  it('marks every profile with a demo- id so no page can mistake it for a real one', () => {
    expect(DEMO_PROFESSIONALS.length).toBeGreaterThanOrEqual(12)
    expect(DEMO_PROFESSIONALS.every((p) => isDemoId(p.id))).toBe(true)
    expect(isDemoId('3f2a9c1e-real-uuid')).toBe(false)
    expect(findDemo('demo-nabil-sahoui')?.lastName).toBe('Sahoui')
  })

  it('carries no e-mail, and a phone only where the plan allows it', () => {
    expect(DEMO_PROFESSIONALS.every((p) => !p.email)).toBe(true)
    expect(
      DEMO_PROFESSIONALS.every((p) => !p.phoneNumber || p.plan === 'suits'),
    ).toBe(true)
    expect(DEMO_PROFESSIONALS.some((p) => p.phoneNumber)).toBe(true)
  })

  it('shows the website and the social links on Suits profiles only', () => {
    const others = DEMO_PROFESSIONALS.filter((p) => p.plan !== 'suits')
    expect(others.length).toBeGreaterThan(0)
    expect(
      others.every(
        (p) => !p.website && !p.phoneNumber && !p.email && !p.socialLinks,
      ),
    ).toBe(true)
    const suits = DEMO_PROFESSIONALS.filter((p) => p.plan === 'suits')
    expect(suits.some((p) => p.website || p.socialLinks)).toBe(true)
  })

  it('filters by profession, ignoring case', () => {
    const r = searchDemo({ speciality: 'E-Comptable', size: 50 })
    expect(r.count).toBeGreaterThan(0)
    expect(r.items.every((p) => p.speciality === 'e-comptable')).toBe(true)
  })

  it('filters by country and city, including Belgium', () => {
    const be = searchDemo({ country: 'Belgique', size: 50 })
    expect(be.count).toBeGreaterThan(0)
    expect(searchDemo({ country: 'Belgique', city: 'Bruxelles' }).count).toBe(1)
    expect(searchDemo({ country: 'Belgique', city: 'Paris' }).count).toBe(0)
  })

  it('filters by a real skill slug', () => {
    const r = searchDemo({
      speciality: 'avocat',
      skill: 'droit-civil',
      size: 50,
    })
    expect(r.count).toBeGreaterThan(0)
    expect(
      r.items.every((p) => p.skills?.some((s) => s.slug === 'droit-civil')),
    ).toBe(true)
  })

  it('searches the free-text box without caring about accents', () => {
    expect(searchDemo({ search: 'liege' }).items[0]?.lastName).toBe('Dubois')
    expect(searchDemo({ search: 'nabil' }).count).toBe(1)
    expect(searchDemo({ search: 'zzzz' }).count).toBe(0)
  })

  it('finds a full name, a profession with a city, and every word in any order', () => {
    const named = searchDemo({ search: 'Nabil Sahoui' })
    expect(named.count).toBe(1)
    expect(named.items[0]?.lastName).toBe('Sahoui')
    expect(searchDemo({ search: 'Sahoui Nabil' }).count).toBe(1)
    // a profession and a city live in different fields
    expect(searchDemo({ search: 'avocat alger' }).count).toBeGreaterThan(0)
    expect(searchDemo({ search: 'alger avocat' }).count).toBe(
      searchDemo({ search: 'avocat alger' }).count,
    )
    // one word that matches nothing excludes the profile
    expect(searchDemo({ search: 'Nabil Inconnu' }).count).toBe(0)
  })

  it('pages the result and reports the full count', () => {
    const first = searchDemo({ page: 1, size: 5 })
    const second = searchDemo({ page: 2, size: 5 })
    expect(first.items).toHaveLength(5)
    expect(first.count).toBe(DEMO_PROFESSIONALS.length)
    expect(second.items[0].id).not.toBe(first.items[0].id)
  })

  it('has both verified and unverified profiles, to exercise the badge', () => {
    expect(DEMO_PROFESSIONALS.some((p) => p.isConfirmed)).toBe(true)
    expect(DEMO_PROFESSIONALS.some((p) => !p.isConfirmed)).toBe(true)
  })

  it('supplies the languages, experience and last connection shown by the cards', () => {
    expect(
      DEMO_PROFESSIONALS.every(
        (p) =>
          p.languages?.length &&
          typeof p.yearsExperience === 'number' &&
          p.lastLoginAt,
      ),
    ).toBe(true)
  })
})
