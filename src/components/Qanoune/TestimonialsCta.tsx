import Link from 'next/link'
import React from 'react'
import { LuQuote } from 'react-icons/lu'

/**
 * Bouton de fin de page : renvoie vers les témoignages utilisateurs.
 * Ported from the Qanoune Connect export (components/qanoune/testimonials-cta.tsx).
 *
 * The export anchored to #temoignages, which does not exist here — the real
 * home page marks that section #testimonial_section (Testimonial.jsx).
 */
const TestimonialsCta = () => (
  <div className='qa_cta'>
    <Link href='/#testimonial_section'>
      <a className='qa_btn is_outline is_lg'>
        <LuQuote /> Voir les témoignages
      </a>
    </Link>
  </div>
)

export default TestimonialsCta
