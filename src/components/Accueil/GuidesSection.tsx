import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import { Article } from '@/api/models/article'
import { flagSrc } from '@/components/Qanoune/countryFlag'

type Props = {
  articles: Article[]
}

const FALLBACK_COVER = '/img/portrait-placeholder.jpg'

/*
 * Real articles from the API, linking to the existing /guides routes. The
 * design's /documentation page does not exist here; this will be pointed at
 * the L'Awasis page once its route is settled.
 */
const GuidesSection = ({ articles }: Props) => {
  if (!articles) return null

  return (
    <section className='ac_wrap ac_section' id='home_blog_section'>
      <div className='ac_head'>
        <div>
          <h2 className='ac_h2'>
            Guides <b>Juridiques</b>
          </h2>
          <p className='ac_lede'>
            Comprendre vos droits dans la zone Euro-Maghreb.
          </p>
        </div>
        <Link href='/guides'>
          <a className='ac_pill'>
            Tous les guides <LuArrowRight aria-hidden='true' />
          </a>
        </Link>
      </div>
      <div className='ac_guides_grid'>
        {articles.map((article) => {
          const href = `/guides/${article.slug}`
          const cover = article.cover ? article.cover.url : article.imageUrl
          const category = article.categories?.[0]?.displayName
          return (
            <article className='ac_guide' key={article.slug}>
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
        })}
      </div>
    </section>
  )
}

export default GuidesSection
