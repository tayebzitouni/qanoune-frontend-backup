import Link from 'next/link'
import React from 'react'
import { LuArrowRight } from 'react-icons/lu'

import { Product } from '@/api/models/product'
import { planPriceDisplay, planPriceParts } from '@/api/planPricing'
import { PLAN_CONTENT } from '@/components/Adhesion/plans'

import { checkoutHref } from './planSlug'

type Props = { plans: Product[] }

/**
 * The offers as plain cards to choose from: the name, the price, one line, and a
 * button that goes straight to the payment page. Everything about what each offer
 * includes is further down the page, in the full plan cards.
 */
const OfferChooser = ({ plans }: Props) => (
  <ul className='co_offers'>
    {plans.map((plan) => {
      const content = PLAN_CONTENT[plan.slug]
      if (!content) return null
      // The euro price is the headline; where a dinar price exists it is said in
      // a sentence under it, as on the plans page.
      const [, dinars] = planPriceParts(plan)
      const main = planPriceDisplay(plan).main
      const isFree = plan.slug === 'plan-marhaba'
      return (
        <li key={plan.slug}>
          <Link href={checkoutHref(plan.slug)}>
            <a
              className={`co_offer${content.vedette ? ' is_featured' : ''}`}
              aria-label={`${content.nom} — ${main}. ${content.cta}`}
            >
              {content.vedette && (
                <span className='co_offer_tag'>Populaire</span>
              )}
              <span className='co_offer_name'>{content.nom}</span>
              <span className='co_offer_price'>{main}</span>
              <span className='co_offer_sub'>
                {dinars && !isFree && plan.slug !== 'plan-suits'
                  ? `ou ${dinars} en Algérie`
                  : ' '}
              </span>
              <span className='co_offer_hook'>{content.accroche}</span>
              <span className='co_offer_cta'>
                {content.cta} <LuArrowRight aria-hidden='true' />
              </span>
            </a>
          </Link>
        </li>
      )
    })}
  </ul>
)

export default OfferChooser
