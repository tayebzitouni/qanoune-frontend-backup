import Link from 'next/link'
import React from 'react'

/*
 * "Rejoindre" goes to the existing /signup, where the real plans (Marhaba,
 * Oustad, Suits) are chosen and paid. The design's /adhesion page does not
 * exist here.
 */
const AdhesionBand = () => (
  <section className='ac_adhesion' id='action_section'>
    <div className='ac_adhesion_inner'>
      <h2 className='ac_h2 is_light'>Trois plans d&apos;adhésion</h2>
      <p>
        Pour les avocats, notaires, huissiers, experts-comptables et
        commissaires aux comptes.
      </p>
      <p className='is_small'>
        Créez votre espace en ligne, rejoignez notre réseau et soyez visible
        pour vos futurs clients.
      </p>
      <Link href='/adhesion'>
        <a className='ac_adhesion_btn'>Rejoindre</a>
      </Link>
    </div>
  </section>
)

export default AdhesionBand
