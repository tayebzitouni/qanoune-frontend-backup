import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import { searchDemo } from '@/components/Annuaire/demoProfessionals'
import ProCard from '@/components/Annuaire/ProCard'

/**
 * "Professionnels disponibles cette semaine" section.
 * Ported from the Qanoune Connect export (routes/reservation.tsx).
 *
 * The cards are the annuaire's own (Annuaire/ProCard), so a cabinet looks the same
 * here as in the listing: the first three verified profiles of the showcase.
 */
const FEATURED = searchDemo({ size: 500 })
  .items.filter((listing) => listing.isConfirmed)
  .slice(0, 3)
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
        {FEATURED.map((listing) => (
          <ProCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  </section>
)

export default FeaturedPros
