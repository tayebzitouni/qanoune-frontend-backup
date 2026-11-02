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
 * Nothing here is paid for or registered for (the events module holds no
 * registrations and no payment refers to an event): a card opens its content, that
 * is all — "Voir" for a webinar or a video, "Écouter" for a podcast.
 */

export type MediaKind = 'webinar' | 'video' | 'podcast'

export type LibraryFilter = 'passe' | 'a-venir' | 'video' | 'podcast'

/** The filters of the webinars section. */
export const WEBINAR_FILTERS: [LibraryFilter, string][] = [
  ['passe', 'Passé'],
  ['a-venir', 'À venir'],
]

/** The filters of the videos and podcasts section. */
export const MEDIA_FILTERS: [LibraryFilter, string][] = [
  ['video', 'Vidéos'],
  ['podcast', 'Podcasts'],
]

export type LibraryItem = {
  id: string
  kind: MediaKind
  title: string
  subtitle: string
  startsAt: string
  endsAt: string
  speakerName: string | null
  speakerRole: string | null
  /** The address of the webinar, the video or the audio. */
  videoUrl: string | null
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
      return true
    })
  })
}

export type LibraryAction =
  | { kind: 'link'; href: string; label: string }
  | { kind: 'note'; label: string }

/**
 * What the visitor can do with a card: open its content. "Voir" for a webinar or a
 * video, "Écouter" for a podcast; no registration, whatever the date. With no
 * address yet there is nothing to open, and the card says so.
 */
export const actionOf = (item: LibraryItem): LibraryAction => {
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

/** The small label above a card's title. */
export const kindOf = (item: LibraryItem): string => {
  if (item.kind === 'podcast') return 'Podcast'
  if (item.kind === 'video') return 'Vidéo'
  return item.past ? 'Webinaire' : 'Webinaire à venir'
}
