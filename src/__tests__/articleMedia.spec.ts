import { describe, expect, it } from 'vitest'

import {
  articleCoverUrl,
  publicArticleContent,
  publicArticleMediaUrl,
} from '@/components/Blog/articleMedia'

const oldUrl =
  'https://stg-qanoune-storage.s3.us-east-2.amazonaws.com/yPBn8bz77.png'
const publicUrl = 'https://api.qanoune.com/yPBn8bz77.png'

describe('article media URLs', () => {
  it('repairs legacy private-bucket covers on article pages', () => {
    expect(publicArticleMediaUrl(oldUrl)).toBe(publicUrl)
    expect(articleCoverUrl({ cover: { url: oldUrl } } as never)).toBe(publicUrl)
  })

  it('repairs embedded article images without changing other links', () => {
    expect(
      publicArticleContent(
        `<img src="${oldUrl}"><a href="https://example.com">x</a>`,
      ),
    ).toBe(`<img src="${publicUrl}"><a href="https://example.com">x</a>`)
    expect(publicArticleMediaUrl('https://example.com/photo.png')).toBe(
      'https://example.com/photo.png',
    )
  })
})
