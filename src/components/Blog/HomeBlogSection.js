import React, { useEffect } from 'react'
import { Fade } from 'react-awesome-reveal'
import BlogItem from './BlogItem'

const HomeBlogSection = ({ fetchArticles, articles }) => {
  useEffect(() => {
    fetchArticles({ pageSize: 3 })
  }, [fetchArticles])

  return (
    <section className='h_blog_area sec_pad'>
      <div className='container'>
        <div className={`hosting_title max_width text-center`}>
          <Fade direction='up' duration={1300}>
            <h2 className={`f_p f_size_30 l_height50 f_400`}>
              Guides <b>Juridiques</b>
            </h2>
          </Fade>
        </div>
        <div className='row'>
          {articles.map((article) => (
            <BlogItem
              id={article.slug}
              key={article.slug}
              image={article.imageUrl}
              title={article.title}
              description={article.subtitle}
              publishedAt={article.publishedAt}
              adminName='Admin'
              comments={
                article.comments
                  ? `${article.comments.length} Comments`
                  : '0 Comments'
              }
              country={article.country}
              className='col-sm-12 col-md-6 col-lg-4'
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomeBlogSection
