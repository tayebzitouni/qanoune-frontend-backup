import { describe, expect, it } from 'vitest'

import { isComingSoonPlan } from '@/api/comingSoon'
import { Webinar } from '@/api/models/webinar'
import { LAWASIS_GUIDES, matchesGuide } from '@/components/Lawasis/guides'
import {
  actionOf,
  dayLabel,
  filterLibrary,
  initialsOf,
  isPaid,
  kindOf,
  priceLabel,
  safeUrl,
  sortLibrary,
  timeRangeLabel,
  toLibraryItem,
  WEBINAR_FILTERS,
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

  it('gives a webinar its price in both currencies, its programme, its format and its state', () => {
    const item = toLibraryItem(
      event({
        mediaType: 'webinar',
        price: 180,
        priceDzd: 27000,
        programme: 'workshop',
        format: 'Atelier en ligne, 12 places',
        isRegistrationOpen: false,
        isFull: true,
      }),
      NOW,
    )
    expect(item.price).toBe(180)
    expect(item.priceDzd).toBe(27000)
    expect(item.programme).toBe('workshop')
    expect(item.format).toBe('Atelier en ligne, 12 places')
    expect(item.isRegistrationOpen).toBe(false)
    expect(item.isFull).toBe(true)
  })

  it('is free, open and not full when nothing says otherwise, and keeps no unknown programme', () => {
    const item = toLibraryItem(
      event({ price: undefined, programme: 'concert' }),
      NOW,
    )
    expect(item.price).toBe(0)
    expect(item.priceDzd).toBe(0)
    expect(item.isRegistrationOpen).toBe(true)
    expect(item.isFull).toBe(false)
    expect(item.programme).toBeNull()
    expect(isPaid(item)).toBe(false)
  })

  it('has no registration link at all: registering happens inside Qanoune', () => {
    const item = toLibraryItem(
      event({ calendlyEvent: 'https://calendly.com/q/live' }),
      NOW,
    ) as Record<string, unknown>
    expect(item).not.toHaveProperty('registrationUrl')
    expect(JSON.stringify(item)).not.toContain('calendly')
  })

  it('gives a video and a podcast no price, no programme and always open', () => {
    ;(['video', 'podcast'] as const).forEach((mediaType) => {
      const item = toLibraryItem(
        event({
          mediaType,
          price: 40,
          priceDzd: 5000,
          programme: 'workshop',
          format: 'Atelier',
        }),
        NOW,
      )
      expect(item.price).toBe(0)
      expect(item.priceDzd).toBe(0)
      expect(item.programme).toBeNull()
      expect(item.format).toBeNull()
    })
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

  it('has the four filters of the design for the webinars', () => {
    expect(WEBINAR_FILTERS.map(([key]) => key)).toEqual([
      'passe',
      'a-venir',
      'gratuit',
      'payant',
    ])
  })

  it('filters the free and the paid events, and narrows them with the dates', () => {
    const paid = toLibraryItem(event({ id: 'paid', price: 180 }), NOW)
    const paidPast = toLibraryItem(
      event({
        id: 'paid-past',
        price: 50,
        startsAt: '2026-05-01T10:00:00Z',
        endsAt: '2026-05-01T11:00:00Z',
      }),
      NOW,
    )
    const mixed = [past, upcoming, paid, paidPast]
    expect(filterLibrary(mixed, '', ['gratuit']).map((i) => i.id)).toEqual([
      'past',
      'next',
    ])
    expect(filterLibrary(mixed, '', ['payant']).map((i) => i.id)).toEqual([
      'paid',
      'paid-past',
    ])
    expect(
      filterLibrary(mixed, '', ['payant', 'a-venir']).map((i) => i.id),
    ).toEqual(['paid'])
    expect(
      filterLibrary(mixed, '', ['gratuit', 'passe']).map((i) => i.id),
    ).toEqual(['past'])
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
  const over = {
    startsAt: '2026-05-01T10:00:00Z',
    endsAt: '2026-05-01T11:00:00Z',
  }
  const web = (over2: Partial<Webinar> = {}) =>
    toLibraryItem(event({ mediaType: 'webinar', ...over2 }), NOW)

  it('is "Voir" for a video and "Écouter" for a podcast', () => {
    expect(
      actionOf(
        toLibraryItem(event({ mediaType: 'video', videoUrl: url }), NOW),
      ),
    ).toEqual({ kind: 'link', href: url, label: 'Voir' })
    expect(
      actionOf(
        toLibraryItem(event({ mediaType: 'podcast', videoUrl: url }), NOW),
      ),
    ).toEqual({ kind: 'link', href: url, label: 'Écouter' })
  })

  it('is "S’inscrire" for an upcoming webinar: a link to its own page, where it registers; never a link out', () => {
    const upcoming = web()
    expect(actionOf(upcoming)).toEqual({
      kind: 'register',
      label: 'S’inscrire',
      href: `/evenements/${upcoming.id}`,
    })
    // whatever an old external link says
    expect(
      actionOf(web({ calendlyEvent: 'https://calendly.com/q/live' })).kind,
    ).toBe('register')
  })

  it('shows the price on the button when the event is paid, in euros or else in dinars', () => {
    const paid = web({ price: 180 })
    expect(actionOf(paid)).toEqual({
      kind: 'register',
      label: 'S’inscrire · 180 €',
      href: `/evenements/${paid.id}`,
    })
    const dzd = actionOf(web({ price: 0, priceDzd: 27000 }))
    expect(dzd.kind).toBe('register')
    expect(dzd.label).toMatch(/^S’inscrire · 27\s?000 DZD$/)
  })

  it('is "Replay" for a past webinar that has one, and never offers registration for a finished event', () => {
    const replay = actionOf(web({ ...over, videoUrl: url, price: 180 }))
    expect(replay).toEqual({ kind: 'link', href: url, label: 'Replay' })
    const without = actionOf(web({ ...over, price: 180 }))
    expect(without).toEqual({
      kind: 'note',
      label: 'Replay bientôt disponible',
    })
    expect(without.kind).not.toBe('register')
  })

  it('says so when registration is closed or the event is full, and offers no button', () => {
    expect(actionOf(web({ isRegistrationOpen: false }))).toEqual({
      kind: 'note',
      label: 'Inscriptions closes',
    })
    expect(actionOf(web({ isFull: true }))).toEqual({
      kind: 'note',
      label: 'Complet',
    })
  })

  it('does not offer the live in place of registering for an upcoming webinar', () => {
    expect(actionOf(web({ videoUrl: url })).kind).toBe('register')
  })

  it('says so when a video or a podcast has nothing to open yet', () => {
    expect(actionOf(toLibraryItem(event({ mediaType: 'video' }), NOW))).toEqual(
      { kind: 'note', label: 'Lien bientôt disponible' },
    )
    expect(
      actionOf(toLibraryItem(event({ mediaType: 'podcast' }), NOW)),
    ).toEqual({ kind: 'note', label: 'Épisode bientôt disponible' })
  })

  it('labels the kind, and a webinar by its programme and format', () => {
    expect(kindOf(toLibraryItem(event({ mediaType: 'podcast' }), NOW))).toBe(
      'Podcast',
    )
    expect(kindOf(toLibraryItem(event({ mediaType: 'video' }), NOW))).toBe(
      'Vidéo',
    )
    expect(kindOf(toLibraryItem(event(), NOW))).toBe('Webinaire à venir')
    expect(
      kindOf(
        toLibraryItem(
          event({
            programme: 'juris-meetup',
            format: 'Rencontre présentielle + live',
          }),
          NOW,
        ),
      ),
    ).toBe('Juris Meet-up · Rencontre présentielle + live')
    expect(kindOf(toLibraryItem(event({ programme: 'workshop' }), NOW))).toBe(
      'Workshops',
    )
    expect(kindOf(toLibraryItem(event({ programme: 'webinar' }), NOW))).toBe(
      'Webinaires & Lives',
    )
  })
})

describe('the date, the time and the price on a card', () => {
  it('writes the day as the design does, in Algiers time', () => {
    expect(dayLabel('2026-11-20T17:00:00Z')).toBe('ven. 20 novembre 2026')
    // 23:30 UTC is already the next morning in Algiers
    expect(dayLabel('2026-11-20T23:30:00Z')).toBe('sam. 21 novembre 2026')
    expect(dayLabel('pas une date')).toBe('Date à confirmer')
  })

  it('writes the hours, GMT+1, with the end when there is one', () => {
    expect(timeRangeLabel('2026-11-20T17:00:00Z', '2026-11-20T20:00:00Z')).toBe(
      '18:00 - 21:00 GMT+1',
    )
    expect(timeRangeLabel('2026-11-20T17:00:00Z')).toBe('18:00 GMT+1')
    expect(timeRangeLabel('2026-11-20T17:00:00Z', '2026-11-20T17:00:00Z')).toBe(
      '18:00 GMT+1',
    )
    expect(timeRangeLabel('pas une date')).toBeNull()
  })

  it('says "Gratuit", or gives the price in euros, in dinars, or both', () => {
    expect(priceLabel(0)).toBe('Gratuit')
    expect(priceLabel(0, 0)).toBe('Gratuit')
    expect(priceLabel(180)).toBe('180 €')
    expect(priceLabel(0, 27000)).toMatch(/^27\s?000 DZD$/)
    expect(priceLabel(180, 27000)).toMatch(/^180 € · 27\s?000 DZD$/)
  })

  it('counts an event as paid when it has a price in either currency', () => {
    expect(isPaid({ price: 0, priceDzd: 0 })).toBe(false)
    expect(isPaid({ price: 180, priceDzd: 0 })).toBe(true)
    expect(isPaid({ price: 0, priceDzd: 27000 })).toBe(true)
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
