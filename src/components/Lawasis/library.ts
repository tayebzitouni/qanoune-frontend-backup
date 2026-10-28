import { Webinar } from '@/api/models/webinar'

import { fold, matchesText } from './text'

/*
 * The webinar, video and podcast library of LawAssis.
 *
 * Everything in it is added from the back-office (Webinaires & vidéos): a title,
 * a date, a price, a link to the video or to the registration. This turns an
 * event as the API returns it into what a card needs, and decides what the
 * visitor can do with it. Pure, so the rules are tested without a page.
 */

export type LibraryFilter =
  | 'passe'
  | 'a-venir'
  | 'gratuit'
  | 'payant'
  | 'podcast'

export const LIBRARY_FILTERS: [LibraryFilter, string][] = [
  ['passe', 'Passé'],
  ['a-venir', 'À venir'],
  ['gratuit', 'Gratuits'],
  ['payant', 'Payants'],
  ['podcast', 'Podcasts'],
]

export type LibraryItem = {
  id: string
  title: string
  subtitle: string
  startsAt: string
  endsAt: string
  price: number
  speakerName: string | null
  speakerRole: string | null
  videoUrl: string | null
  registerUrl: string | null
  isPodcast: boolean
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

  return {
    id: webinar.id,
    title: webinar.title,
    subtitle: webinar.subtitle ?? '',
    startsAt: webinar.startsAt,
    endsAt: webinar.endsAt,
    price: Number(webinar.price) > 0 ? Number(webinar.price) : 0,
    speakerName: webinar.speakerName?.trim() || null,
    speakerRole: webinar.speakerRole?.trim() || null,
    videoUrl: safeUrl(webinar.videoUrl),
    registerUrl: safeUrl(webinar.calendlyEvent),
    isPodcast: tags.some((tag) => fold(tag).includes('podcast')),
    past: !Number.isNaN(over) && over < now,
    tags,
  }
}

/** Newest first: what was added last is what a visitor looks for first. */
export const sortLibrary = (items: LibraryItem[]): LibraryItem[] =>
  [...items].sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))

/** Search text and every chosen filter must match (the filters narrow together). */
export const filterLibrary = (
  items: LibraryItem[],
  query: string,
  filters: LibraryFilter[],
): LibraryItem[] => {
  return items.filter((item) => {
    if (
      !matchesText(
        `${item.title} ${item.subtitle} ${item.tags.join(' ')}`,
        query,
      )
    ) {
      return false
    }
    return filters.every((filter) => {
      if (filter === 'passe') return item.past
      if (filter === 'a-venir') return !item.past
      if (filter === 'gratuit') return item.price === 0
      if (filter === 'payant') return item.price > 0
      return item.isPodcast
    })
  })
}

export type LibraryAction =
  | { kind: 'link'; href: string; label: string }
  | { kind: 'note'; label: string }

/** What the visitor can do with a card: open its video, register, or wait. */
export const actionOf = (item: LibraryItem): LibraryAction => {
  if (item.videoUrl) {
    return {
      kind: 'link',
      href: item.videoUrl,
      label: item.isPodcast ? 'Écouter' : 'Regarder',
    }
  }
  if (!item.past && item.registerUrl) {
    return {
      kind: 'link',
      href: item.registerUrl,
      label: item.price > 0 ? `S’inscrire · ${item.price} €` : 'S’inscrire',
    }
  }
  return {
    kind: 'note',
    label: item.past
      ? 'Replay bientôt disponible'
      : 'Inscriptions bientôt ouvertes',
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

/** The small label above a card's title. */
export const kindOf = (item: LibraryItem): string => {
  if (item.isPodcast) return 'Podcast'
  if (item.past) return item.videoUrl ? 'Vidéo' : 'Webinaire terminé'
  return 'Webinaire à venir'
}
