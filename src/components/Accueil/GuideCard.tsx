import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import { Article } from '@/api/models/article'
import { flagSrc } from '@/components/Qanoune/countryFlag'

const FALLBACK_COVER = '/img/portrait-placeholder.jpg'

/*
 * A real article, linking to the existing /guides/[slug] route. Shared by the
 * home page and the L'Awasis page.
 */
const GuideCard = ({ article }: { article: Article }) => {
  const href = `/guides/${article.slug}`
  const cover = article.cover ? article.cover.url : article.imageUrl
  const category = article.categories?.[0]?.displayName

  return (
    <article className='ac_guide'>
      <Link href={href}>
        <a tabIndex={-1} aria-hidden='true'>
          <img
            className='ac_guide_cover'
            src={cover || FALLBACK_COVER}
            alt=''
            loading='lazy'
          />
        </a>
      </Link>
      <div className='ac_guide_body'>
        <div className='ac_guide_meta'>
          {category ? (
            <span className='ac_guide_tag'>{category}</span>
          ) : (
            <span />
          )}
          {article.country ? (
            <img
              className='ac_flag'
              src={flagSrc(article.country)}
              alt={`Drapeau ${article.country}`}
              title={article.country}
            />
          ) : null}
        </div>
        <h3>
          <Link href={href}>
            <a>{article.title}</a>
          </Link>
        </h3>
        <p>{article.subtitle}</p>
        <div className='ac_guide_foot'>
          <Link href={href}>
            <a>
              Lire le guide <LuArrowRight aria-hidden='true' />
            </a>
          </Link>
        </div>
      </div>
    </article>
  )
}

export default GuideCard
