import React from 'react'
import { LuShieldCheck, LuSparkles } from 'react-icons/lu'

/*
 * The two reassurance banners under the shortcut cards, from the current
 * Qanoune Connect home. They replace the old "Pourquoi Qanoune ?" band on this
 * page (that copy now lives on /presentation).
 *
 * The figures — 90 % answered within 24 h, 2 500 requests a month — are the
 * design's copy, not numbers computed from the platform. They need the
 * manager's confirmation before this goes live.
 */
const ProofBanners = () => (
  <section className='ac_wrap ac_proof' id='presentation_section'>
    <div className='ac_proof_main'>
      <span className='ac_proof_icon'>
        <LuShieldCheck aria-hidden='true' />
      </span>
      <p>
        <strong>
          90 % des demandes reçoivent une réponse en moins de 24 h.
        </strong>{' '}
        Notre équipe et nos technologies d&apos;intelligence artificielle
        s&apos;assurent de la qualité de chaque échange.
      </p>
    </div>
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
