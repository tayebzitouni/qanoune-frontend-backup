import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import {
  CONSULTATION,
  FORFAITS,
  ORIENTATION,
  Service,
} from '@/components/EServices/data'
import NoteBubble from '@/components/Qanoune/NoteBubble'

/*
 * Prices and copy come from the real e-services content (EServices/data.ts),
 * not from the design's sample figures, so the home page cannot quote a price
 * the /service page does not.
 */
const PERSO = FORFAITS[0]

const OFFERS: {
  service: Pick<Service, 'slug' | 'nom' | 'prix' | 'prixLocal' | 'baseline'>
  href: string
}[] = [
  { service: CONSULTATION, href: '/reservation' },
  { service: ORIENTATION, href: '/orientation' },
  {
    service: {
      slug: PERSO.slug,
      nom: 'Plan perso',
      prix: PERSO.prix,
      prixLocal: PERSO.prixLocal,
      baseline:
        'Une assistance juridique continue, avec 10 crédits de consultations sur les sujets de votre choix.',
    },
    href: '/service#perso',
  },
]

const EServicesBand = () => (
  <section className='ac_wrap ac_section'>
    <div className='ac_head'>
      <div>
        <h2 className='ac_h2'>Nos e-services, à prix connu d&apos;ailleurs</h2>
        <p className='ac_lede'>
          Des forfaits clairs, de la simple question à l&apos;accompagnement
          durable.
        </p>
      </div>
      <Link href='/service'>
        <a className='ac_pill'>
          Consulter nos e-services <LuArrowRight aria-hidden='true' />
        </a>
      </Link>
    </div>
    <div className='ac_svc_grid'>
      {OFFERS.map(({ service, href }) => (
        <Link href={href} key={service.slug}>
          <a className='ac_card ac_svc'>
            <p className='ac_svc_name'>{service.nom}</p>
            <p className='ac_svc_price'>
              {service.prix}
              {service.prixLocal && (
                <span className='ac_svc_price_local'>{service.prixLocal}</span>
              )}
            </p>
            <p className='ac_svc_text'>{service.baseline}</p>
            <span className='ac_svc_more'>
              En savoir plus <LuArrowRight aria-hidden='true' />
            </span>
          </a>
        </Link>
      ))}
    </div>
    <NoteBubble className='ac_svc_note_bubble'>
      Savez-vous que les services de consultation sont déductibles fiscalement,
      profitez-en !
    </NoteBubble>
  </section>
)

export default EServicesBand
