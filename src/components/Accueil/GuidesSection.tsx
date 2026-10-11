import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import { Article } from '@/api/models/article'

import GuideCard from './GuideCard'

type Props = {
  articles: Article[]
}

/*
 * Real articles from the API. The articles themselves open on the existing
 * /guides/[slug] routes; the section's own link goes to the LawAssis page.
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
        <Link href='/lawasis'>
          <a className='ac_pill'>
            Tout LawAssis <LuArrowRight aria-hidden='true' />
          </a>
        </Link>
      </div>
      <div className='ac_guides_grid'>
        {articles.map((article) => (
          <GuideCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  )
}

export default GuidesSection
