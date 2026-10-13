import Link from 'next/link'
import React from 'react'

import { Article } from '@/api/models/article'

import { articleCoverUrl } from './articleMedia'

type Props = {
  post: Article
}
const BlogItem = ({ post }: Props) => {
  const { publishedAt, author, title, slug } = post
  const articleDate = new Date(publishedAt).toLocaleDateString('fr-FR', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const image = articleCoverUrl(post)
  const authorName = author ? `${author.firstName} ${author.lastName}` : 'Admin'
  return (
    <div className='media post_item'>
      {image ? (
        <img
          src={image}
          alt={title}
          onError={(event) => {
            if (!event.currentTarget.src.endsWith('/img/presentation.png')) {
              event.currentTarget.src = '/img/presentation.png'
            }
          }}
        />
      ) : (
        <img src='/img/presentation.png' alt={title} />
      )}
      <div className='media-body'>
        <Link href={`/guides/${slug}`}>
          <a>
            <h3 className='f_size_16 f_p f_400'>{title}</h3>
          </a>
        </Link>
        <div className='entry_post_info'>
          <span>
            {authorName} | {articleDate}
          </span>
        </div>
      </div>
    </div>
  )
}

type ListProps = {
  articles: Article[]
}
const BlogRecentPosts = ({ articles }: ListProps) => {
  const recent = articles.slice(0, 3)
  return (
    <div className='widget sidebar_widget widget_recent_post mt_60'>
      <div className='widget_title'>
        <h3 className='f_p f_size_20 t_color3'>Articles récents</h3>
        <div className='border_bottom'></div>
      </div>
      {recent.map((post) => (
        <BlogItem post={post} key={post.id} />
      ))}
    </div>
  )
}
export default BlogRecentPosts
