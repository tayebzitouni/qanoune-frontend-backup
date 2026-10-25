/**
 * Handing a guide that is not published yet to the page that previews it.
 *
 * The draft never leaves the browser. Each click on "Prévisualiser" stores the
 * draft under its OWN id and opens /guides/apercu?d=<id>, so the preview page
 * can only ever read the draft that click produced.
 *
 * Why not session storage, as before: the preview tab has to be opened inside
 * the click (browsers refuse a tab opened after an await), which is before the
 * draft is saved. A tab opened that way starts with a COPY of the opener's
 * session storage taken at that instant, so it read the previous preview — or
 * nothing — and never the draft just written. Local storage is shared by the two
 * tabs, and the id removes any doubt about which draft is meant.
 */

export const GUIDE_PREVIEW_PREFIX = 'qanoune:guide-preview:'

/** A draft older than this is forgotten the next time one is saved. */
const MAX_AGE_MS = 6 * 60 * 60 * 1000
/** Drafts kept at once: the last few previews, not every one ever made. */
const MAX_DRAFTS = 8

export type GuideAuthor = {
  id?: string
  firstName: string
  lastName: string
  profession?: string | null
  description?: string | null
}

export type GuideDraft = {
  title: string
  subtitle: string
  country: string
  categories: string[]
  tags: string[]
  /** The HTML the editor produced. */
  content: string
  /** An image address or a small data URL; empty when there is no cover. */
  coverUrl: string
  /** Who wrote the guide being edited; absent for a new guide. */
  author?: GuideAuthor | null
}

type Stored = { savedAt: number; draft: GuideDraft }

const storage = (): Storage | null => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** A fresh id for one preview. */
export const newPreviewId = (): string => {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  return random
}

const forgetStale = (store: Storage, now: number): void => {
  const kept: { key: string; savedAt: number }[] = []
  for (let index = store.length - 1; index >= 0; index -= 1) {
    const key = store.key(index)
    if (key && key.startsWith(GUIDE_PREVIEW_PREFIX)) {
      let savedAt = 0
      try {
        savedAt =
          (JSON.parse(store.getItem(key) ?? '{}') as Stored).savedAt ?? 0
      } catch {
        savedAt = 0
      }
      if (now - savedAt > MAX_AGE_MS) store.removeItem(key)
      else kept.push({ key, savedAt })
    }
  }
  kept
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(MAX_DRAFTS - 1) // room for the one about to be saved
    .forEach(({ key }) => store.removeItem(key))
}

/** Stores the draft and returns the id to open the preview with, or null. */
export const saveGuidePreview = (
  draft: GuideDraft,
  now: number = Date.now(),
): string | null => {
  const store = storage()
  if (!store) return null
  try {
    forgetStale(store, now)
    const id = newPreviewId()
    // A typed variable, not `satisfies`: the site's compiler does not know it.
    const stored: Stored = { savedAt: now, draft }
    store.setItem(`${GUIDE_PREVIEW_PREFIX}${id}`, JSON.stringify(stored))
    return id
  } catch {
    // Storage blocked or full: the caller says the preview is unavailable.
    return null
  }
}

/** The draft saved under this id, or null when there is none. */
export const loadGuidePreview = (id: string | null): GuideDraft | null => {
  if (!id) return null
  const store = storage()
  if (!store) return null
  try {
    const raw = store.getItem(`${GUIDE_PREVIEW_PREFIX}${id}`)
    if (!raw) return null
    const draft = (JSON.parse(raw) as Partial<Stored>).draft
    if (
      !draft ||
      typeof draft.title !== 'string' ||
      typeof draft.content !== 'string'
    ) {
      return null
    }
    return {
      title: draft.title,
      subtitle: draft.subtitle ?? '',
      country: draft.country ?? '',
      categories: Array.isArray(draft.categories) ? draft.categories : [],
      tags: Array.isArray(draft.tags) ? draft.tags : [],
      content: draft.content,
      coverUrl: draft.coverUrl ?? '',
      author: draft.author ?? null,
    }
  } catch {
    return null
  }
}

/** The address the preview of this draft opens at. */
export const previewUrl = (id: string): string =>
  `/guides/apercu?d=${encodeURIComponent(id)}`

/** A comma-separated field as a list. */
export const listOf = (value: string): string[] =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

/**
 * The chosen cover as a small JPEG data URL, so it fits storage and can be shown
 * in another tab. Null when the browser cannot read the file.
 */
export const coverDataUrl = async (file: File): Promise<string | null> => {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')
    if (!context) return null
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.8)
  } catch {
    return null
  }
}
