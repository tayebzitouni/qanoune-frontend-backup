import React from 'react'
import { Fade } from 'react-awesome-reveal'

import { Article } from '@/api/models/article'

import BlogItem from './BlogItem'

type Props = {
  articles: Article[]
}
const HomeBlogSection = ({ articles }: Props) => {
  if (!articles) return <></>
  return (
    <section className='h_blog_area sec_pad' id='home_blog_section'>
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
              key={article.slug}
              article={article}
              className='col-sm-12 col-md-6 col-lg-4'
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomeBlogSection
