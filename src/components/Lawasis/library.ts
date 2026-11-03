import { Webinar } from '@/api/models/webinar'
import { webinarImage, youtubeThumbnail } from '@/components/Webinar/image'

import { fold, matchesText } from './text'

/*
 * The webinar, video and podcast library of LawAsis.
 *
 * Everything in it is added from the back-office (Webinaires & vidéos), by type: a
 * webinar, a video or a podcast. This turns an event as the API returns it into
 * what a card needs, and decides what the visitor can do with it. Pure, so the
 * rules are tested without a page.
 *
 * A webinar is an event: it has a programme, a format, a date and time, a price
 * ("Gratuit" when free) and — before it — a button to register, which opens the
 * registration inside Qanoune on the event's own page (see EventPage); after it, a button to
 * its replay. A video opens with "Voir", a podcast with "Écouter".
 */

export type MediaKind = 'webinar' | 'video' | 'podcast'

export type LibraryFilter =
  | 'passe'
  | 'a-venir'
  | 'gratuit'
  | 'payant'
  | 'video'
  | 'podcast'

/** The filters of the webinars section. */
export const WEBINAR_FILTERS: [LibraryFilter, string][] = [
  ['passe', 'Passé'],
  ['a-venir', 'À venir'],
  ['gratuit', 'Gratuits'],
  ['payant', 'Payants'],
]

/** The programme of a webinar, as written above its title. */
export const PROGRAMME_LABELS: Record<string, string> = {
  webinar: 'Webinaires & Lives',
  workshop: 'Workshops',
  'juris-meetup': 'Juris Meet-up',
}

/**
 * Times are given in Algiers time (GMT+1, no summer time): the zone of most of the
 * audience. Always the same zone, so the page renders identically on the server
 * and in the browser, whoever is looking.
 */
const EVENT_ZONE = 'Africa/Algiers'
const EVENT_ZONE_LABEL = 'GMT+1'

/** "jeu. 20 novembre 2026". */
export const dayLabel = (iso: string): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Date à confirmer'
  return date.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: EVENT_ZONE,
  })
}

/** "18:00 - 21:00 GMT+1", or just the start when there is no later end. */
export const timeRangeLabel = (
  startsAt: string,
  endsAt?: string,
): string | null => {
  const start = new Date(startsAt)
  if (Number.isNaN(start.getTime())) return null
  const clock = (date: Date) =>
    date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: EVENT_ZONE,
    })
  const end = endsAt ? new Date(endsAt) : null
  return end && end.getTime() > start.getTime()
    ? `${clock(start)} - ${clock(end)} ${EVENT_ZONE_LABEL}`
    : `${clock(start)} ${EVENT_ZONE_LABEL}`
}

/** "Gratuit", "180 €", "27 000 DZD", or "180 € · 27 000 DZD": what the team set. */
export const priceLabel = (price: number, priceDzd = 0): string => {
  const parts = [
    price > 0 ? `${price} €` : null,
    priceDzd > 0 ? `${priceDzd.toLocaleString('fr-FR')} DZD` : null,
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : 'Gratuit'
}

/** A webinar with a price in either currency is paid. */
export const isPaid = (item: { price: number; priceDzd: number }): boolean =>
  item.price > 0 || item.priceDzd > 0

/** The filters of the videos and podcasts section. */
export const MEDIA_FILTERS: [LibraryFilter, string][] = [
  ['video', 'Vidéos'],
  ['podcast', 'Podcasts'],
]

export type LibraryItem = {
  id: string
  /** The address-friendly name of the event, when it has one. */
  slug: string | null
  kind: MediaKind
  title: string
  subtitle: string
  startsAt: string
  endsAt: string
  speakerName: string | null
  speakerRole: string | null
  /** The address of the webinar's replay, the video or the audio. */
  videoUrl: string | null
  /** A webinar's price in euros, and in dinars for Algeria; 0 is none. */
  price: number
  priceDzd: number
  /** Registration can be closed by the team without hiding the event. */
  isRegistrationOpen: boolean
  /** All the places are taken. */
  isFull: boolean
  /** The programme (a key of PROGRAMME_LABELS) and the format of a webinar. */
  programme: string | null
  format: string | null
  /** The picture on the card: the cover, else the video's thumbnail, else a neutral one. */
  image: string
  /** Whether the item has a picture of its own (a cover or a video thumbnail). */
  hasImage: boolean
  /** "Français" or "Arabe", read from the tags of a podcast. */
  language: string | null
  /** The order the team set, inside the type. */
  sortOrder: number
  past: boolean
  tags: string[]
}

/** An address the team typed, kept only when it is a web address. */
export const safeUrl = (value?: string | null): string | null => {
  const raw = (value ?? '').trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : null
  } catch {
    return null
  }
}

const KINDS: MediaKind[] = ['webinar', 'video', 'podcast']

const kindFrom = (
  webinar: Webinar,
  tags: string[],
  videoUrl: string | null,
): MediaKind => {
  const chosen = (webinar as { mediaType?: string }).mediaType
  if (chosen && (KINDS as string[]).includes(chosen)) {
    return chosen as MediaKind
  }
  // Before the type existed: a "podcast" tag, else an address, else a webinar.
  if (tags.some((tag) => fold(tag).includes('podcast'))) return 'podcast'
  return videoUrl ? 'video' : 'webinar'
}

const languageOf = (tags: string[]): string | null => {
  const found = tags.map(fold)
  if (found.some((tag) => tag.startsWith('arabe'))) return 'Arabe'
  if (found.some((tag) => tag.startsWith('fran'))) return 'Français'
  return null
}

export const toLibraryItem = (
  webinar: Webinar,
  now: number = Date.now(),
): LibraryItem => {
  const tags = (webinar.tags ?? [])
    .map((tag) => tag.displayName || tag.slug || '')
    .filter(Boolean)
  const end = Date.parse(webinar.endsAt)
  const start = Date.parse(webinar.startsAt)
  // A video or a podcast has no end of its own: it is over once it has started.
  const over = Number.isNaN(end) ? start : end
  const videoUrl = safeUrl(webinar.videoUrl)
  const kind = kindFrom(webinar, tags, videoUrl)

  return {
    id: webinar.id,
    slug: webinar.slug?.trim() || null,
    kind,
    title: webinar.title,
    subtitle: webinar.subtitle ?? '',
    startsAt: webinar.startsAt,
    endsAt: webinar.endsAt,
    speakerName: webinar.speakerName?.trim() || null,
    speakerRole: webinar.speakerName?.trim()
      ? webinar.speakerRole?.trim() || null
      : null,
    videoUrl,
    price: kind === 'webinar' ? Math.max(0, Number(webinar.price) || 0) : 0,
    priceDzd:
      kind === 'webinar' ? Math.max(0, Number(webinar.priceDzd) || 0) : 0,
    isRegistrationOpen: webinar.isRegistrationOpen !== false,
    isFull: webinar.isFull === true,
    programme:
      kind === 'webinar' &&
      webinar.programme &&
      PROGRAMME_LABELS[webinar.programme]
        ? webinar.programme
        : null,
    format: kind === 'webinar' ? webinar.format?.trim() || null : null,
    image: webinarImage(
      { ...webinar, videoUrl },
      kind === 'podcast' ? '/img/lawassis/personal.jpg' : undefined,
    ),
    hasImage: Boolean(
      webinar.cover?.url || webinar.imageUrl || youtubeThumbnail(videoUrl),
    ),
    language: languageOf(tags),
    sortOrder: Number((webinar as { sortOrder?: number }).sortOrder) || 0,
    past: !Number.isNaN(over) && over < now,
    tags,
  }
}

/** The order the team set, inside each type; the newest first among equals. */
export const sortLibrary = (items: LibraryItem[]): LibraryItem[] =>
  [...items].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder ||
      Date.parse(b.startsAt) - Date.parse(a.startsAt),
  )

/** Search text and every chosen filter must match (the filters narrow together). */
export const filterLibrary = (
  items: LibraryItem[],
  query: string,
  filters: LibraryFilter[],
): LibraryItem[] => {
  const kinds = filters.filter(
    (filter): filter is 'video' | 'podcast' =>
      filter === 'video' || filter === 'podcast',
  )
  return items.filter((item) => {
    if (
      !matchesText(
        `${item.title} ${item.subtitle} ${item.speakerName ?? ''} ${item.tags.join(' ')}`,
        query,
      )
    ) {
      return false
    }
    // Vidéos and Podcasts are alternatives of one another; the date filters narrow.
    if (kinds.length && !kinds.includes(item.kind as 'video' | 'podcast')) {
      return false
    }
    return filters.every((filter) => {
      if (filter === 'passe') return item.past
      if (filter === 'a-venir') return !item.past
      if (filter === 'gratuit') return !isPaid(item)
      if (filter === 'payant') return isPaid(item)
      return true
    })
  })
}

export type LibraryAction =
  | { kind: 'link'; href: string; label: string }
  /** Leads to the event's page, where the registration (and the payment) is. */
  | { kind: 'register'; label: string; href: string }
  | { kind: 'note'; label: string }

/**
 * What the visitor can do with a card.
 *
 *  - an upcoming webinar: "S'inscrire" (with the price when it is paid), which
 *    leads to the event's own page, where registration is made; when it is closed or the
 *    event is full, the card says so;
 *  - a past webinar: "Replay" when it has a replay, else it says it is coming —
 *    there is no registration for an event that is over;
 *  - a video: "Voir"; a podcast: "Écouter".
 *
 * A missing link never becomes a dead button.
 */
/** The page of an event: its details, and where to register and pay. */
export const eventHref = (item: Pick<LibraryItem, 'id'>): string =>
  `/evenements/${item.id}`

export const actionOf = (item: LibraryItem): LibraryAction => {
  if (item.kind === 'webinar') {
    if (item.past) {
      return item.videoUrl
        ? { kind: 'link', href: item.videoUrl, label: 'Replay' }
        : { kind: 'note', label: 'Replay bientôt disponible' }
    }
    if (!item.isRegistrationOpen) {
      return { kind: 'note', label: 'Inscriptions closes' }
    }
    if (item.isFull) return { kind: 'note', label: 'Complet' }
    return {
      kind: 'register',
      href: eventHref(item),
      label: isPaid(item)
        ? `S’inscrire · ${item.price > 0 ? `${item.price} €` : `${item.priceDzd.toLocaleString('fr-FR')} DZD`}`
        : 'S’inscrire',
    }
  }
  if (item.videoUrl) {
    return {
      kind: 'link',
      href: item.videoUrl,
      label: item.kind === 'podcast' ? 'Écouter' : 'Voir',
    }
  }
  return {
    kind: 'note',
    label:
      item.kind === 'podcast'
        ? 'Épisode bientôt disponible'
        : 'Lien bientôt disponible',
  }
}

/** "Amel Benali" -> "AB": the letters in the speaker's circle. */
export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

/**
 * The small label above a card's title: "Juris Meet-up · Rencontre présentielle +
 * live" for a webinar with a programme, else the plain kind.
 */
export const kindOf = (item: LibraryItem): string => {
  if (item.kind === 'podcast') return 'Podcast'
  if (item.kind === 'video') return 'Vidéo'
  if (item.programme) {
    return [PROGRAMME_LABELS[item.programme], item.format]
      .filter(Boolean)
      .join(' · ')
  }
  return item.past ? 'Webinaire' : 'Webinaire à venir'
}
