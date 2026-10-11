import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { GetServerSideProps } from 'next/types'
import React from 'react'
import { LuArrowRight, LuCalendar } from 'react-icons/lu'

import api from '@/api'
import { Article } from '@/api/models/article'
import { Webinar } from '@/api/models/webinar'
import GuideCard from '@/components/Accueil/GuideCard'
import { PAYS_COUVERTS } from '@/components/EServices/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'

type Props = {
  articles: Article[]
  webinars: Webinar[]
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

/*
 * LawAssis, the documentation hub.
 *
 * Built from the real content only: the published guides (the same articles
 * as /guides) and the webinars and podcasts (the same events as /webinar). The
 * design's videos, audio episodes and contract catalogue have no data source
 * here, so they are not shown.
 */
const Page = ({ articles, webinars }: Props) => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>LawAssis : guides juridiques et webinaires | Qanoune</title>
        <meta
          name='description'
          content='LawAssis, la documentation Qanoune : guides juridiques et webinaires pour comprendre vos droits.'
        />
        <meta
          property='og:title'
          content='LawAssis, la documentation Qanoune'
        />
        <meta property='og:type' content='website' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>

      <div className='ac_page'>
        <section className='la_hero'>
          <div className='la_hero_inner'>
            <p className='la_countries'>
              {PAYS_COUVERTS.map((c) => (
                <span key={c}>
                  <img src={flagSrc(c)} alt={`Drapeau ${c}`} loading='lazy' />{' '}
                  {c}
                </span>
              ))}
            </p>
            <h1>
              <span className='la_hl'>
                <span>LawAssis</span>
              </span>
              , la documentation Qanoune
            </h1>
            <p className='la_lead'>
              Des guides juridiques et des webinaires pour comprendre vos droits
              et éclairer vos décisions.
            </p>
            <div className='la_links'>
              <a href='#guides'>Guides juridiques</a>
              <a href='#webinaires'>Webinaires &amp; podcasts</a>
            </div>
          </div>
        </section>

        <section id='guides' className='ac_wrap ac_section la_section'>
          <div className='ac_head'>
            <div>
              <h2 className='ac_h2'>Des guides pour agir en confiance</h2>
              <p className='ac_lede'>
                {articles.length} guide{articles.length > 1 ? 's' : ''} récent
                {articles.length > 1 ? 's' : ''}
              </p>
            </div>
            <Link href='/guides'>
              <a className='ac_pill'>
                Tous les guides <LuArrowRight aria-hidden='true' />
              </a>
            </Link>
          </div>
          <div className='ac_guides_grid'>
            {articles.map((article) => (
              <GuideCard key={article.slug} article={article} />
            ))}
          </div>
        </section>

        {webinars.length > 0 && (
          <section id='webinaires' className='ac_wrap ac_section la_section'>
            <div className='ac_head'>
              <div>
                <h2 className='ac_h2'>Webinaires &amp; podcasts</h2>
                <p className='ac_lede'>
                  Retrouvez les rendez-vous à venir et les replays.
                </p>
              </div>
              <Link href='/webinar'>
                <a className='ac_pill'>
                  Tous les webinaires <LuArrowRight aria-hidden='true' />
                </a>
              </Link>
            </div>
            <div className='ac_guides_grid'>
              {webinars.map((webinar) => (
                <article className='ac_guide' key={webinar.id}>
                  <div className='ac_guide_body'>
                    <div className='ac_guide_meta'>
                      <span className='ac_guide_tag'>
                        <LuCalendar aria-hidden='true' />{' '}
                        {formatDate(webinar.startsAt)}
                      </span>
                      {webinar.country ? (
                        <img
                          className='ac_flag'
                          src={flagSrc(webinar.country)}
                          alt={`Drapeau ${webinar.country}`}
                          title={webinar.country}
                        />
                      ) : null}
                    </div>
                    <h3>
                      <Link href='/webinar'>
                        <a>{webinar.title}</a>
                      </Link>
                    </h3>
                    <p>{webinar.subtitle}</p>
                    <div className='ac_guide_foot'>
                      <Link href='/webinar'>
                        <a>
                          {Date.parse(webinar.endsAt) < Date.now()
                            ? 'Replay'
                            : 'Je participe'}{' '}
                          <LuArrowRight aria-hidden='true' />
                        </a>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <TestimonialsCta />
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const guides = await api.getArticles({ size: 6 })

  // The webinars are secondary: if that call fails the guides still show.
  let webinars: Webinar[] = []
  try {
    webinars = (await api.getWebinars({ size: 3 })).items ?? []
  } catch {
    webinars = []
  }

  return { props: { articles: guides.items ?? [], webinars } }
}

export default Page
