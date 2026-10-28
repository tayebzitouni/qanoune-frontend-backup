import { describe, expect, it } from 'vitest'

import { isComingSoonPlan } from '@/api/comingSoon'
import { Webinar } from '@/api/models/webinar'
import { LAWASIS_GUIDES, matchesGuide } from '@/components/Lawasis/guides'
import {
  actionOf,
  filterLibrary,
  initialsOf,
  kindOf,
  safeUrl,
  sortLibrary,
  toLibraryItem,
} from '@/components/Lawasis/library'
import { countryName } from '@/components/Qanoune/countryFlag'

const NOW = Date.parse('2026-10-28T12:00:00Z')

const event = (over: Partial<Webinar> = {}): Webinar =>
  ({
    id: 'e1',
    title: 'Juris Meet-up',
    subtitle: 'Les contrats en pratique',
    startsAt: '2026-11-10T17:00:00Z',
    endsAt: '2026-11-10T18:00:00Z',
    country: 'France',
    price: 0,
    tags: [],
    ...over,
  }) as unknown as Webinar

describe('toLibraryItem', () => {
  it('knows an upcoming webinar from a past one', () => {
    expect(toLibraryItem(event(), NOW).past).toBe(false)
    expect(
      toLibraryItem(
        event({
          startsAt: '2026-09-01T10:00:00Z',
          endsAt: '2026-09-01T11:00:00Z',
        }),
        NOW,
      ).past,
    ).toBe(true)
  })

  it('treats a video with no end as over once it has started', () => {
    const item = toLibraryItem(
      event({ startsAt: '2026-08-01T10:00:00Z', endsAt: '' }),
      NOW,
    )
    expect(item.past).toBe(true)
  })

  it('recognises a podcast by its tag, whatever the case or accents', () => {
    const tag = (displayName: string) => ({ displayName }) as never
    expect(
      toLibraryItem(event({ tags: [tag('Podcast')] }), NOW).isPodcast,
    ).toBe(true)
    expect(
      toLibraryItem(event({ tags: [tag('PODCASTS')] }), NOW).isPodcast,
    ).toBe(true)
    expect(toLibraryItem(event({ tags: [tag('Droit')] }), NOW).isPodcast).toBe(
      false,
    )
  })

  it('treats a missing or negative price as free', () => {
    expect(toLibraryItem(event({ price: undefined }), NOW).price).toBe(0)
    expect(toLibraryItem(event({ price: -5 }), NOW).price).toBe(0)
    expect(toLibraryItem(event({ price: 40 }), NOW).price).toBe(40)
  })

  it('keeps only web addresses for the video and the registration', () => {
    const item = toLibraryItem(
      event({
        videoUrl: 'https://www.youtube.com/watch?v=abc',
        calendlyEvent: ['java', 'script:alert(1)'].join(''),
      }),
      NOW,
    )
    expect(item.videoUrl).toBe('https://www.youtube.com/watch?v=abc')
    expect(item.registerUrl).toBeNull()
  })
})

describe('safeUrl', () => {
  it('refuses what is not http(s)', () => {
    expect(safeUrl('ftp://x.example')).toBeNull()
    expect(safeUrl('not a url')).toBeNull()
    expect(safeUrl('')).toBeNull()
    expect(safeUrl(undefined)).toBeNull()
    expect(safeUrl(' https://calendly.com/qanoune/live ')).toBe(
      'https://calendly.com/qanoune/live',
    )
  })
})

describe('filterLibrary', () => {
  const past = toLibraryItem(
    event({
      id: 'past',
      title: 'Replay RGPD',
      subtitle: 'Protection des données',
      startsAt: '2026-05-01T10:00:00Z',
      endsAt: '2026-05-01T11:00:00Z',
      price: 20,
    }),
    NOW,
  )
  const upcoming = toLibraryItem(event({ id: 'next' }), NOW)
  const pod = toLibraryItem(
    event({
      id: 'pod',
      title: 'Droit des affaires en 5 minutes',
      subtitle: 'Format court',
      startsAt: '2026-06-01T10:00:00Z',
      endsAt: '',
      tags: [{ displayName: 'podcast' } as never],
    }),
    NOW,
  )
  const all = [past, upcoming, pod]

  it('searches title, subtitle and tags without minding accents or case', () => {
    expect(filterLibrary(all, 'rgpd', []).map((i) => i.id)).toEqual(['past'])
    expect(filterLibrary(all, 'CONTRATS', []).map((i) => i.id)).toEqual([
      'next',
    ])
    expect(filterLibrary(all, 'affaires', []).map((i) => i.id)).toEqual(['pod'])
  })

  it('applies each filter', () => {
    expect(filterLibrary(all, '', ['a-venir']).map((i) => i.id)).toEqual([
      'next',
    ])
    expect(filterLibrary(all, '', ['passe']).map((i) => i.id)).toEqual([
      'past',
      'pod',
    ])
    expect(filterLibrary(all, '', ['payant']).map((i) => i.id)).toEqual([
      'past',
    ])
    expect(filterLibrary(all, '', ['gratuit']).map((i) => i.id)).toEqual([
      'next',
      'pod',
    ])
    expect(filterLibrary(all, '', ['podcast']).map((i) => i.id)).toEqual([
      'pod',
    ])
  })

  it('narrows when several filters are on', () => {
    expect(
      filterLibrary(all, '', ['passe', 'gratuit']).map((i) => i.id),
    ).toEqual(['pod'])
    expect(filterLibrary(all, '', ['a-venir', 'payant'])).toEqual([])
  })

  it('sorts newest first', () => {
    expect(sortLibrary(all).map((i) => i.id)).toEqual(['next', 'pod', 'past'])
  })
})

describe('speaker', () => {
  it('reads the speaker from the event and gives their initials', () => {
    const item = toLibraryItem(
      event({ speakerName: ' Amel Benali ', speakerRole: 'Avocate' }),
      NOW,
    )
    expect(item.speakerName).toBe('Amel Benali')
    expect(item.speakerRole).toBe('Avocate')
    expect(initialsOf('Amel Benali')).toBe('AB')
    expect(initialsOf('maya')).toBe('M')
    expect(initialsOf('Jean Pierre Dupont')).toBe('JP')
  })

  it('has no speaker block when none is named', () => {
    const item = toLibraryItem(event({ speakerName: '  ' }), NOW)
    expect(item.speakerName).toBeNull()
    expect(item.speakerRole).toBeNull()
  })
})

describe('actionOf and kindOf', () => {
  it('opens the video when there is one, and listens to a podcast', () => {
    const video = toLibraryItem(
      event({
        startsAt: '2026-05-01T10:00:00Z',
        endsAt: '2026-05-01T11:00:00Z',
        videoUrl: 'https://youtu.be/abc',
      }),
      NOW,
    )
    expect(actionOf(video)).toEqual({
      kind: 'link',
      href: 'https://youtu.be/abc',
      label: 'Regarder',
    })
    expect(kindOf(video)).toBe('Vidéo')

    const podcast = toLibraryItem(
      event({
        videoUrl: 'https://youtu.be/pod',
        tags: [{ displayName: 'Podcast' } as never],
      }),
      NOW,
    )
    expect(actionOf(podcast)).toMatchObject({ label: 'Écouter' })
    expect(kindOf(podcast)).toBe('Podcast')
  })

  it('offers registration for an upcoming event, with its price when paid', () => {
    const free = toLibraryItem(
      event({ calendlyEvent: 'https://calendly.com/q/live' }),
      NOW,
    )
    expect(actionOf(free)).toEqual({
      kind: 'link',
      href: 'https://calendly.com/q/live',
      label: 'S’inscrire',
    })
    const paid = toLibraryItem(
      event({ calendlyEvent: 'https://calendly.com/q/live', price: 25 }),
      NOW,
    )
    expect(actionOf(paid)).toMatchObject({ label: 'S’inscrire · 25 €' })
  })

  it('says so when there is nothing to open yet', () => {
    expect(actionOf(toLibraryItem(event(), NOW))).toEqual({
      kind: 'note',
      label: 'Inscriptions bientôt ouvertes',
    })
    const over = toLibraryItem(
      event({
        startsAt: '2026-05-01T10:00:00Z',
        endsAt: '2026-05-01T11:00:00Z',
      }),
      NOW,
    )
    expect(actionOf(over)).toEqual({
      kind: 'note',
      label: 'Replay bientôt disponible',
    })
  })
})

describe('the LawAssis guides', () => {
  it('lists the design’s five guides, each with its source and licence', () => {
    expect(LAWASIS_GUIDES).toHaveLength(5)
    LAWASIS_GUIDES.forEach((guide) => {
      expect(guide.url).toMatch(/^https:\/\//)
      expect(guide.proof).toMatch(/^https:\/\//)
      expect(guide.licence).not.toBe('')
      expect(guide.image).toMatch(/^\/img\/lawassis\/.+\.jpg$/)
    })
  })

  it('filters by what was typed, accents and case aside', () => {
    const titles = (query: string) =>
      LAWASIS_GUIDES.filter((guide) => matchesGuide(guide, query)).map(
        (guide) => guide.slug,
      )
    expect(titles('')).toHaveLength(5)
    expect(titles('conformite')).toEqual(['rgpd'])
    expect(titles('LOCATION')).toEqual(['location'])
    expect(titles('zzz')).toEqual([])
  })
})

describe('countryName', () => {
  it('turns the API country codes into names and leaves names alone', () => {
    expect(countryName('DZA')).toBe('Algérie')
    expect(countryName('fra')).toBe('France')
    expect(countryName('Maroc')).toBe('Maroc')
  })
})

describe('isComingSoonPlan', () => {
  it('holds back Start and Business, keeps Perso', () => {
    expect(isComingSoonPlan('abonnement-start-up')).toBe(true)
    expect(isComingSoonPlan('abonnement-entreprises-pme-mpi-tpe')).toBe(true)
    expect(isComingSoonPlan('abonnement-particulier')).toBe(false)
    expect(isComingSoonPlan('e-orientation')).toBe(false)
    expect(isComingSoonPlan(undefined)).toBe(false)
  })
})
