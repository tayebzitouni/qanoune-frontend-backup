/*
 * The picture on a webinar / video / podcast card.
 *
 * The team uploads a cover for an event; a recording that points at a YouTube video
 * (the videos and podcasts of the library) usually has none, and the card showed a
 * broken image with its title as alt text. The cover wins; without one the video's
 * own YouTube thumbnail is used (the picture YouTube itself shows for it), and
 * without a video a neutral picture of the site, so a card is never broken.
 */
export const FALLBACK_WEBINAR_IMAGE = '/img/lawassis/law.jpg'

/** The id in a YouTube address (watch?v=…, youtu.be/…, /embed/…, /shorts/…), or null. */
export const youtubeIdOf = (url?: string | null): string | null => {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = parsed.pathname.slice(1)
    else if (host.endsWith('youtube.com')) {
      id =
        parsed.searchParams.get('v') ||
        parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ||
        null
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null
  } catch {
    return null
  }
}

export const youtubeThumbnail = (url?: string | null): string | null => {
  const id = youtubeIdOf(url)
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
}

export const webinarImage = (
  webinar: {
    cover?: { url?: string | null } | null
    imageUrl?: string | null
    videoUrl?: string | null
  },
  /** What to show when there is no cover and no video thumbnail. */
  fallback: string = FALLBACK_WEBINAR_IMAGE,
): string =>
  webinar.cover?.url ||
  webinar.imageUrl ||
  youtubeThumbnail(webinar.videoUrl) ||
  fallback
