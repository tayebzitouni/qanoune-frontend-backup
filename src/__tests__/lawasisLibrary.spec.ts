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

const tag = (displayName: string) => ({ displayName }) as never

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

  it('uses the type the team chose, whatever the tags and the address say', () => {
    expect(
      toLibraryItem(
        event({ mediaType: 'webinar', tags: [tag('Podcast')] }),
        NOW,
      ).kind,
    ).toBe('webinar')
    expect(
      toLibraryItem(
        event({ mediaType: 'podcast', videoUrl: 'https://youtu.be/abc' }),
        NOW,
      ).kind,
    ).toBe('podcast')
    expect(toLibraryItem(event({ mediaType: 'video' }), NOW).kind).toBe('video')
  })

  it('works the type out for an event added before the type existed', () => {
    expect(toLibraryItem(event({ tags: [tag('Podcast')] }), NOW).kind).toBe(
      'podcast',
    )
    expect(toLibraryItem(event({ tags: [tag('PODCASTS')] }), NOW).kind).toBe(
      'podcast',
    )
    expect(
      toLibraryItem(event({ videoUrl: 'https://youtu.be/abc' }), NOW).kind,
    ).toBe('video')
    expect(toLibraryItem(event({ tags: [tag('Droit')] }), NOW).kind).toBe(
      'webinar',
    )
  })

  it('has no price and no registration link: nothing is paid for or registered for', () => {
    const item = toLibraryItem(
      event({ price: 40, calendlyEvent: 'https://calendly.com/q/live' }),
      NOW,
    ) as Record<string, unknown>
    expect(item).not.toHaveProperty('price')
    expect(item).not.toHaveProperty('registerUrl')
  })

  it('keeps only a web address for the content', () => {
    const item = toLibraryItem(
      event({ videoUrl: ['java', 'script:alert(1)'].join('') }),
      NOW,
    )
    expect(item.videoUrl).toBeNull()
    expect(
      toLibraryItem(
        event({ videoUrl: 'https://www.youtube.com/watch?v=abc' }),
        NOW,
      ).videoUrl,
    ).toBe('https://www.youtube.com/watch?v=abc')
  })

  it('reads the language of a podcast from its tags', () => {
    expect(toLibraryItem(event({ tags: [tag('Arabe')] }), NOW).language).toBe(
      'Arabe',
    )
    expect(
      toLibraryItem(event({ tags: [tag('Français')] }), NOW).language,
    ).toBe('Français')
    expect(
      toLibraryItem(event({ tags: [tag('Droit')] }), NOW).language,
    ).toBeNull()
  })
})

describe('the picture of a card', () => {
  it('is the uploaded cover first', () => {
    const item = toLibraryItem(
      event({
        imageUrl: '/uploads/cover.png',
        videoUrl: 'https://www.youtube.com/watch?v=MZQp6XMK1Hk',
      }),
      NOW,
    )
    expect(item.image).toBe('/uploads/cover.png')
    expect(item.hasImage).toBe(true)
  })

  it('is the thumbnail of the video when there is no cover', () => {
    const item = toLibraryItem(
      event({
        mediaType: 'video',
        videoUrl: 'https://www.youtube.com/watch?v=MZQp6XMK1Hk',
      }),
      NOW,
    )
    expect(item.image).toContain('MZQp6XMK1Hk')
    expect(item.hasImage).toBe(true)
  })

  it('is a neutral picture otherwise, and a webinar says it has none', () => {
    const podcast = toLibraryItem(event({ mediaType: 'podcast' }), NOW)
    expect(podcast.image).toBe('/img/lawassis/personal.jpg')
    expect(podcast.hasImage).toBe(false)
    expect(toLibraryItem(event(), NOW).image).toMatch(/^\/img\/lawassis\//)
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
    }),
    NOW,
  )
  const upcoming = toLibraryItem(event({ id: 'next' }), NOW)
  const pod = toLibraryItem(
    event({
      id: 'pod',
      mediaType: 'podcast',
      title: 'Droit des affaires en 5 minutes',
      subtitle: 'Format court',
      startsAt: '2026-06-01T10:00:00Z',
      endsAt: '',
    }),
    NOW,
  )
  const video = toLibraryItem(
    event({
      id: 'vid',
      mediaType: 'video',
      title: 'Facturation électronique',
      subtitle: 'La réforme expliquée',
      startsAt: '2026-07-01T10:00:00Z',
      endsAt: '',
    }),
    NOW,
  )
  const all = [past, upcoming, pod, video]

  it('searches title, subtitle and tags without minding accents or case', () => {
    expect(filterLibrary(all, 'rgpd', []).map((i) => i.id)).toEqual(['past'])
    expect(filterLibrary(all, 'CONTRATS', []).map((i) => i.id)).toEqual([
      'next',
    ])
    expect(filterLibrary(all, 'affaires', []).map((i) => i.id)).toEqual(['pod'])
    expect(filterLibrary(all, 'electronique', []).map((i) => i.id)).toEqual([
      'vid',
    ])
  })

  it('applies the date and the type filters', () => {
    expect(filterLibrary(all, '', ['a-venir']).map((i) => i.id)).toEqual([
      'next',
    ])
    expect(filterLibrary(all, '', ['passe']).map((i) => i.id)).toEqual([
      'past',
      'pod',
      'vid',
    ])
    expect(filterLibrary(all, '', ['podcast']).map((i) => i.id)).toEqual([
      'pod',
    ])
    expect(filterLibrary(all, '', ['video']).map((i) => i.id)).toEqual(['vid'])
  })

  it('Vidéos and Podcasts together show both; a date narrows them', () => {
    expect(
      filterLibrary(all, '', ['video', 'podcast']).map((i) => i.id),
    ).toEqual(['pod', 'vid'])
    expect(filterLibrary(all, '', ['podcast', 'a-venir'])).toEqual([])
  })

  it('puts the team’s order first, then the newest', () => {
    const ordered = [
      { ...past, id: 'c', sortOrder: 2 },
      { ...upcoming, id: 'a', sortOrder: 1 },
      { ...video, id: 'b', sortOrder: 1 },
    ]
    // a (1, newer) before b (1, older) before c (2)
    expect(sortLibrary(ordered).map((i) => i.id)).toEqual(['a', 'b', 'c'])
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

describe('the button of a card', () => {
  const url = 'https://youtu.be/abc'

  it('is "Voir" for a webinar and for a video', () => {
    ;(['webinar', 'video'] as const).forEach((mediaType) => {
      expect(
        actionOf(toLibraryItem(event({ mediaType, videoUrl: url }), NOW)),
      ).toEqual({ kind: 'link', href: url, label: 'Voir' })
    })
  })

  it('is "Écouter" for a podcast', () => {
    expect(
      actionOf(
        toLibraryItem(event({ mediaType: 'podcast', videoUrl: url }), NOW),
      ),
    ).toEqual({ kind: 'link', href: url, label: 'Écouter' })
  })

  it('is never "S’inscrire", whatever the date, the price or the registration link', () => {
    const upcoming = toLibraryItem(
      event({
        mediaType: 'webinar',
        price: 25,
        calendlyEvent: 'https://calendly.com/q/live',
      }),
      NOW,
    )
    const action = actionOf(upcoming)
    expect(action.kind).toBe('note')
    expect(action.label).not.toMatch(/inscri/i)
  })

  it('says so when there is nothing to open yet', () => {
    expect(actionOf(toLibraryItem(event(), NOW))).toEqual({
      kind: 'note',
      label: 'Lien bientôt disponible',
    })
    expect(
      actionOf(toLibraryItem(event({ mediaType: 'podcast' }), NOW)),
    ).toEqual({ kind: 'note', label: 'Épisode bientôt disponible' })
  })

  it('labels the kind', () => {
    expect(kindOf(toLibraryItem(event({ mediaType: 'podcast' }), NOW))).toBe(
      'Podcast',
    )
    expect(kindOf(toLibraryItem(event({ mediaType: 'video' }), NOW))).toBe(
      'Vidéo',
    )
    expect(kindOf(toLibraryItem(event(), NOW))).toBe('Webinaire à venir')
  })
})

describe('the LawAsis guides', () => {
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
