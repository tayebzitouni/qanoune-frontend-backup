import Link from 'next/link'
import { FaCheck } from 'react-icons/fa'

const PriceItem = ({ plan, sClass = null }) => {
  let planGroups = plan.planGroups

  let displayName = plan.displayName.replace('Abonnement', '')
  let planName = displayName.substr(0, 12)
  let subDisplayName = displayName.substr(12, 40)

  return (
    <div className='col-lg-4 col-md-6 col-sm-12 mb-3'>
      <div className={`price_item`}>
        <div className='bg_header_rounded'>
          <div className='plan_client_title'>
            <h4 className='text-orange f_600 text-uppercase'>
              {planName}
              <i className='f_size_18 f_300'>{subDisplayName}</i>
            </h4>
            <h5 className='text-pink'>{` ${plan.price} € / 12 Mois `}</h5>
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
            <br />
          </p>
          {planGroups.map((planGroup, idx) => {
            return (
              <div key={`group-${idx}`}>
                <div className='plan_group_title'>
                  <p>{planGroup.displayName}</p>
                </div>
                <ul className='list-unstyled p_list'>
                  {planGroup.planFeatures.map((planFeature) => (
                    <li key={planFeature.id}>
                      <FaCheck />
                      {planFeature.displayName}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          {plan.isPublished ? (
            <Link href='/offre-de-service?plan=particulier'>
              <a
                className=' btn_three btn_max_width btn_orange'
                style={{ boxSizing: 'border-box' }}
              >
                J&apos;y souscris
              </a>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}
export default PriceItem
