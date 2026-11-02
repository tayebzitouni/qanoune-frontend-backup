import { describe, expect, it } from 'vitest'

import {
  FALLBACK_WEBINAR_IMAGE,
  webinarImage,
  youtubeIdOf,
  youtubeThumbnail,
} from '@/components/Webinar/image'

describe('webinar card image', () => {
  it('finds the id in every common YouTube address', () => {
    expect(youtubeIdOf('https://www.youtube.com/watch?v=MZQp6XMK1Hk')).toBe(
      'MZQp6XMK1Hk',
    )
    expect(youtubeIdOf('https://youtu.be/MZQp6XMK1Hk?t=4')).toBe('MZQp6XMK1Hk')
    expect(youtubeIdOf('https://www.youtube.com/embed/MZQp6XMK1Hk')).toBe(
      'MZQp6XMK1Hk',
    )
    expect(youtubeIdOf('https://example.com/watch?v=MZQp6XMK1Hk')).toBeNull()
    expect(youtubeIdOf('not a url')).toBeNull()
    expect(youtubeIdOf(undefined)).toBeNull()
  })

  it('uses the cover first, then the thumbnail of the video, then a neutral picture', () => {
    const video = 'https://www.youtube.com/watch?v=MZQp6XMK1Hk'
    expect(
      webinarImage({ cover: { url: '/uploads/a.png' }, videoUrl: video }),
    ).toBe('/uploads/a.png')
    expect(webinarImage({ imageUrl: '/old.png', videoUrl: video })).toBe(
      '/old.png',
    )
    expect(webinarImage({ videoUrl: video })).toBe(youtubeThumbnail(video))
    expect(webinarImage({ videoUrl: video })).toContain('MZQp6XMK1Hk')
    expect(webinarImage({})).toBe(FALLBACK_WEBINAR_IMAGE)
    expect(
      webinarImage({ cover: null, videoUrl: 'https://example.com/x' }),
    ).toBe(FALLBACK_WEBINAR_IMAGE)
  })
})
