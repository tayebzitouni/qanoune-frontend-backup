import Link from 'next/link'
import React from 'react'
import { FaCheck } from 'react-icons/fa'

import { Product } from '@/api/models/product'
import { groupBy } from '@/utils'

type Props = {
  product: Product
  sClass?: string
}

const PriceItem = ({ product, sClass = null }: Props) => {
  const features = groupBy(product.features, (p) => p.category)

  return (
    <div className='col-lg-4 col-md-6 col-sm-12 mb-3'>
      <div className={`price_item`}>
        <div className='bg_header_rounded'>
          <div className='product_client_title'>
            <div className='text-center'>
              <div className='text-orange f_600 text-uppercase'>
                {product.displayName}
              </div>
              {product.subtitle && (
                <div className='text-orange'>
                  <i className='f_size_18 f_300'>{product.subtitle}</i>
                </div>
              )}
              <h5 className='text-pink'>{` ${product.price} € / 12 Mois `}</h5>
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
            {product.description}
          </p>
          {Object.entries(features).map(([category, features], idx) => {
            return (
              <div key={idx}>
                <div className='product_group_title'>
                  <p>{category.toUpperCase()}</p>
                </div>
                <ul className='list-unstyled p_list'>
                  {features.map((child, cidx) => (
                    <li key={cidx}>
                      <FaCheck /> &nbsp;
                      {child.displayName}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          {product.live && (
            <Link
              href={{
                pathname: '/offre-de-service',
                query: { plan: product.slug },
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
