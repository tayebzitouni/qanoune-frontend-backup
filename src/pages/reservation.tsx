import Head from 'next/head'
import { useRouter } from 'next/router'
import React from 'react'

import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'
import FeaturedPros from '@/components/Reservation/FeaturedPros'
import SummaryCard from '@/components/Reservation/SummaryCard'
import Wizard from '@/components/Reservation/Wizard'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>E-Consultation de qualification à 29 € | Qanoune</title>
        <meta
          name='description'
          content='Réservez votre e-consultation Qanoune à 29 € : visioconférence, appel téléphonique ou consultation écrite avec un juriste de la plateforme, puis orientation vers un cabinet.'
        />
        <meta property='og:title' content='E-Consultation Qanoune — 29 €' />
        <meta
          property='og:description'
          content='Qualifiez votre problématique juridique en 30 minutes, en visio, par téléphone ou par écrit.'
        />
        <meta property='og:type' content='website' />
        <meta property='twitter:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='og:image' content='/img/logo_preview_h3eywm.png' />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>

      <div className='resa_page'>
        <section className='resa_hero'>
          <div className='resa_hero_inner'>
            <h1>
              <span className='qa_highlight'>
                <span>E-Consultation</span>
              </span>{' '}
              de qualification
            </h1>
            <p className='resa_hero_lead'>
              Un échange de 30 minutes avec un juriste de la plateforme pour
              qualifier votre problématique et vous orienter vers le bon
              cabinet. Tarif unique : 29 €.
            </p>
          </div>
        </section>

        <div className='resa_funnel'>
          <div className='resa_funnel_grid'>
            <Wizard />
            <SummaryCard />
          </div>
        </div>

        <FeaturedPros />
        <TestimonialsCta />
      </div>
    </>
  )
}

export default Page
