import React from 'react'
import { Fade } from 'react-awesome-reveal'

import { Article } from '@/api/models/article'

import BlogItem from './BlogItem'

type Props = {
  articles: Article[]
}

// These are the authentic covers used by the original Qanoune article feed.
// They are only used when a local/mock cover cannot load; real API covers
// always remain the primary source.
const ORIGINAL_COVERS = [
  'https://api.qanoune.com/yPBn8bz77.png',
  'https://api.qanoune.com/RMUS0pSCz.png',
  'https://api.qanoune.com/Lu68xv5O7.png',
]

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
        <p className='ac_swipe_hint'>Faites glisser pour voir les articles</p>
        <div
          className='row home_blog_scroller'
          tabIndex={0}
          aria-label='Guides juridiques, défilement horizontal sur mobile'
        >
          {articles.map((article, index) => (
            <BlogItem
              key={article.slug}
              article={article}
              className='col-sm-12 col-md-6 col-lg-4'
              fallbackImage={ORIGINAL_COVERS[index % ORIGINAL_COVERS.length]}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomeBlogSection
