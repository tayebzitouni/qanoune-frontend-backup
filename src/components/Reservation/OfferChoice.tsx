import Link from 'next/link'
import React from 'react'
import { LuCalendarCheck, LuCheck, LuLayers } from 'react-icons/lu'

import { dzdLabel, eurLabel } from '@/api/catalogue'
import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'

import { PriceLabels, priceLabelsOf } from './pricing'

export type ReservationOffer = 'single' | 'subscription'

type Props = {
  value: ReservationOffer | null
  onChange: (value: ReservationOffer) => void
  /** The single consultation's two prices; the indicative euro figure until loaded. */
  prices?: PriceLabels
}

const OfferChoice = ({
  value,
  onChange,
  prices = priceLabelsOf(null),
}: Props) => {
  const { forfaits, figures } = useCatalogue()
  const PERSO = forfaits.find((f) => f.slug === 'perso')
  // One consultation of the pack of ten, in each currency.
  const perCredit = figures.perso
    ? [
        eurLabel(figures.perso.eur / 10),
        figures.perso.dzd ? dzdLabel(figures.perso.dzd / 10) : null,
      ]
        .filter(Boolean)
        .join(' / ')
    : '25 € / 3 750 DZD'
  return (
    <section className='resa_offer_choice' aria-labelledby='resa-offer-title'>
      <div className='resa_offer_choice_head'>
        <p className='resa_offer_eyebrow'>Avant de commencer</p>
        <h2 id='resa-offer-title'>Choisissez votre formule</h2>
        <p>
          Réservez une consultation ponctuelle ou économisez avec dix
          e-consultations utilisables pendant un an.
        </p>
      </div>

      <div className='resa_offer_options'>
        <button
          type='button'
          className={`resa_offer${value === 'single' ? ' is_selected' : ''}`}
          aria-pressed={value === 'single'}
          onClick={() => onChange('single')}
        >
          <span className='resa_offer_icon'>
            <LuCalendarCheck aria-hidden='true' />
          </span>
          <span className='resa_offer_body'>
            <span className='resa_offer_name'>Consultation à l’unité</span>
            <span className='resa_offer_desc'>
              Une e-consultation de 30 minutes
            </span>
            <span className='resa_offer_price'>
              {prices.eur}
              {prices.dzd && (
                <span className='resa_offer_price_local'>{prices.dzd}</span>
              )}
            </span>
          </span>
          <span className='resa_offer_check' aria-hidden='true'>
            <LuCheck />
          </span>
        </button>

        <button
          type='button'
          className={`resa_offer${value === 'subscription' ? ' is_selected' : ''}`}
          aria-pressed={value === 'subscription'}
          onClick={() => onChange('subscription')}
        >
          <span className='resa_offer_icon'>
            <LuLayers aria-hidden='true' />
          </span>
          <span className='resa_offer_body'>
            <span className='resa_offer_name'>Abonnement Qanoune Perso</span>
            <span className='resa_offer_desc'>
              10 e-consultations pendant un an
            </span>
            <span className='resa_offer_price'>
              {PERSO?.prix ?? '250 €'}
              {PERSO?.prixLocal && (
                <span className='resa_offer_price_local'>
                  {PERSO.prixLocal}
                </span>
              )}
              <span className='resa_offer_term'> / an</span>
            </span>
            <span className='resa_offer_saving'>
              Soit {perCredit} par consultation
            </span>
          </span>
          <span className='resa_offer_check' aria-hidden='true'>
            <LuCheck />
          </span>
        </button>
      </div>

      {value === 'subscription' && (
        <div className='resa_subscription_next'>
          <div>
            <strong>10 crédits d’e-consultation</strong>
            <span>
              Utilisables pour vous ou un proche, avec suivi depuis votre
              espace.
            </span>
          </div>
          <Link href='/offre-de-service?plan=abonnement-particulier'>
            <a className='qa_btn is_primary'>Continuer avec l’abonnement</a>
          </Link>
        </div>
      )}
    </section>
  )
}

export default OfferChoice
