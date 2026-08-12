import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import { FEATURED_PROS } from './data'
import ProCard from './ProCard'

/**
 * "Professionnels disponibles cette semaine" section.
 * Ported from the Qanoune Connect export (routes/reservation.tsx).
 *
 * The export sliced the first three professionals with reservableEnLigne set;
 * FEATURED_PROS holds those three as placeholder data.
 */
const FeaturedPros = () => (
  <section className='resa_featured'>
    <div className='resa_featured_inner'>
      <div className='resa_featured_head'>
        <div className='resa_featured_titles'>
          <h2>Professionnels disponibles cette semaine</h2>
          <p>
            Sélection de praticiens vérifiés vers lesquels nous pouvons vous
            orienter.
          </p>
        </div>
        <Link href='/annuaire'>
          <a className='qa_btn is_outline'>
            Tout l&apos;annuaire <LuArrowRight />
          </a>
        </Link>
      </div>

      <div className='resa_featured_grid'>
        {FEATURED_PROS.map((p) => (
          <ProCard key={p.id} pro={p} />
        ))}
      </div>
    </div>
  </section>
)

export default FeaturedPros
