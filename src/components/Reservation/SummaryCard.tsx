import React from 'react'
import { LuCalendarCheck, LuFileText, LuLock, LuUser } from 'react-icons/lu'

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
  /**
   * Payment country derived from the currency the payer picked. Empty = show
   * both tariffs; Algérie = DZD only; anything else = EUR only.
   */
  billingCountry?: string
}

const SummaryCard = ({
  prices = priceLabelsOf(null),
  billingCountry = '',
}: Props) => {
  const country = billingCountry.trim()
  const algeria = country === 'Algérie'
  const showBoth = !country
  const showDzdOnly = algeria && !!prices.dzd
  const showEurOnly = country.length > 0 && !showDzdOnly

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
            {showBoth && (
              <>
                {prices.eur}
                {prices.dzd && (
                  <span className='resa_price_local'>{prices.dzd}</span>
                )}
              </>
            )}
            {showDzdOnly && prices.dzd}
            {showEurOnly && prices.eur}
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
            <LuUser /> Entretien de qualification avec un conseiller de chez
            Qanoune
          </li>
          <li>
            <LuFileText /> Fiche de qualification, envoyée dans votre espace ou
            par email.
          </li>
        </ul>
      </div>
    </aside>
  )
}

export default SummaryCard
