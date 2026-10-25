import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  GUIDE_PREVIEW_PREFIX,
  GuideDraft,
  loadGuidePreview,
  previewUrl,
  saveGuidePreview,
} from '@/components/Blog/guidePreview'

const draft = (title: string, over: Partial<GuideDraft> = {}): GuideDraft => ({
  title,
  subtitle: `Sous-titre de ${title}`,
  country: 'DZA',
  categories: ['Droit du travail'],
  tags: ['contrat'],
  content: `<p>Contenu de ${title}</p>`,
  coverUrl: '',
  author: null,
  ...over,
})

const keys = (): string[] =>
  Object.keys(window.localStorage).filter((key) =>
    key.startsWith(GUIDE_PREVIEW_PREFIX),
  )

beforeEach(() => window.localStorage.clear())
afterEach(() => window.localStorage.clear())

describe('previewing a guide', () => {
  it('shows the draft that was just saved, by the id its preview was opened with', () => {
    const id = saveGuidePreview(draft('Guide A')) as string
    expect(loadGuidePreview(id)?.title).toBe('Guide A')
    expect(loadGuidePreview(id)?.content).toBe('<p>Contenu de Guide A</p>')
  })

  it('never shows the previous guide: each preview has its own id and its own draft', () => {
    const a = saveGuidePreview(draft('Guide A')) as string
    const b = saveGuidePreview(draft('Guide B')) as string
    const a2 = saveGuidePreview(
      draft('Guide A modifié', { content: '<p>Nouveau</p>' }),
    ) as string

    expect(new Set([a, b, a2]).size).toBe(3)
    expect(loadGuidePreview(b)?.title).toBe('Guide B')
    expect(loadGuidePreview(a2)?.title).toBe('Guide A modifié')
    expect(loadGuidePreview(a2)?.content).toBe('<p>Nouveau</p>')
    // The first one is still what it was: nothing was overwritten.
    expect(loadGuidePreview(a)?.title).toBe('Guide A')
  })

  it('shows nothing for an id that was never saved, rather than another guide', () => {
    saveGuidePreview(draft('Guide A'))
    expect(loadGuidePreview('does-not-exist')).toBeNull()
    expect(loadGuidePreview(null)).toBeNull()
    expect(loadGuidePreview('')).toBeNull()
  })

  it('keeps every visible field: title, content, image, author, category, country, tags', () => {
    const id = saveGuidePreview(
      draft('Guide C', {
        coverUrl: 'https://staging.qanoune.com/x.jpg',
        country: 'FRA',
        categories: ['Droit des affaires', 'Fiscalité'],
        tags: ['sas', 'statuts'],
        author: {
          id: 'acc-1',
          firstName: 'Cabinet',
          lastName: 'Démo',
          profession: 'Avocat',
          description: null,
        },
      }),
    ) as string
    const loaded = loadGuidePreview(id)
    expect(loaded?.coverUrl).toBe('https://staging.qanoune.com/x.jpg')
    expect(loaded?.country).toBe('FRA')
    expect(loaded?.categories).toEqual(['Droit des affaires', 'Fiscalité'])
    expect(loaded?.tags).toEqual(['sas', 'statuts'])
    expect(loaded?.author?.firstName).toBe('Cabinet')
    expect(loaded?.author?.profession).toBe('Avocat')
  })

  it('opens at an address carrying the id', () => {
    expect(previewUrl('abc-123')).toBe('/guides/apercu?d=abc-123')
  })

  it('forgets drafts older than six hours when a new one is saved', () => {
    const now = Date.now()
    const old = saveGuidePreview(draft('Vieux'), now - 7 * 3_600_000) as string
    const fresh = saveGuidePreview(draft('Frais'), now) as string
    expect(loadGuidePreview(old)).toBeNull()
    expect(loadGuidePreview(fresh)?.title).toBe('Frais')
  })

  it('keeps only the last few previews', () => {
    const now = Date.now()
    const ids = Array.from(
      { length: 12 },
      (_, index) =>
        saveGuidePreview(draft(`Guide ${index}`), now + index) as string,
    )
    expect(keys().length).toBeLessThanOrEqual(8)
    expect(loadGuidePreview(ids[11])?.title).toBe('Guide 11')
    expect(loadGuidePreview(ids[0])).toBeNull()
  })

  it('is shared storage: a second tab reads what the first one wrote', () => {
    // Local storage is the one thing two tabs of the site have in common — the
    // session storage the preview used before was copied, not shared.
    const id = saveGuidePreview(draft('Guide A')) as string
    const raw = window.localStorage.getItem(`${GUIDE_PREVIEW_PREFIX}${id}`)
    expect(raw).toContain('Guide A')
    expect(
      window.sessionStorage.getItem(`${GUIDE_PREVIEW_PREFIX}${id}`),
    ).toBeNull()
  })

  it('refuses malformed stored drafts', () => {
    window.localStorage.setItem(`${GUIDE_PREVIEW_PREFIX}bad`, '{not json')
    window.localStorage.setItem(
      `${GUIDE_PREVIEW_PREFIX}empty`,
      JSON.stringify({ savedAt: Date.now(), draft: { title: 3 } }),
    )
    expect(loadGuidePreview('bad')).toBeNull()
    expect(loadGuidePreview('empty')).toBeNull()
  })
})
