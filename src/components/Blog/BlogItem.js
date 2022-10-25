import React from 'react'
import { FaArrowRight, FaClock, FaCommentAlt } from 'react-icons/fa'
import Link from 'next/link'

const BlogItem = (props) => {
  let {
    id,
    image,
    title,
    description,
    publishedAt,
    comments,
    country,
    className,
  } = props

  const options = {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }

  const articleDate = new Date(publishedAt).toLocaleDateString('fr-FR', options)

  return (
    <div className={className} key={id}>
      <div className='h_blog_item'>
        {country && country !== 'ALL' ? (
          <div className='blog_flag'>
            <img src={`/img/flags/${country}.png`} alt={country} />
          </div>
        ) : (
          ''
        )}

        <Link href={`/guides/${id}`}>
          {image ? (
            <img src={image} alt={title} />
          ) : (
            <img src='https://dummyimage.com/640x500/eee/aaa' alt={title} />
          )}
        </Link>
        <div className='h_blog_admin'>
          <div className='content'>
            <Link href={`/guides/${id}`}>
              <a className='admin_name'></a>
              {/* {authorName || 'By Qanoune'} */}
            </Link>
            <Link href={`/guides/${id}`}>
              <a className='post_time2'>
                <FaClock />
                &nbsp;
                {articleDate}
              </a>
            </Link>
          </div>
        </div>
        <div className='h_blog_content'>
          <Link href={`/guides/${id}`}>
            <h3>{title}</h3>
          </Link>
          <p>{description}</p>
          <div className='devider'></div>
          <div className='post-info-bottom'>
            <Link href={`/guides/${id}`}>
              <a className='post-info-comments'>
                <FaCommentAlt />
                &nbsp;
                <span>{comments}</span>
              </a>
            </Link>
            <Link href={`/guides/${id}`}>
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
