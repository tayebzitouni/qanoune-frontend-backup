import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useCallback, useState } from 'react'

import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'
import FeaturedPros from '@/components/Reservation/FeaturedPros'
import OfferChoice, {
  ReservationOffer,
} from '@/components/Reservation/OfferChoice'
import SummaryCard from '@/components/Reservation/SummaryCard'
import Wizard from '@/components/Reservation/Wizard'

const Page = () => {
  const router = useRouter()
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  /*
   * The tarif shown in the hero and the summary card is the one the wizard is
   * actually offering: dinars for a client in Algeria, euros otherwise. Kept
   * here so all three read the same figure — they used to disagree, and a
   * visitor saw "8 000,00 DZD" beside "29 €" on the same screen.
   */
  const [priceLabel, setPriceLabel] = useState<string>()
  const [offer, setOffer] = useState<ReservationOffer | null>(null)
  const handlePriceChange = useCallback((label: string) => {
    setPriceLabel(label)
  }, [])

  return (
    <>
      <Head>
        <meta property='twitter:url' content={URL} />
        <meta property='og:url' content={URL} />
        <title>E-Consultation de qualification à 29 € | Qanoune</title>
        <meta
          name='description'
          content='Réservez votre e-consultation Qanoune à 29 € : visioconférence, appel téléphonique ou consultation écrite avec un conseiller de la plateforme, puis orientation vers un cabinet.'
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
              Choisissez une consultation de 30 minutes à{' '}
              <strong className='resa_hero_price'>
                {priceLabel ?? '29 €'}
              </strong>{' '}
              ou l’abonnement Qanoune Perso à{' '}
              <strong className='resa_hero_price'>250 € / an</strong>, qui
              inclut 10 e-consultations.
            </p>
          </div>
        </section>

        <div className='resa_funnel'>
          <OfferChoice value={offer} onChange={setOffer} />

          {offer === 'single' && (
            <div className='resa_funnel_grid resa_funnel_selected'>
              <Wizard onPriceChange={handlePriceChange} />
              <SummaryCard priceLabel={priceLabel} />
            </div>
          )}
        </div>

        <FeaturedPros />
        <TestimonialsCta />
      </div>
    </>
  )
}

export default Page
