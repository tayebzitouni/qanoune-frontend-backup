import Link from 'next/link'
import React from 'react'
import { FaArrowRight, FaClock, FaCommentAlt } from 'react-icons/fa'

import { Article } from '@/api/models/article'

type Props = {
  article: Article
  className: string
  fallbackImage?: string
}

const BlogItem = (props: Props) => {
  const { article, className, fallbackImage } = props
  const {
    cover,
    imageUrl,
    publishedAt,
    slug,
    country,
    title,
    subtitle,
    commentsCount,
  } = article

  const image = cover ? cover.url : imageUrl
  const resolvedImage =
    process.env.NEXT_PUBLIC_USE_MOCK_API === 'true' && fallbackImage
      ? fallbackImage
      : image || fallbackImage

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }

  const articleDate = new Date(publishedAt).toLocaleDateString('fr-FR', options)
  const URL = `/guides/${slug}`

  return (
    <div className={className}>
      <div className='h_blog_item'>
        {country && (
          <div className='blog_flag'>
            <img
              src={`/img/flags/${country.toUpperCase()}.png`}
              alt={country}
              width='25'
              height='25'
            />
          </div>
        )}

        <Link href={URL}>
          <a>
            <div className='blog-cover'>
              {resolvedImage ? (
                <img
                  src={resolvedImage}
                  alt={title}
                  onError={(event) => {
                    if (
                      fallbackImage &&
                      event.currentTarget.src !== fallbackImage
                    ) {
                      event.currentTarget.src = fallbackImage
                    }
                  }}
                />
              ) : (
                <img
                  src={
                    fallbackImage || 'https://dummyimage.com/640x500/eee/aaa'
                  }
                  alt={title}
                />
              )}
            </div>
          </a>
        </Link>
        <div className='h_blog_admin'>
          <div className='content'>
            <Link href={URL}>
              <a className='admin_name'></a>
              {/* {authorName || 'By Qanoune'} */}
            </Link>
            <span className='post_time2'>
              <FaClock />
              &nbsp;
              {articleDate}
            </span>
          </div>
        </div>
        <div className='h_blog_content'>
          <Link href={URL}>
            <h3>{title}</h3>
          </Link>
          <p>{subtitle}</p>
          <div className='devider'></div>
          <div className='post-info-bottom'>
            <Link href={URL}>
              <a className='post-info-comments'>
                <FaCommentAlt />
                &nbsp;
                <span>{commentsCount}</span>
              </a>
            </Link>
            <Link href={URL}>
              <a className='learn_btn_two'>
                Voir Détail&nbsp;
                <FaArrowRight />
              </a>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
export default BlogItem
