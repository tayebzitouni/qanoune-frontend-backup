import { ProductRequest } from '@/api/models/payment'
import { Product } from '@/api/models/product'

import SelectMultiFeature from './SelectMultiFeature'
import SelectSingleFeature from './SelectSingleFeature'

type Props = {
  plans: Product[]
  back: () => void
  request: ProductRequest
  updateRequest: (p: Partial<ProductRequest>) => void
}
const PlanInfoStep = (props: Props) => {
  const { plans,  back, request, updateRequest,  } = props
  const {job} = request

  const currentPlan = plans.find((plan) => plan.slug === job.productSlug)
  const useSingle = ['e-consultation', 'e-orientation'].includes(job.productSlug)

  return useSingle ? (
    <SelectSingleFeature
      plan={currentPlan}
      updateRequest={updateRequest}
      back={back}
      request={request}
    />
  ) : (
    <SelectMultiFeature
      plan={currentPlan}
      updateRequest={updateRequest}
      back={back}
      request={request}
      limit={currentPlan.slug === 'abonnement-particulier' && 10}
    />
  )
}

export default PlanInfoStep
