import Link from 'next/link'
import React from 'react'
import { IconType } from 'react-icons'
import { LuArrowRight, LuCheck, LuClock } from 'react-icons/lu'

import { Service } from './data'

/*
 * One service in the "un seul parcours" grid, from the current Qanoune Connect
 * design (three cards side by side). It replaces the two-column ServiceBlock
 * with its workflow panel; ServiceBlock is left in place, unused.
 *
 * The export also had a "Détail" button per card pointing at /e-services/<slug>
 * routes that do not exist here, so it is not rendered rather than left dead.
 */

type Props = {
  service: Service
  icon: IconType
  cta: string
  ctaHref: string
}

const ServiceCard = ({ service, icon: Icon, cta, ctaHref }: Props) => (
  <article className='es_card'>
    <span className='es_eyebrow'>
      <Icon /> {service.eyebrow}
    </span>
    <h3 className='es_card_name'>{service.nom}</h3>
    <p className='es_card_text'>{service.baseline}</p>

    <p className='es_card_price'>
      <span>{service.prix}</span>
      {service.prixLocal && (
        <span className='es_card_price_local'>{service.prixLocal}</span>
      )}
    </p>
    <p className='es_card_note'>{service.prixNote}</p>

    <ul className='es_card_list'>
      {service.inclus.map((line) => (
        <li key={line}>
          <LuCheck />
          <span>{line}</span>
        </li>
      ))}
    </ul>

    <p className='es_card_delai'>
      <LuClock /> {service.delai}
    </p>

    <div className='es_card_actions'>
      <Link href={ctaHref}>
        <a className='qa_btn is_primary'>
          {cta} <LuArrowRight />
        </a>
      </Link>
    </div>
  </article>
)

export default ServiceCard
