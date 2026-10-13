import React from 'react'
import { LuSparkles } from 'react-icons/lu'

/*
 * Verified monthly activity statement under the shortcut cards.
 * The former "90 % in 24 h" panel was removed after client review: it was a
 * design claim, not a figure backed by the platform.
 */
const ProofBanners = () => (
  <section className='ac_wrap ac_proof' id='proof_section'>
    <p className='ac_proof_stat'>
      <LuSparkles aria-hidden='true' />
      <span>
        Chaque mois, plus de 2 500 requêtes sont réalisées grâce à notre
        plateforme.
      </span>
    </p>
  </section>
)

export default ProofBanners
