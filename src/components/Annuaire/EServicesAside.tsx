import Link from 'next/link'
import React from 'react'

import { useCatalogue } from '@/components/Catalogue/CatalogueProvider'
import { RESERVATION_URL } from '@/components/EServices/data'

/*
 * "Nos e-services" block under the annuaire filters, as in the Qanoune Connect
 * export. Both buttons lead to real routes: the E-Consultation to the booking
 * funnel, the E-Orientation to its section of /service. Prices come from the
 * same E-services data as that page, so the two can never disagree.
 */

const EServicesAside = () => {
  const { consultation: CONSULTATION, orientation: ORIENTATION } =
    useCatalogue()
  return (
    <div className='ann_es'>
      <p className='ann_filters_title'>Nos e-services</p>

      <div className='ann_es_card'>
        <p className='ann_es_eyebrow'>
          E-consultation · {CONSULTATION.prix}
          <span className='ann_es_local'>{CONSULTATION.prixLocal}</span>
        </p>
        <p className='ann_es_text'>
          Une réponse juridique en visio, par téléphone ou à l&apos;écrit, avec
          synthèse par e-mail.
        </p>
        <Link href={RESERVATION_URL}>
          <a className='qa_btn is_primary ann_es_btn'>Réserver</a>
        </Link>
      </div>

      <div className='ann_es_card'>
        <p className='ann_es_eyebrow'>
          E-orientation · {ORIENTATION.prix}
          <span className='ann_es_local'>{ORIENTATION.prixLocal}</span>
        </p>
        <p className='ann_es_text'>
          Notre assistant qualifie votre besoin et sélectionne trois cabinets
          compatibles. Paiement unique.
        </p>
        <Link href='/orientation'>
          <a className='qa_btn is_outline ann_es_btn'>
            Lancer l&apos;E-orientation
          </a>
        </Link>
      </div>
    </div>
  )
}

export default EServicesAside
