import Link from 'next/link'
import { FaCheck } from 'react-icons/fa'

import { Plan } from '@/api/models/plan'

type Props = {
  plan: Plan
  sClass?: string
}

const PriceItem = ({ plan, sClass = null }: Props) => {
  return (
    <div className='col-lg-4 col-md-6 col-sm-12 mb-3'>
      <div className={`price_item`}>
        <div className='bg_header_rounded'>
          <div className='plan_client_title'>
            <div className='text-center'>
              <div className='text-orange f_600 text-uppercase'>
                {plan.title}
              </div>
              {plan.subtitle && (
                <div className='text-orange'>
                  <i className='f_size_18 f_300'>{plan.subtitle}</i>
                </div>
              )}
              <h5 className='text-pink'>{` ${plan.price} € / 12 Mois `}</h5>
            </div>
          </div>
        </div>

        {sClass ? (
          <div className='comingsoon'>
            <h1>Coming Soon</h1>
          </div>
        ) : null}

        <div className={sClass ? `${sClass} noselect` : ''}>
          <p className='f_p text-left t_color2 mt_20 mb-3 text-orange'>
            {plan.description}
          </p>
          {plan.features.map((group, idx) => {
            if (group.children) {
              return (
                <div key={idx}>
                  <div className='plan_group_title'>
                    <p>{group.title}</p>
                  </div>
                  <ul className='list-unstyled p_list'>
                    {group.children.map((child, cidx) => (
                      <li key={cidx}>
                        <FaCheck />
                        {child.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            } else {
              return (
                <div key={idx}>
                  <FaCheck />
                  {group.title}
                </div>
              )
            }
          })}
          {plan.live && (
            <Link
              href={{
                pathname: '/offre-de-service',
                query: { plan: plan.slug },
              }}
            >
              <a
                className=' btn_three btn_max_width btn_orange'
                style={{ boxSizing: 'border-box' }}
              >
                J&apos;y souscris
              </a>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
export default PriceItem
