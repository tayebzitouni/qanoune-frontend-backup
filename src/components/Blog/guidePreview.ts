/**
 * Handing a guide that is not published yet to the page that previews it.
 *
 * The draft is kept in the browser's session storage (never sent anywhere) and
 * read by /guides/apercu, which draws it with the same layout as a published
 * guide. It lives for the tab's session only.
 */

export const GUIDE_PREVIEW_KEY = 'qanoune:guide-preview'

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
}

export const saveGuidePreview = (draft: GuideDraft): boolean => {
  try {
    window.sessionStorage.setItem(GUIDE_PREVIEW_KEY, JSON.stringify(draft))
    return true
  } catch {
    // Storage blocked or full: the caller says the preview is unavailable.
    return false
  }
}

export const loadGuidePreview = (): GuideDraft | null => {
  try {
    const raw = window.sessionStorage.getItem(GUIDE_PREVIEW_KEY)
    if (!raw) return null
    const draft = JSON.parse(raw) as Partial<GuideDraft>
    if (typeof draft.title !== 'string' || typeof draft.content !== 'string') {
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
    }
  } catch {
    return null
  }
}

/** A comma-separated field as a list. */
export const listOf = (value: string): string[] =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

/**
 * The chosen cover as a small JPEG data URL, so it fits session storage and can
 * be shown in another tab. Null when the browser cannot read the file.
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
