import { Article } from '@/api/models/article'

const LEGACY_STORAGE_HOST = 'stg-qanoune-storage.s3.us-east-2.amazonaws.com'
const PUBLIC_MEDIA_ORIGIN = 'https://api.qanoune.com'

/** Old article records still point to a private S3 bucket (403). The same
 * public files are served by the Qanoune media host. Other URLs stay intact. */
export const publicArticleMediaUrl = (source?: string | null): string => {
  if (!source) return ''
  try {
    const url = new URL(source)
    if (
      process.env.NEXT_PUBLIC_USE_MOCK_API === 'true' &&
      url.hostname === 'loremflickr.com'
    ) {
      return '/img/presentation.png'
    }
    if (url.hostname !== LEGACY_STORAGE_HOST) return source
    return `${PUBLIC_MEDIA_ORIGIN}${url.pathname}`
  } catch {
    return source
  }
}

export const articleCoverUrl = (article: Article): string =>
  publicArticleMediaUrl(article.cover?.url || article.imageUrl)

export const publicArticleContent = (html: string): string =>
  html.replace(
    /https:\/\/stg-qanoune-storage\.s3\.us-east-2\.amazonaws\.com\/[\w./%~-]+/gi,
    (source) => publicArticleMediaUrl(source),
  )
