import React from 'react'
import { LuCalendarCheck, LuLock, LuShieldCheck } from 'react-icons/lu'

import { PRIX_INDICATIF } from './data'

/**
 * Sticky panel beside the wizard.
 * Ported from the Qanoune Connect export (routes/reservation.tsx aside).
 */
const SummaryCard = () => {
  return (
    <aside className='resa_aside'>
      <div className='resa_card'>
        <p className='resa_aside_title'>E-Consultation Qanoune</p>
        <p className='resa_aside_desc'>
          30 minutes avec un juriste de la plateforme pour qualifier votre
          problématique, puis orientation vers le cabinet adapté.
        </p>

        <hr className='resa_sep is_md' />

        <div className='resa_total'>
          <span className='resa_total_label'>Tarif unique</span>
          <span className='resa_price'>{PRIX_INDICATIF} €</span>
        </div>

        <ul className='resa_aside_list'>
          <li>
            <LuLock /> Échange chiffré et confidentiel
          </li>
          <li>
            <LuCalendarCheck /> Créneaux synchronisés avec l&apos;agenda Qanoune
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
