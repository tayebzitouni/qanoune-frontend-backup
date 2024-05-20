import React from 'react'

import ProductType from '@/api/enums/product.type.enum'
import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'

import SelectMultiFeature from './SelectMultiFeature'
import SelectSingleFeature from './SelectSingleFeature'

type Props = {
  plans: Product[]
  back: () => void
  next: () => void
  request: ProductRequest
  updateRequest: (p: Partial<ProductRequest>) => void
}
const PlanInfoStep = (props: Props) => {
  const { plans, back, next, request, updateRequest } = props
  const { job } = request

  const currentPlan = plans.find((plan) => plan.id === job.productId)
  const useSingle = currentPlan?.type === ProductType.PRESTATION

  return useSingle ? (
    <SelectSingleFeature
      plan={currentPlan}
      updateRequest={updateRequest}
      back={back}
      next={next}
      request={request}
    />
  ) : (
    <SelectMultiFeature
      plan={currentPlan}
      updateRequest={updateRequest}
      next={next}
      back={back}
      request={request}
      limit={currentPlan.slug === 'abonnement-particulier' && 10}
    />
  )
}

export default PlanInfoStep
