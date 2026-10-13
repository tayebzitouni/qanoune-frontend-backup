import Link from 'next/link'
import React from 'react'
import { LuCalendarCheck, LuCheck, LuLayers } from 'react-icons/lu'

export type ReservationOffer = 'single' | 'subscription'

type Props = {
  value: ReservationOffer | null
  onChange: (value: ReservationOffer) => void
}

const OfferChoice = ({ value, onChange }: Props) => (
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
          <span className='resa_offer_price'>29 €</span>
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
          <span className='resa_offer_price'>250 € / an</span>
          <span className='resa_offer_saving'>Soit 25 € par consultation</span>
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
            Utilisables pour vous ou un proche, avec suivi depuis votre espace.
          </span>
        </div>
        <Link href='/offre-de-service?plan=abonnement-particulier'>
          <a className='qa_btn is_primary'>Continuer avec l’abonnement</a>
        </Link>
      </div>
    )}
  </section>
)

export default OfferChoice
