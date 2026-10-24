import { parse } from 'node-html-parser'
import { useEffect, useState } from 'react'
import React from 'react'
import { v4 as uuidv4 } from 'uuid'

import { Article } from '@/api/models/article'
import ArticleComments from '@/components/Blog/ArticleComments'
import Author from '@/components/Blog/Author'
import BlogShare from '@/components/Blog/BlogShare'
import Breadcrumb from '@/components/Section/Breadcrumb'

import { articleCoverUrl, publicArticleContent } from './articleMedia'
import ContentTable from './ContentTable'

type Props = {
  blog: Article
  url: string
  /** Drawn from an unpublished draft: no comments, no sharing. */
  preview?: boolean
}

// https://stackoverflow.com/questions/7394748/whats-the-right-way-to-decode-a-string-that-has-special-html-entities-in-it?lq=1
const decodeHtml = (html: string) => {
  const txt = document?.createElement('textarea')
  txt.innerHTML = html
  return txt.value
}

const BlogPage = ({ blog, url, preview = false }: Props) => {
  const { id, author, title, content, slug } = blog
  const commentsCount = blog.commentsCount ?? blog.comments?.length ?? 0
  const image = articleCoverUrl(blog)
  const repairedContent = publicArticleContent(content)

  const publishedAt = new Date(blog.publishedAt)
  const month = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
  }).format(publishedAt)
  const day = publishedAt.getDate()

  const articleDate = {
    month,
    day,
  }
  const authorName = `${author.firstName} ${author.lastName}`

  const rawContent = parse(repairedContent)

  const [headers, setHeaders] = useState<string[]>([])

  useEffect(() => {
    const h = []
    for (const node of rawContent.getElementsByTagName('h2')) {
      const id = uuidv4()
      node.setAttribute('id', id)
      node.classList.add('anchor')
      h.push({ id, text: decodeHtml(node.innerText) })
    }
    setHeaders(h)
  }, [])

  return (
    <>
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Guides juridique'
        description={title}
      />

      <section className='blog_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-8 blog_sidebar_left'>
              <div className='blog_single mb_50'>
                <img
                  className='img-fluid'
                  src={image || '/img/presentation.png'}
                  alt={title}
                  onError={(event) => {
                    if (
                      !event.currentTarget.src.endsWith('/img/presentation.png')
                    ) {
                      event.currentTarget.src = '/img/presentation.png'
                    }
                  }}
                />

                <div className='blog_content'>
                  <div className='post_date'>
                    <h2>
                      {articleDate.day} <span>{articleDate.month}</span>
                    </h2>
                  </div>
                  <div className='entry_post_info'>
                    By: <a>{authorName}</a>
                    <a href='#art_comments_title'>
                      {commentsCount} commentaire{commentsCount > 1 ? 's' : ''}
                    </a>
                  </div>
                  <h5 className='f_p f_size_20 f_500 t_color mb-30'>{title}</h5>
                  <div
                    className='f_400 mb-30'
                    id='content'
                    dangerouslySetInnerHTML={{ __html: repairedContent }}
                  />
                  {!preview && <BlogShare articleUrl={url} slug={slug} />}

                  <Author account={author} />
                </div>
              </div>
              {preview ? (
                <p className='art_comments_empty'>
                  Les commentaires apparaîtront ici une fois le guide publié.
                </p>
              ) : (
                <ArticleComments articleId={id} initial={blog.comments || []} />
              )}
            </div>
            <ContentTable headers={headers} />
          </div>
        </div>
      </section>
    </>
  )
}

export default BlogPage
