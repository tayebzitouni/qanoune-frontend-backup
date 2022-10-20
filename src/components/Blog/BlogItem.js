import React from 'react'
import { FaArrowRight, FaClock, FaCommentAlt } from 'react-icons/fa'
import { Link } from 'react-router-dom'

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

        <Link to={`/guides/${id}`}>
          {image ? (
            <img src={image} alt={title} />
          ) : (
            <img src='https://dummyimage.com/640x500/eee/aaa' alt={title} />
          )}
        </Link>
        <div className='h_blog_admin'>
          <div className='content'>
            <Link to={`/guides/${id}`} className='admin_name'>
              {/* {authorName || 'By Qanoune'} */}
            </Link>
            <Link to={`/guides/${id}`} className='post_time2'>
              <FaClock />
              &nbsp;
              {articleDate}
            </Link>
          </div>
        </div>
        <div className='h_blog_content'>
          <Link to={`/guides/${id}`}>
            <h3>{title}</h3>
          </Link>
          <p>{description}</p>
          <div className='devider'></div>
          <div className='post-info-bottom'>
            <Link to={`/guides/${id}`} className='post-info-comments'>
              <FaCommentAlt />
              &nbsp;
              <span>{comments}</span>
            </Link>
            <Link to={`/guides/${id}`} className='learn_btn_two'>
              Voir Détail&nbsp;
              <FaArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
export default BlogItem
