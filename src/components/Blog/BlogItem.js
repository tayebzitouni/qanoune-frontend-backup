import React from 'react'
import { FaArrowRight, FaClock, FaCommentAlt } from 'react-icons/fa'
import Link from 'next/link'

const BlogItem = (props) => {
  let { blog, className } = props

  const options = {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }

  const articleDate = new Date(blog.publishedAt).toLocaleDateString(
    'fr-FR',
    options,
  )
  const URL = `/guides/${blog.slug}`

  return (
    <div className={className}>
      <div className='h_blog_item'>
        {blog.country && blog.country !== 'ALL' ? (
          <div className='blog_flag'>
            <img src={`/img/flags/${blog.country}.png`} alt={blog.country} />
          </div>
        ) : (
          ''
        )}

        <Link href={URL}>
          <a>
            <div className='blog-cover'>
              {blog.imageUrl ? (
                <img src={blog.imageUrl} alt={blog.title} />
              ) : (
                <img
                  src='https://dummyimage.com/640x500/eee/aaa'
                  alt={blog.title}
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
            <h3>{blog.title}</h3>
          </Link>
          <p>{blog.description}</p>
          <div className='devider'></div>
          <div className='post-info-bottom'>
            <Link href={URL}>
              <a className='post-info-comments'>
                <FaCommentAlt />
                &nbsp;
                <span>{blog.comments.length}</span>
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
