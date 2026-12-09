import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'

import BookingAPI from '@/api/booking.api'
import SpaceAPI from '@/api/space.api'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import { BOOK_PATH, canBookInSpace } from '@/components/Client/bookRoutes'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'
import { ECONSULTATION_TYPE_ID } from '@/components/Reservation/data'
import FeaturedPros from '@/components/Reservation/FeaturedPros'
import OfferChoice, {
  ReservationOffer,
} from '@/components/Reservation/OfferChoice'
import { PriceLabels, priceLabelsOf } from '@/components/Reservation/pricing'
import SummaryCard from '@/components/Reservation/SummaryCard'
import Wizard from '@/components/Reservation/Wizard'
import { useSession } from '@/components/session/SessionProvider'

const Page = () => {
  const router = useRouter()
  const PERSO = useCatalogue().forfaits.find((f) => f.slug === 'perso')!
  const URL = `${process.env.NEXT_PUBLIC_HOSTNAME}${router.asPath}`

  /*
   * The hero, the offer cards and the summary all show the SAME two prices — euros
   * and dinars, in that order — read once from the consultation type. They used to
   * disagree, and a visitor saw "8 000,00 DZD" beside "29 €" on the same screen.
   * Before the offering has loaded only the indicative euro figure is shown.
   */
  const [prices, setPrices] = useState<PriceLabels>(priceLabelsOf(null))
  const [offer, setOffer] = useState<ReservationOffer | null>(null)

  /*
   * A signed-in client whose subscription still covers consultations has no use
   * for this funnel (nothing to pay, no offer to choose): whichever way they
   * came — the site menu, "single consultation" or "subscription" — they are
   * taken to their own space, where the need form and the slot picker are.
   */
  const { session, abandonUnpaid } = useSession()

  /*
   * A subscription that was started and never paid is not an account: whoever comes
   * back to this page is a visitor. The unpaid sign-up is cancelled — what was typed,
   * the e-mail address included — and the visitor is treated as signed out, so the
   * form below asks for their details afresh.
   */
  const unpaidSignUp = Boolean(session?.registrationPending)
  useEffect(() => {
    if (unpaidSignUp) abandonUnpaid()
  }, [unpaidSignUp, abandonUnpaid])

  const isClient =
    session?.accountType?.toUpperCase() === 'CLIENT' && !unpaidSignUp
  const [toSpace, setToSpace] = useState(false)
  useEffect(() => {
    if (!isClient) {
      setToSpace(false)
      return undefined
    }
    let cancelled = false
    SpaceAPI.mine()
      .then((space) => {
        if (cancelled || !canBookInSpace(space)) return
        setToSpace(true)
        router.replace(BOOK_PATH)
      })
      .catch(() => {
        // Not knowing is not a reason to block the public booking.
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isClient])
  const [billingCountry, setBillingCountry] = useState('')
  useEffect(() => {
    let cancelled = false
    BookingAPI.getConsultationTypes()
      .then((list) => {
        if (cancelled) return
        const found = list.find((t) => t.id === ECONSULTATION_TYPE_ID)
        if (found) setPrices(priceLabelsOf(found))
      })
      .catch(() => {
        // The wizard reports the failure itself; the hero keeps the indicative price.
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (toSpace) {
    return (
      <div className='resa_page'>
        <p
          className='resa_hint'
          style={{ padding: '120px 20px', textAlign: 'center' }}
        >
          Ouverture de votre espace…
        </p>
      </div>
    )
  }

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
              <strong className='resa_hero_price'>{prices.eur}</strong>
              {prices.dzd && (
                <span className='resa_hero_local'> / {prices.dzd}</span>
              )}{' '}
              ou l’abonnement Qanoune Perso à{' '}
              <strong className='resa_hero_price'>{PERSO.prix} par an</strong>
              {PERSO.prixLocal && (
                <span className='resa_hero_local'>
                  {' '}
                  / {PERSO.prixLocal} par an
                </span>
              )}
              , qui inclut 10 e-consultations.
            </p>
          </div>
        </section>

        <div className='resa_funnel'>
          <OfferChoice value={offer} onChange={setOffer} prices={prices} />

          {offer === 'single' && (
            <div className='resa_funnel_grid resa_funnel_selected'>
              <Wizard onBillingCountryChange={setBillingCountry} />
              <SummaryCard prices={prices} billingCountry={billingCountry} />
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
