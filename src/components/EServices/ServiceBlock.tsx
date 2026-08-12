import Link from 'next/link'
import React from 'react'
import { IconType } from 'react-icons'
import { LuArrowRight, LuCheck, LuClock } from 'react-icons/lu'

import { ORDER_URL, Service } from './data'

type Props = {
  service: Service
  icon: IconType
  eyebrow: string
  cta: string
  ctaHref: string
}

/**
 * One "à la carte" service: pitch and price on the left, numbered workflow on
 * the right. Ported from the export's ServiceHero (routes/e-services.index.tsx).
 */
const ServiceBlock = (props: Props) => {
  const { service, icon: Icon, eyebrow, cta, ctaHref } = props

  return (
    <div className='es_service'>
      <div>
        <span className='es_eyebrow'>
          <Icon /> {eyebrow}
        </span>
        <h3 className='es_service_name'>{service.nom}</h3>
        <p className='es_service_baseline'>{service.baseline}</p>

        <p className='es_service_price'>{service.prix}</p>
        <p className='es_service_price_note'>{service.prixNote}</p>

        <ul className='es_inclus'>
          {service.inclus.map((i) => (
            <li key={i}>
              <LuCheck />
              <span>{i}</span>
            </li>
          ))}
        </ul>

        <div className='es_service_actions'>
          <Link href={ctaHref}>
            <a className='qa_btn is_primary'>
              {cta} <LuArrowRight />
            </a>
          </Link>
          <Link href={ORDER_URL}>
            <a className='qa_btn is_outline'>Détail et conditions</a>
          </Link>
        </div>
      </div>

      <div className='es_workflow'>
        <p className='es_workflow_title'>Le déroulé, étape par étape</p>
        <ol className='es_workflow_list'>
          {service.workflow.map(([t, d], i) => (
            <li key={t}>
              <span className='es_workflow_num'>{i + 1}</span>
              <div>
                <p className='es_workflow_step'>{t}</p>
                <p className='es_workflow_desc'>{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className='es_workflow_delai'>
          <LuClock /> {service.delai}
        </p>
      </div>
    </div>
  )
}

export default ServiceBlock
