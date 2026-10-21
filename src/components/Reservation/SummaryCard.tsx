import React from 'react'
import { LuCalendarCheck, LuLock, LuShieldCheck } from 'react-icons/lu'

import { PriceLabels, priceLabelsOf } from './pricing'

/**
 * Sticky panel beside the wizard.
 * Ported from the Qanoune Connect export (routes/reservation.tsx aside).
 */
type Props = {
  /**
   * Both prices of the offering, euros then dinars. Falls back to the indicative
   * euro figure before the offering has loaded.
   */
  prices?: PriceLabels
}

const SummaryCard = ({ prices = priceLabelsOf(null) }: Props) => {
  return (
    <aside className='resa_aside'>
      <div className='resa_card'>
        <p className='resa_aside_title'>E-Consultation Qanoune</p>
        <p className='resa_aside_desc'>
          30 minutes avec un conseiller de la plateforme pour qualifier votre
          problématique et faciliter l&apos;orientation vers le professionnel le
          mieux adapté.
        </p>

        <hr className='resa_sep is_md' />

        <div className='resa_total'>
          <span className='resa_total_label'>Tarif unique</span>
          <span className='resa_price'>
            {prices.eur}
            {prices.dzd && (
              <span className='resa_price_local'>{prices.dzd}</span>
            )}
          </span>
        </div>

        <ul className='resa_aside_list'>
          <li>
            <LuLock /> Échange chiffré et confidentiel
          </li>
          <li>
            <LuCalendarCheck /> Vous choisissez votre créneau juste après le
            paiement
          </li>
          <li>
            <LuShieldCheck /> Orientation personnalisée vers un cabinet
            partenaire
          </li>
        </ul>
      </div>
    </aside>
  )
}

export default SummaryCard
