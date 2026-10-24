import React from 'react'

import { Product } from '@/api/models/product'
import { planPriceDisplay } from '@/api/planPricing'

/**
 * A plan's price the way the design draws it: euros large, dinars smaller
 * beneath. Both figures are the catalogue's own; nothing is converted here.
 */
const PlanPrice = ({
  plan,
  className = '',
}: {
  plan: Product
  className?: string
}) => {
  const { main, sub } = planPriceDisplay(plan)
  return (
    <span className={`pl_price ${className}`.trim()}>
      <span className='pl_price_main'>{main}</span>
      {sub && <span className='pl_price_sub'>{sub}</span>}
    </span>
  )
}

export default PlanPrice
